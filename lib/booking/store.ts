// Where bookings, room blocks and enquiries are saved.
//
// Live website: a Postgres database (Supabase, Neon or Vercel Postgres), set by DATABASE_URL in Vercel.
// The database itself refuses to sell the same room for the same night twice, even if two guests
// press "Send" at the same moment.
//
// On a computer, without DATABASE_URL, a local file (.data/bookings.json) is used for testing.
// On Vercel without DATABASE_URL nothing can be saved, and the site says so instead of pretending.
import fs from "fs";
import path from "path";
import crypto from "crypto";
import { overlapNights } from "./units";

export type StayStatus = "HOLD" | "CONFIRMED" | "BLOCKED" | "CANCELLED" | "EXPIRED";
export const ACTIVE_STATUSES: StayStatus[] = ["HOLD", "CONFIRMED", "BLOCKED"];
export const SOURCES = ["website", "whatsapp", "phone", "walk-in", "resavenue", "booking.com", "makemytrip", "goibibo", "airbnb", "agent", "other"] as const;

export interface Stay {
  id: number;
  ref: string;
  unitId: string;
  unitName: string;
  roomType: string;
  checkIn: string; // YYYY-MM-DD
  checkOut: string; // YYYY-MM-DD (morning of departure)
  status: StayStatus;
  source: string;
  guestName: string | null;
  guestPhone: string | null;
  guestEmail: string | null;
  guestCity: string | null;
  adults: number | null;
  children: number | null;
  guests: number | null;
  nightlyRate: number | null;
  total: number | null;
  notes: string | null;
  holdUntil: string | null; // ISO time, only for HOLD
  createdAt: string;
  updatedAt: string;
}
export type NewStay = Omit<Stay, "id" | "ref" | "createdAt" | "updatedAt">;

export type EnquiryKind = "room" | "event" | "restaurant" | "general" | "call";
export type EnquiryStatus = "NEW" | "REPLIED" | "BOOKED" | "LOST";
export interface Enquiry {
  id: number;
  ref: string;
  kind: EnquiryKind;
  name: string | null;
  phone: string | null;
  email: string | null;
  subject: string | null;
  details: string | null;
  eventDate: string | null;
  guests: number | null;
  stayRef: string | null;
  page: string | null;
  status: EnquiryStatus;
  note: string | null;
  createdAt: string;
  updatedAt: string;
}
export type NewEnquiry = Omit<Enquiry, "id" | "ref" | "status" | "note" | "createdAt" | "updatedAt">;

export class ConflictError extends Error {}
export class StoreUnavailableError extends Error {}

export interface Occupied {
  unitId: string;
  checkIn: string;
  checkOut: string;
  status: StayStatus;
}

export interface Store {
  mode: "postgres" | "file" | "unavailable";
  occupancy(from: string, to: string): Promise<Occupied[]>;
  createStay(s: NewStay): Promise<Stay>;
  listStays(o: { from?: string; to?: string; statuses?: StayStatus[] }): Promise<Stay[]>;
  updateStay(ref: string, patch: Partial<Pick<Stay, "status" | "notes" | "holdUntil" | "guestName" | "guestPhone" | "guestEmail" | "source" | "total">>): Promise<Stay | null>;
  activeHoldsForPhone(phone: string): Promise<number>;
  createEnquiry(e: NewEnquiry): Promise<Enquiry>;
  listEnquiries(o: { from?: string; to?: string }): Promise<Enquiry[]>;
  updateEnquiry(ref: string, patch: Partial<Pick<Enquiry, "status" | "note" | "stayRef">>): Promise<Enquiry | null>;
  log(actor: string, action: string, details: string): Promise<void>;
  changesSince(iso: string): Promise<{ stays: number; enquiries: number; latest: string }>;
}

// ---------- references ----------
const ALPHA = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
export const makeRef = (prefix: string) => {
  const d = new Date();
  const yymm = `${String(d.getUTCFullYear()).slice(2)}${String(d.getUTCMonth() + 1).padStart(2, "0")}`;
  const bytes = crypto.randomBytes(4);
  const tail = Array.from(bytes, (b) => ALPHA[b % ALPHA.length]).join("");
  return `${prefix}${yymm}-${tail}`;
};

/** A HOLD whose time has run out no longer blocks the room. */
const isLive = (s: { status: StayStatus; holdUntil: string | null }, now = Date.now()) =>
  s.status === "CONFIRMED" || s.status === "BLOCKED" || (s.status === "HOLD" && !!s.holdUntil && Date.parse(s.holdUntil) > now);

// =====================================================================
// Postgres
// =====================================================================
const SCHEMA = `
create extension if not exists btree_gist;
create table if not exists stays (
  id bigserial primary key,
  ref text unique not null,
  unit_id text not null,
  unit_name text not null,
  room_type text not null,
  check_in date not null,
  check_out date not null,
  status text not null check (status in ('HOLD','CONFIRMED','BLOCKED','CANCELLED','EXPIRED')),
  source text not null default 'website',
  guest_name text, guest_phone text, guest_email text, guest_city text,
  adults int, children int, guests int,
  nightly_rate int, total int,
  notes text,
  hold_until timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint stays_dates check (check_out > check_in),
  constraint stays_no_double_booking exclude using gist (
    unit_id with =, daterange(check_in, check_out, '[)') with &&
  ) where (status in ('HOLD','CONFIRMED','BLOCKED'))
);
create index if not exists stays_check_in on stays (check_in);
create index if not exists stays_updated on stays (updated_at);
create table if not exists enquiries (
  id bigserial primary key,
  ref text unique not null,
  kind text not null,
  name text, phone text, email text,
  subject text, details text,
  event_date date, guests int,
  stay_ref text, page text,
  status text not null default 'NEW' check (status in ('NEW','REPLIED','BOOKED','LOST')),
  note text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists enquiries_created on enquiries (created_at);
create table if not exists activity (
  id bigserial primary key,
  at timestamptz not null default now(),
  actor text, action text, details text
);
`;

const STAY_COLS = `id, ref, unit_id, unit_name, room_type, to_char(check_in,'YYYY-MM-DD') as check_in, to_char(check_out,'YYYY-MM-DD') as check_out,
  status, source, guest_name, guest_phone, guest_email, guest_city, adults, children, guests, nightly_rate, total, notes,
  hold_until, created_at, updated_at`;
const ENQ_COLS = `id, ref, kind, name, phone, email, subject, details, to_char(event_date,'YYYY-MM-DD') as event_date, guests, stay_ref, page, status, note, created_at, updated_at`;

const iso = (v: any) => (v ? new Date(v).toISOString() : null);
const rowToStay = (r: any): Stay => ({
  id: Number(r.id),
  ref: r.ref,
  unitId: r.unit_id,
  unitName: r.unit_name,
  roomType: r.room_type,
  checkIn: r.check_in,
  checkOut: r.check_out,
  status: r.status,
  source: r.source,
  guestName: r.guest_name,
  guestPhone: r.guest_phone,
  guestEmail: r.guest_email,
  guestCity: r.guest_city,
  adults: r.adults,
  children: r.children,
  guests: r.guests,
  nightlyRate: r.nightly_rate,
  total: r.total,
  notes: r.notes,
  holdUntil: iso(r.hold_until),
  createdAt: iso(r.created_at)!,
  updatedAt: iso(r.updated_at)!,
});
const rowToEnq = (r: any): Enquiry => ({
  id: Number(r.id),
  ref: r.ref,
  kind: r.kind,
  name: r.name,
  phone: r.phone,
  email: r.email,
  subject: r.subject,
  details: r.details,
  eventDate: r.event_date,
  guests: r.guests,
  stayRef: r.stay_ref,
  page: r.page,
  status: r.status,
  note: r.note,
  createdAt: iso(r.created_at)!,
  updatedAt: iso(r.updated_at)!,
});

function pgStore(url: string): Store {
  // eslint-disable-next-line @typescript-eslint/no-var-requires
  const { Pool } = require("pg");
  const g = globalThis as any;
  if (!g.__aroohanPool) {
    const local = /localhost|127\.0\.0\.1/.test(url);
    g.__aroohanPool = new Pool({
      connectionString: url,
      max: 3,
      idleTimeoutMillis: 10000,
      ssl: local ? false : { rejectUnauthorized: false },
    });
  }
  const pool = g.__aroohanPool;
  if (!g.__aroohanSchema) g.__aroohanSchema = pool.query(SCHEMA).catch((e: any) => {
    g.__aroohanSchema = null;
    throw e;
  });
  const ready = () => g.__aroohanSchema;
  const expireHolds = (c: any) => c.query(`update stays set status='EXPIRED', updated_at=now() where status='HOLD' and hold_until < now()`);

  return {
    mode: "postgres",
    async occupancy(from, to) {
      await ready();
      const r = await pool.query(
        `select unit_id, to_char(check_in,'YYYY-MM-DD') ci, to_char(check_out,'YYYY-MM-DD') co, status from stays
         where check_in < $2 and check_out > $1
           and (status in ('CONFIRMED','BLOCKED') or (status='HOLD' and hold_until > now()))`,
        [from, to]
      );
      return r.rows.map((x: any) => ({ unitId: x.unit_id, checkIn: x.ci, checkOut: x.co, status: x.status }));
    },
    async createStay(s) {
      await ready();
      const c = await pool.connect();
      try {
        await c.query("begin");
        await expireHolds(c);
        const ref = makeRef(s.status === "BLOCKED" ? "BL" : "AR");
        const r = await c.query(
          `insert into stays (ref, unit_id, unit_name, room_type, check_in, check_out, status, source, guest_name, guest_phone, guest_email, guest_city,
             adults, children, guests, nightly_rate, total, notes, hold_until)
           values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19) returning ${STAY_COLS}`,
          [ref, s.unitId, s.unitName, s.roomType, s.checkIn, s.checkOut, s.status, s.source, s.guestName, s.guestPhone, s.guestEmail, s.guestCity,
            s.adults, s.children, s.guests, s.nightlyRate, s.total, s.notes, s.holdUntil]
        );
        await c.query("commit");
        return rowToStay(r.rows[0]);
      } catch (e: any) {
        await c.query("rollback").catch(() => {});
        if (e && e.code === "23P01") throw new ConflictError("Those nights are already taken for this room.");
        throw e;
      } finally {
        c.release();
      }
    },
    async listStays({ from, to, statuses }) {
      await ready();
      await expireHolds(pool);
      const where: string[] = [];
      const args: any[] = [];
      if (from) { args.push(from); where.push(`check_out > $${args.length}`); }
      if (to) { args.push(to); where.push(`check_in < $${args.length}`); }
      if (statuses?.length) { args.push(statuses); where.push(`status = any($${args.length})`); }
      const r = await pool.query(`select ${STAY_COLS} from stays ${where.length ? "where " + where.join(" and ") : ""} order by check_in, unit_id`, args);
      return r.rows.map(rowToStay);
    },
    async updateStay(ref, patch) {
      await ready();
      const map: Record<string, string> = { status: "status", notes: "notes", holdUntil: "hold_until", guestName: "guest_name", guestPhone: "guest_phone", guestEmail: "guest_email", source: "source", total: "total" };
      const sets: string[] = [];
      const args: any[] = [];
      for (const [k, v] of Object.entries(patch)) {
        if (!(k in map) || v === undefined) continue;
        args.push(v);
        sets.push(`${map[k]} = $${args.length}`);
      }
      if (patch.status && patch.status !== "HOLD") sets.push("hold_until = null");
      if (!sets.length) return null;
      args.push(ref);
      const c = await pool.connect();
      try {
        await c.query("begin");
        await expireHolds(c);
        const r = await c.query(`update stays set ${sets.join(", ")}, updated_at = now() where ref = $${args.length} returning ${STAY_COLS}`, args);
        await c.query("commit");
        return r.rows[0] ? rowToStay(r.rows[0]) : null;
      } catch (e: any) {
        await c.query("rollback").catch(() => {});
        if (e && e.code === "23P01") throw new ConflictError("Those nights have since been taken for this room.");
        throw e;
      } finally {
        c.release();
      }
    },
    async activeHoldsForPhone(phone) {
      await ready();
      const r = await pool.query(`select count(*)::int n from stays where status='HOLD' and hold_until > now() and guest_phone = $1`, [phone]);
      return r.rows[0].n;
    },
    async createEnquiry(e) {
      await ready();
      const r = await pool.query(
        `insert into enquiries (ref, kind, name, phone, email, subject, details, event_date, guests, stay_ref, page)
         values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11) returning ${ENQ_COLS}`,
        [makeRef("EQ"), e.kind, e.name, e.phone, e.email, e.subject, e.details, e.eventDate, e.guests, e.stayRef, e.page]
      );
      return rowToEnq(r.rows[0]);
    },
    async listEnquiries({ from, to }) {
      await ready();
      const where: string[] = [];
      const args: any[] = [];
      // `from`/`to` are dates in India time
      if (from) { args.push(from); where.push(`created_at >= ($${args.length}::date)::timestamp at time zone 'Asia/Kolkata'`); }
      if (to) { args.push(to); where.push(`created_at < ($${args.length}::date)::timestamp at time zone 'Asia/Kolkata'`); }
      const r = await pool.query(`select ${ENQ_COLS} from enquiries ${where.length ? "where " + where.join(" and ") : ""} order by created_at desc`, args);
      return r.rows.map(rowToEnq);
    },
    async updateEnquiry(ref, patch) {
      await ready();
      const sets: string[] = [];
      const args: any[] = [];
      if (patch.status) { args.push(patch.status); sets.push(`status = $${args.length}`); }
      if (patch.note !== undefined) { args.push(patch.note); sets.push(`note = $${args.length}`); }
      if (patch.stayRef !== undefined) { args.push(patch.stayRef); sets.push(`stay_ref = $${args.length}`); }
      if (!sets.length) return null;
      args.push(ref);
      const r = await pool.query(`update enquiries set ${sets.join(", ")}, updated_at = now() where ref = $${args.length} returning ${ENQ_COLS}`, args);
      return r.rows[0] ? rowToEnq(r.rows[0]) : null;
    },
    async log(actor, action, details) {
      await ready();
      await pool.query(`insert into activity (actor, action, details) values ($1,$2,$3)`, [actor, action, details]).catch(() => {});
    },
    async changesSince(since) {
      await ready();
      const r = await pool.query(
        `select (select count(*)::int from stays where updated_at > $1) s, (select count(*)::int from enquiries where updated_at > $1) e,
                greatest((select max(updated_at) from stays), (select max(updated_at) from enquiries)) latest`,
        [since]
      );
      return { stays: r.rows[0].s, enquiries: r.rows[0].e, latest: iso(r.rows[0].latest) || new Date(0).toISOString() };
    },
  };
}

// =====================================================================
// Local file (testing on a computer only)
// =====================================================================
interface FileData {
  stays: Stay[];
  enquiries: Enquiry[];
  activity: { at: string; actor: string; action: string; details: string }[];
  seq: number;
}

function fileStore(file: string, writable: boolean): Store {
  const load = (): FileData => {
    try {
      return JSON.parse(fs.readFileSync(file, "utf-8"));
    } catch {
      return { stays: [], enquiries: [], activity: [], seq: 0 };
    }
  };
  const save = (d: FileData) => {
    if (!writable) throw new StoreUnavailableError("The booking database is not connected yet.");
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, JSON.stringify(d, null, 2));
  };
  const expire = (d: FileData) => {
    const now = Date.now();
    let changed = false;
    d.stays.forEach((s) => {
      if (s.status === "HOLD" && s.holdUntil && Date.parse(s.holdUntil) <= now) {
        s.status = "EXPIRED";
        s.updatedAt = new Date().toISOString();
        changed = true;
      }
    });
    return changed;
  };
  const clash = (d: FileData, s: { unitId: string; checkIn: string; checkOut: string; ref?: string }) =>
    d.stays.some((x) => x.ref !== s.ref && x.unitId === s.unitId && isLive(x) && overlapNights(x.checkIn, x.checkOut, s.checkIn, s.checkOut) > 0);
  const nowIso = () => new Date().toISOString();
  const istDayStart = (date: string) => Date.parse(date + "T00:00:00+05:30");

  return {
    mode: writable ? "file" : "unavailable",
    async occupancy(from, to) {
      const d = load();
      return d.stays
        .filter((s) => isLive(s) && s.checkIn < to && s.checkOut > from)
        .map((s) => ({ unitId: s.unitId, checkIn: s.checkIn, checkOut: s.checkOut, status: s.status }));
    },
    async createStay(s) {
      const d = load();
      expire(d);
      if (clash(d, s)) throw new ConflictError("Those nights are already taken for this room.");
      const stay: Stay = { ...s, id: ++d.seq, ref: makeRef(s.status === "BLOCKED" ? "BL" : "AR"), createdAt: nowIso(), updatedAt: nowIso() };
      d.stays.push(stay);
      save(d);
      return stay;
    },
    async listStays({ from, to, statuses }) {
      const d = load();
      if (expire(d) && writable) save(d);
      return d.stays
        .filter((s) => (!from || s.checkOut > from) && (!to || s.checkIn < to) && (!statuses?.length || statuses.includes(s.status)))
        .sort((a, b) => (a.checkIn === b.checkIn ? a.unitId.localeCompare(b.unitId) : a.checkIn.localeCompare(b.checkIn)));
    },
    async updateStay(ref, patch) {
      const d = load();
      expire(d);
      const s = d.stays.find((x) => x.ref === ref);
      if (!s) return null;
      const next = { ...s, ...Object.fromEntries(Object.entries(patch).filter(([, v]) => v !== undefined)) } as Stay;
      if (patch.status && patch.status !== "HOLD") next.holdUntil = null;
      if (isLive(next) && !isLive(s) && clash(d, next)) throw new ConflictError("Those nights have since been taken for this room.");
      Object.assign(s, next, { updatedAt: nowIso() });
      save(d);
      return s;
    },
    async activeHoldsForPhone(phone) {
      const d = load();
      return d.stays.filter((s) => s.status === "HOLD" && isLive(s) && s.guestPhone === phone).length;
    },
    async createEnquiry(e) {
      const d = load();
      const enq: Enquiry = { ...e, id: ++d.seq, ref: makeRef("EQ"), status: "NEW", note: null, createdAt: nowIso(), updatedAt: nowIso() };
      d.enquiries.push(enq);
      save(d);
      return enq;
    },
    async listEnquiries({ from, to }) {
      const d = load();
      return d.enquiries
        .filter((e) => (!from || Date.parse(e.createdAt) >= istDayStart(from)) && (!to || Date.parse(e.createdAt) < istDayStart(to)))
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    },
    async updateEnquiry(ref, patch) {
      const d = load();
      const e = d.enquiries.find((x) => x.ref === ref);
      if (!e) return null;
      Object.assign(e, Object.fromEntries(Object.entries(patch).filter(([, v]) => v !== undefined)), { updatedAt: nowIso() });
      save(d);
      return e;
    },
    async log(actor, action, details) {
      if (!writable) return;
      const d = load();
      d.activity.push({ at: nowIso(), actor, action, details });
      save(d);
    },
    async changesSince(since) {
      const d = load();
      const all = [...d.stays, ...d.enquiries];
      const latest = all.reduce((m, x) => (x.updatedAt > m ? x.updatedAt : m), new Date(0).toISOString());
      return { stays: d.stays.filter((s) => s.updatedAt > since).length, enquiries: d.enquiries.filter((e) => e.updatedAt > since).length, latest };
    },
  };
}

// =====================================================================
export function getStore(): Store {
  const url = process.env.DATABASE_URL || process.env.POSTGRES_URL;
  if (url) return pgStore(url);
  const onVercel = !!process.env.VERCEL;
  const file = process.env.LOCAL_DATA_FILE || path.join(process.cwd(), ".data", "bookings.json");
  return fileStore(file, !onVercel);
}
