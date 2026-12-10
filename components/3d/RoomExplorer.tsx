// @ts-nocheck
import { useState, useRef, useEffect, Suspense } from "react";
import { createPortal } from "react-dom";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { Text, Image as DreiImage, ContactShadows, RoundedBox, Environment, Lightformer } from "@react-three/drei";
import gsap from "gsap";
import { ROOM_CATALOG, POLICY, inr, roomOptions } from "../../lib/roomCatalog";
import { waLink } from "../../lib/resort";

const GOLD = "#b89b72";
const CREAM = "#f5f0e1";
// Fonts shipped with the site, so the 3D card text never depends on an outside server
const FONT = "/fonts/inter-latin-400-normal.woff";
const FONT_BOLD = "/fonts/inter-latin-600-normal.woff";
const FONT_DISPLAY = "/fonts/cormorant-garamond-latin-500-normal.woff";

// ---------------------------------------------------------------------------
// Floating 3D card
// ---------------------------------------------------------------------------
interface CardProps {
  room: any;
  index: number;
  focus: number;
  total: number;
  spacing: number;
  radius: number;
  scroll: React.MutableRefObject<{ swing: number; progress: number; desktop: boolean; reduced: boolean; enter: number[]; px: number; py: number }>;
  onClick: () => void;
}

const RoomCard: React.FC<CardProps> = ({ room, index, focus, total, spacing, radius, scroll, onClick }) => {
  const groupRef = useRef<THREE.Group>(null);
  const [hovered, setHovered] = useState(false);
  // Circular carousel: cards sit round a ring, on both sides of the focused one
  const half = Math.floor(total / 2);
  const offset = ((index - focus + total + half) % total) - half;
  const isFocused = offset === 0;
  // Each card has its own copy of the scroll swing. Cards further from the
  // front catch up more slowly, so while you scroll they trail one another like a chain.
  const swing = useRef(0);
  const angle = useRef(offset * (spacing / radius));
  // When a card moves from one end of the ring to the other, it jumps round the back
  // and fades in, instead of sweeping across the front of the others
  const prevOffset = useRef(offset);
  const lean = useRef({ x: 0, y: 0 });
  const wrapFade = useRef(1);

  // Smoothed, per-card copy of the scroll position in the section
  const prog = useRef(0);
  // Every material on the card (frame, photo, text) fades together. The photo and text load
  // a moment after the card, so the list is rebuilt whenever the number of parts changes.
  const lastOpacity = useRef(-1);
  const lastCount = useRef(-1);
  const setOpacity = (g: THREE.Group, o: number) => {
    const parts: any[] = [];
    g.traverse((obj: any) => {
      if (obj !== g && (typeof obj.fillOpacity === "number" || obj.material)) parts.push(obj);
    });
    if (parts.length === lastCount.current && Math.abs(o - lastOpacity.current) < 0.004) return;
    lastCount.current = parts.length;
    lastOpacity.current = o;
    parts.forEach((obj) => {
      if (typeof obj.fillOpacity === "number") {
        obj.fillOpacity = o;
        return;
      }
      const m = obj.material;
      // Each part keeps its own see-through level (e.g. the faint glass sheen) and fades from there
      if (m.userData.baseOpacity === undefined) m.userData.baseOpacity = typeof m.opacity === "number" ? m.opacity : 1;
      const base = m.userData.baseOpacity;
      m.transparent = base < 0.999 || o < 0.999;
      m.opacity = base * o;
      if (m.uniforms && m.uniforms.opacity) m.uniforms.opacity.value = base * o;
    });
  };

  useFrame((state) => {
    const g = groupRef.current;
    if (!g) return;
    const t = state.clock.getElapsedTime();
    const sc = scroll.current;
    const order = Math.abs(offset);
    const follow = 0.11 / (1 + order * 0.7);
    swing.current = THREE.MathUtils.lerp(swing.current, sc.swing, follow);
    if (Math.abs(offset - prevOffset.current) > 1) {
      angle.current = offset * (spacing / radius) + Math.sign(offset - prevOffset.current) * 0.35;
      wrapFade.current = 0;
    }
    prevOffset.current = offset;
    wrapFade.current = Math.min(1, wrapFade.current + 0.025);
    angle.current = THREE.MathUtils.lerp(angle.current, offset * (spacing / radius), 0.08);

    // One-by-one reveal: the front card arrives first, then right, left, right, left...
    // Each card gets its own slot in the sequence, so no two arrive together.
    const rank = offset === 0 ? 0 : total % 2 === 0 && offset === -half ? total - 1 : offset > 0 ? offset * 2 - 1 : -offset * 2;
    const side = offset === 0 ? (index % 2 ? 1 : -1) : Math.sign(offset);
    let liftY = 0, depthZ = 0, tiltX = 0, swingY = 0, turn = 0, grow = 1, opacity = 1;
    if (sc.reduced) {
      sc.enter[rank] = 1; // reduced motion: cards are simply in place
    } else {
      prog.current = THREE.MathUtils.lerp(prog.current, sc.progress, 0.075 / (1 + order * 0.35));
      const p = prog.current;
      // Each card glides up out of the dark, from deep behind, and settles slowly (ease-out quart)
      // Spread the arrivals so the last card has settled by the time the section is centred
      const step = Math.min(0.06, 0.2 / Math.max(1, total - 1));
      const start = 0.05 + rank * step;
      const x = THREE.MathUtils.clamp((p - start) / 0.2, 0, 1);
      const enter = 1 - Math.pow(1 - x, 4);
      sc.enter[rank] = enter;
      const rest = 1 - enter;
      liftY = -rest * 1.7;
      depthZ = -rest * 4.5;
      tiltX = rest * 0.42; // leans back, then stands upright
      swingY = rest * 0.55 * side; // turns in from its own side
      grow = 0.88 + 0.12 * enter;
      opacity = Math.pow(enter, 1.6);
      if (sc.desktop) {
        // Desktop: while scrolling through, a gentle drift at different depths and a slow ring turn;
        // as the section leaves, the cards sink back into the dark and fade
        const leave = THREE.MathUtils.smootherstep(p, 0.82, 1);
        liftY += (0.5 - p) * 0.6 * (1 + order * 0.3) + leave * 0.6;
        depthZ -= leave * 3.2 * (1 + order * 0.25);
        tiltX -= leave * 0.18;
        turn = (p - 0.5) * 0.4;
        opacity *= 1 - leave * 0.85;
      }
    }

    const a = angle.current + swing.current + turn;
    g.position.x = radius * Math.sin(a);
    g.position.z = radius * Math.cos(a) - radius + depthZ + (isFocused && hovered ? 0.25 : 0);
    // gentle float, plus a ripple that runs down the chain while scrolling
    g.position.y = Math.sin(t * 1.1 + index) * 0.09 - swing.current * 0.5 * (1 + order * 0.4) + liftY;
    // Desktop: the front card leans gently toward the mouse, like a card held in the hand
    const wantX = isFocused && sc.desktop && !sc.reduced ? -sc.py * 0.12 : 0;
    const wantY = isFocused && sc.desktop && !sc.reduced ? sc.px * 0.18 : 0;
    lean.current.x = THREE.MathUtils.lerp(lean.current.x, wantX, 0.06);
    lean.current.y = THREE.MathUtils.lerp(lean.current.y, wantY, 0.06);
    g.rotation.x = tiltX + Math.sin(t * 0.8 + index) * 0.015 + lean.current.x;
    g.rotation.y = a * 0.9 + swingY + lean.current.y;
    g.rotation.z = -swing.current * 0.25;
    const s = (hovered ? 1.04 : 1) * grow;
    g.scale.lerp(new THREE.Vector3(s, s, s), 0.08);
    setOpacity(g, opacity * (sc.reduced ? 1 : wrapFade.current * wrapFade.current));
  });

  const guestsLine = `UP TO ${room.maxGuests} GUESTS  ·  ${(room.units || []).length || room.availableCount} UNITS`;

  return (
    <group
      ref={groupRef}
      position={[radius * Math.sin(offset * (spacing / radius)), 0, radius * Math.cos(offset * (spacing / radius)) - radius]}
      onPointerOver={(e) => {
        e.stopPropagation();
        setHovered(true);
        document.body.style.cursor = "pointer";
      }}
      onPointerOut={() => {
        setHovered(false);
        document.body.style.cursor = "";
      }}
      onClick={(e) => {
        e.stopPropagation();
        onClick();
      }}
    >
      {/* polished gold frame: a slightly larger rounded gold panel just behind the card */}
      <RoundedBox args={[2.38, 3.38, 0.05]} radius={0.09} smoothness={4} position={[0, 0, -0.014]}>
        <meshPhysicalMaterial color="#c9a46a" metalness={1} roughness={0.2} clearcoat={0.6} clearcoatRoughness={0.15} envMapIntensity={1.4} />
      </RoundedBox>
      {/* the card itself: deep lacquer with a clear top coat */}
      <RoundedBox args={[2.3, 3.3, 0.09]} radius={0.07} smoothness={4}>
        <meshPhysicalMaterial color={room.color || "#0b3d2e"} metalness={0.35} roughness={0.42} clearcoat={1} clearcoatRoughness={0.12} envMapIntensity={0.9} />
      </RoundedBox>
      {/* gold hairline around the photo */}
      <mesh position={[0, 0.8, 0.047]}>
        <planeGeometry args={[2.15, 1.5]} />
        <meshStandardMaterial color="#c9a46a" metalness={1} roughness={0.25} />
      </mesh>
      {/* glass sheen over the card face: catches the studio light as the card turns */}
      <mesh position={[0, 0, 0.0535]} renderOrder={2}>
        <planeGeometry args={[2.24, 3.24]} />
        <meshPhysicalMaterial color="#ffffff" transparent opacity={0.06} metalness={0} roughness={0.04} clearcoat={1} clearcoatRoughness={0} envMapIntensity={2.2} depthWrite={false} />
      </mesh>

      {room.images?.[0] && (
        <Suspense fallback={null}>
          <DreiImage url={room.images[0]} scale={[2.1, 1.45]} position={[0, 0.8, 0.05]} toneMapped={false} />
        </Suspense>
      )}

      <Suspense fallback={null}>
      <Text font={FONT_DISPLAY} position={[0, -0.12, 0.06]} fontSize={room.name.length > 18 ? 0.2 : 0.25} color={CREAM} anchorX="center" anchorY="middle" maxWidth={2.05} letterSpacing={0.03}>
        {room.name}
      </Text>
      <Text font={FONT} position={[0, -0.5, 0.06]} fontSize={0.082} color="#cfc6b0" anchorX="center" anchorY="middle" letterSpacing={0.14}>
        {`FROM INR ${Number(room.price).toLocaleString("en-IN")} A NIGHT`}
      </Text>
      <Text font={FONT} position={[0, -0.68, 0.06]} fontSize={0.068} color="#9f9786" anchorX="center" anchorY="middle" letterSpacing={0.12}>
        BREAKFAST AND GST INCLUDED
      </Text>
      <Text font={FONT} position={[0, -1.0, 0.06]} fontSize={0.09} color="#d9d2c0" anchorX="center" anchorY="middle" maxWidth={2.1}>
        {guestsLine}
      </Text>
      <Text font={FONT_BOLD} position={[0, -1.36, 0.06]} fontSize={0.105} color={CREAM} anchorX="center" anchorY="middle" letterSpacing={0.12}>
        {isFocused ? "EXPLORE ROOM" : "VIEW"}
      </Text>
      </Suspense>
    </group>
  );
};

const Carousel = ({ rooms, focus, setFocus, onOpen, indicatorRef }) => {
  const { viewport, camera, size, gl } = useThree();
  const phone = size.width < 720;
  // On phones the camera comes closer, so the front card fills most of the screen and its text is readable
  useEffect(() => {
    camera.position.z = phone ? 4.3 : 5.6;
    camera.updateProjectionMatrix();
  }, [phone, camera]);
  const spacing = phone ? 2.5 : Math.max(1.9, Math.min(2.9, viewport.width / 2.6));
  const radius = phone ? 3.4 : 4.6;

  // Page scroll swings the ring round; it springs back to the front card when scrolling stops
  const scroll = useRef({ swing: 0, last: 0, ready: false, progress: 0, desktop: !phone, reduced: false, enter: [] as number[], px: 0, py: 0 });
  scroll.current.desktop = !phone;
  const reduced = useRef(false);
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const set = () => {
      reduced.current = mq.matches;
      scroll.current.reduced = mq.matches;
    };
    set();
    mq.addEventListener?.("change", set);
    return () => mq.removeEventListener?.("change", set);
  }, []);
  useFrame((state) => {
    const sc = scroll.current;
    const y = window.scrollY;
    // Where the card area sits on screen: 0 = just below the screen, 0.5 = centred, 1 = just above
    const rect = gl.domElement.getBoundingClientRect();
    const vh = window.innerHeight;
    const rawProgress = THREE.MathUtils.clamp((vh - rect.top) / (vh + rect.height), 0, 1);
    sc.progress = reduced.current ? 0.5 : rawProgress;

    // Scroll indicator under the cards: one segment per card, filled as that card arrives,
    // plus a thin line showing how far through the card section you have scrolled
    const ind = indicatorRef?.current;
    if (ind) {
      const segs = ind.querySelectorAll(".csi-seg-fill");
      let revealed = 0;
      segs.forEach((el: HTMLElement, i: number) => {
        const e = sc.enter[i] ?? 0;
        revealed += e;
        el.style.transform = `scaleX(${e.toFixed(3)})`;
      });
      const line = ind.querySelector(".csi-line-fill") as HTMLElement | null;
      if (line) line.style.transform = `scaleY(${rawProgress.toFixed(3)})`;
      const cue = ind.querySelector(".csi-cue") as HTMLElement | null;
      if (cue) cue.style.opacity = segs.length && revealed >= segs.length - 0.02 ? "0.45" : "1";
    }
    sc.px = state.pointer.x;
    sc.py = state.pointer.y;
    if (!phone && !reduced.current) {
      // Desktop: the view leans gently toward the mouse and follows the scroll
      camera.position.x = THREE.MathUtils.lerp(camera.position.x, state.pointer.x * 0.45, 0.04);
      camera.position.y = THREE.MathUtils.lerp(camera.position.y, state.pointer.y * 0.25 + (0.5 - sc.progress) * 0.5, 0.04);
      camera.lookAt(0, 0, -1.2);
    }
    if (!sc.ready) {
      sc.last = y;
      sc.ready = true;
    }
    const v = y - sc.last;
    sc.last = y;
    if (reduced.current) {
      sc.swing = 0;
      return;
    }
    const target = THREE.MathUtils.clamp(v * 0.012, -0.7, 0.7);
    sc.swing = THREE.MathUtils.lerp(sc.swing, target, 0.12);
  });

  // A warm light glides across the cards as you scroll, catching the gold frames
  const sweep = useRef<THREE.PointLight>(null);
  useFrame((state) => {
    const l = sweep.current;
    if (!l) return;
    const p = scroll.current.progress;
    const tx = reduced.current ? 1.5 : (p - 0.5) * 9 + Math.sin(state.clock.getElapsedTime() * 0.3) * 0.6;
    l.position.x = THREE.MathUtils.lerp(l.position.x, tx, 0.05);
  });

  return (
    <>
      <pointLight ref={sweep} position={[0, 1.6, 2.6]} intensity={1.6} distance={9} decay={1.6} color="#ffd9a3" />
      {/* Soft studio lighting for reflections on the gold frames and lacquer (built in, nothing to download) */}
      <Environment resolution={phone ? 128 : 256} frames={1} background={false}>
        <Lightformer form="rect" intensity={2.4} color="#fff1dc" position={[0, 3.2, 4]} rotation-x={Math.PI / 3} scale={[9, 2.2, 1]} />
        <Lightformer form="rect" intensity={1.3} color="#ffd3a0" position={[-5, 0.5, 2]} rotation-y={Math.PI / 2} scale={[6, 3, 1]} />
        <Lightformer form="rect" intensity={0.9} color="#d6e2ff" position={[5, 0.5, 2]} rotation-y={-Math.PI / 2} scale={[6, 3, 1]} />
        <Lightformer form="ring" intensity={1.6} color="#ffe2b8" position={[0, 0.3, 6]} scale={2.5} />
        <Lightformer form="rect" intensity={0.5} color="#b89b72" position={[0, -3, 1]} rotation-x={-Math.PI / 2} scale={[10, 3, 1]} />
      </Environment>
      {!phone && (
        <ContactShadows position={[0, -2.15, -0.6]} scale={12} opacity={0.42} blur={2.8} far={4} resolution={256} color="#000000" />
      )}
      {rooms.map((room, idx) => (
        <RoomCard
          key={room.id || room.name}
          room={room}
          index={idx}
          focus={focus}
          total={rooms.length}
          spacing={spacing}
          radius={radius}
          scroll={scroll}
          onClick={() => (idx === focus ? onOpen(room) : setFocus(idx))}
        />
      ))}
    </>
  );
};

// Units with identical rates are shown together, e.g. "Gaia 1, Gaia 2, Gaia 3, Gaia 4"
const rateGroups = (room: any) => {
  const opts = roomOptions(room);
  const groups: { label: string; rates: any[] }[] = [];
  opts.forEach((opt) => {
    const rates = room.rates.filter((r: any) => r.option === opt);
    const sig = JSON.stringify(rates.map((r: any) => [r.guests, r.price]));
    const g = groups.find((x: any) => x.sig === sig) as any;
    if (g) g.label += `, ${opt}`;
    else groups.push({ label: opt, rates, sig } as any);
  });
  return groups;
};

// ---------------------------------------------------------------------------
// Category popup: photos, every villa / room inside it with rates and Book buttons
// ---------------------------------------------------------------------------
interface TourProps {
  room: any;
  onClose: () => void;
  onBookNow?: (roomType: string, unit?: string) => void;
}

const RoomDetailsModal: React.FC<TourProps> = ({ room, onClose, onBookNow }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const sheetRef = useRef<HTMLDivElement>(null);
  const images = room.images && room.images.length > 0 ? room.images : ["/img/river-sunset.jpg"];
  const [active, setActive] = useState(0);
  const touchX = useRef<number | null>(null);
  const units = room.unitList && room.unitList.length ? room.unitList : (room.units || []).map((n: string) => ({ id: n, name: n, rates: room.rates.filter((r: any) => r.option === n) }));

  useEffect(() => {
    document.body.style.overflow = "hidden";
    const lenis = (window as any).lenis;
    lenis?.stop?.();
    const tl = gsap.timeline();
    tl.fromTo(containerRef.current, { opacity: 0 }, { opacity: 1, duration: 0.4, ease: "power2.out" })
      .fromTo(sheetRef.current, { y: 60, opacity: 0, scale: 0.97 }, { y: 0, opacity: 1, scale: 1, duration: 0.7, ease: "power4.out" }, "-=0.2")
      .fromTo(".unit-card", { y: 30, opacity: 0 }, { y: 0, opacity: 1, stagger: 0.08, duration: 0.6, ease: "power3.out" }, "-=0.35");

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") handleClose();
      if (e.key === "ArrowRight") setActive((i) => (i + 1) % images.length);
      if (e.key === "ArrowLeft") setActive((i) => (i - 1 + images.length) % images.length);
    };
    window.addEventListener("keydown", onKey);
    const auto = setInterval(() => setActive((i) => (i + 1) % images.length), 5000);
    return () => {
      document.body.style.overflow = "";
      lenis?.start?.();
      window.removeEventListener("keydown", onKey);
      clearInterval(auto);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [room.name]);

  const handleClose = () => {
    gsap.to(containerRef.current, { opacity: 0, duration: 0.3, ease: "power2.in", onComplete: onClose });
  };
  const book = (unit?: string) => {
    handleClose();
    if (onBookNow) setTimeout(() => onBookNow(room.name, unit), 350);
  };

  return (
    <div
      ref={containerRef}
      role="dialog"
      aria-modal="true"
      aria-label={room.name}
      onClick={(e) => e.target === e.currentTarget && handleClose()}
      className="room-modal-overlay"
      data-lenis-prevent
    >
      <div ref={sheetRef} className="room-sheet glass">
        <button onClick={handleClose} aria-label="Close" className="sheet-close">
          ✕
        </button>

        {/* Photo slider */}
        <div
          className="sheet-gallery"
          onTouchStart={(e) => (touchX.current = e.touches[0].clientX)}
          onTouchEnd={(e) => {
            if (touchX.current === null) return;
            const dx = e.changedTouches[0].clientX - touchX.current;
            touchX.current = null;
            if (Math.abs(dx) > 40) setActive((i) => (i + (dx < 0 ? 1 : -1) + images.length) % images.length);
          }}
        >
          {images.map((img: string, i: number) => (
            <img key={img + i} src={img} alt={`${room.name} photo ${i + 1}`} className={`gallery-img ${i === active ? "is-active" : ""}`} />
          ))}
          <div className="gallery-shade" />
          {room.imagesAreGeneral && <span className="gallery-tag">Resort photos</span>}
          <div className="gallery-title">
            <span className="eyebrow">
              {units.length} {units.length === 1 ? "unit" : "units"} · up to {room.maxGuests} guests
            </span>
            <h2>{room.name}</h2>
            <p>
              From <strong>{inr(room.price)}</strong> / night · incl. GST & breakfast
            </p>
          </div>
          {images.length > 1 && (
            <>
              <button className="gal-arrow left" aria-label="Previous photo" onClick={() => setActive((i) => (i - 1 + images.length) % images.length)}>
                ‹
              </button>
              <button className="gal-arrow right" aria-label="Next photo" onClick={() => setActive((i) => (i + 1) % images.length)}>
                ›
              </button>
              <span className="gal-count">
                {active + 1} / {images.length}
              </span>
            </>
          )}
          {images.length > 1 && images.length <= 6 && (
            <div className="gallery-dots">
              {images.map((_: string, i: number) => (
                <button key={i} aria-label={`Photo ${i + 1}`} className={i === active ? "on" : ""} onClick={() => setActive(i)} />
              ))}
            </div>
          )}
        </div>

        <div className="sheet-body">
          <p className="sheet-desc">{room.fullDesc || room.desc}</p>

          {/* Units inside this category */}
          <div className="unit-grid">
            {units.map((u: any, i: number) => {
              const photo = (u.images && u.images[0]) || images[i % images.length];
              return (
                <div key={u.id || u.name} className="unit-card">
                  <div className="unit-photo">
                    <img src={photo} alt={u.name} loading="lazy" />
                    <span className="unit-from">From {inr(Math.min(...u.rates.map((r: any) => r.price)))}</span>
                  </div>
                  <div className="unit-info">
                    <div className="unit-name">{u.name}</div>
                    {u.note && <div className="unit-note">{u.note}</div>}
                    <ul className="unit-rates">
                      {u.rates.map((r: any) => (
                        <li key={r.guests}>
                          <span>{r.guests} guests</span>
                          <strong>{inr(r.price)}</strong>
                        </li>
                      ))}
                    </ul>
                    <button className="unit-book" onClick={() => book(u.name)}>
                      Book {u.name}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Policies + amenities */}
          <div className="sheet-facts">
            <div>
              <div className="facts-title" role="heading" aria-level={3}>Good to know</div>
              <ul className="facts-list">
                <li>Check-in {room.checkInTime || POLICY.checkIn}, check-out {room.checkOutTime || POLICY.checkOut}</li>
                <li>All rates per night, including GST and breakfast</li>
                <li>Extra bed {inr(POLICY.extraBed)}. Children up to {POLICY.childMaxAge} years</li>
                <li>{POLICY.advance}</li>
                <li>{POLICY.cancellation}</li>
              </ul>
            </div>
            <div>
              <div className="facts-title" role="heading" aria-level={3}>Amenities</div>
              <ul className="amenity-list">
                {(room.amenities || []).map((a: string) => (
                  <li key={a}>{a}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        {/* Sticky book bar */}
        <div className="sheet-bar">
          <div className="bar-price">
            <span>{room.name}</span>
            <strong>From {inr(room.price)} / night</strong>
          </div>
          <a
            className="bar-wa"
            href={waLink(`Hello Aroohan, I would like to know about the ${room.name} (${units.map((u: any) => u.name).join(", ")}).`)}
            target="_blank"
            rel="noopener"
          >
            WhatsApp
          </a>
          <a className="bar-wa" href={`/rooms/${room.id}`}>
            Room page
          </a>
          <button className="bar-book" onClick={() => book()}>
            Book Now
          </button>
        </div>
      </div>

      <style jsx>{`
        .room-modal-overlay {
          position: fixed;
          inset: 0;
          z-index: 9999;
          background: rgba(8, 8, 8, 0.9);
          backdrop-filter: blur(18px);
          -webkit-backdrop-filter: blur(18px);
          display: flex;
          justify-content: center;
          align-items: center;
          padding: 2rem;
          color: #f5f0e1;
        }
        .room-sheet {
          position: relative;
          width: 100%;
          max-width: 1080px;
          max-height: 92vh;
          overflow-y: auto;
          overscroll-behavior: contain;
          background: rgba(18, 18, 18, 0.97) !important;
          border: 1px solid rgba(184, 155, 114, 0.22) !important;
          border-radius: 24px !important;
          box-shadow: 0 40px 100px rgba(0, 0, 0, 0.9);
        }
        .sheet-close {
          position: absolute;
          top: 16px;
          right: 16px;
          z-index: 6;
          width: 42px;
          height: 42px;
          border-radius: 50%;
          border: 1px solid rgba(245, 240, 225, 0.3);
          background: rgba(10, 10, 10, 0.55);
          color: #f5f0e1;
          cursor: pointer;
          font-size: 1rem;
        }
        .sheet-gallery {
          position: relative;
          height: min(52vh, 460px);
          overflow: hidden;
          border-radius: 24px 24px 0 0;
          background: #000;
        }
        .gallery-img {
          position: absolute;
          inset: 0;
          width: 100%;
          height: 100%;
          object-fit: cover;
          opacity: 0;
          transform: scale(1.08);
          transition: opacity 1s ease, transform 6s ease;
        }
        .gallery-img.is-active {
          opacity: 1;
          transform: scale(1);
        }
        .gallery-shade {
          position: absolute;
          inset: 0;
          background: linear-gradient(to top, rgba(10, 10, 10, 0.92) 0%, rgba(10, 10, 10, 0.2) 55%, rgba(10, 10, 10, 0) 75%);
        }
        .gallery-tag {
          position: absolute;
          top: 18px;
          left: 18px;
          font-size: 0.7rem;
          background: rgba(10, 10, 10, 0.6);
          padding: 0.3rem 0.75rem;
          border-radius: 50px;
          color: rgba(245, 240, 225, 0.85);
        }
        .gallery-title {
          text-shadow: 0 2px 14px rgba(0, 0, 0, 0.75);
          position: absolute;
          left: 2.2rem;
          right: 2.2rem;
          bottom: 2rem;
        }
        .eyebrow {
          font-size: 0.7rem;
          color: #b89b72;
          font-weight: 600;
          letter-spacing: 3px;
          text-transform: uppercase;
        }
        .gallery-title h2 {
          font-size: clamp(1.8rem, 4vw, 2.8rem) !important;
          font-weight: 300;
          margin: 0.4rem 0 0.4rem;
          letter-spacing: 1px;
          color: #f5f0e1;
        }
        .gallery-title p {
          margin: 0;
          color: rgba(245, 240, 225, 0.8);
          font-size: 0.95rem;
        }
        .gallery-title strong {
          color: #b89b72;
        }
        .gallery-dots {
          position: absolute;
          right: 2rem;
          bottom: 2.2rem;
          display: flex;
          gap: 8px;
        }
        .gallery-dots button {
          width: 9px;
          height: 9px;
          padding: 0;
          border-radius: 50%;
          border: 0;
          background: rgba(245, 240, 225, 0.35);
          cursor: pointer;
          transition: width 0.3s ease, background 0.3s ease;
        }
        .gallery-dots button.on {
          width: 26px;
          border-radius: 6px;
          background: #b89b72;
        }
        .sheet-body {
          padding: 2rem 2.2rem 1rem;
        }
        .gal-arrow {
          position: absolute;
          top: 42%;
          transform: translateY(-50%);
          width: 44px;
          height: 44px;
          border-radius: 50%;
          border: 1px solid rgba(245, 240, 225, 0.35);
          background: rgba(10, 10, 10, 0.45);
          color: #f5f0e1;
          font-size: 1.4rem;
          line-height: 1;
          cursor: pointer;
          z-index: 4;
          backdrop-filter: blur(6px);
          transition: background 0.2s ease, border-color 0.2s ease;
        }
        .gal-arrow:hover {
          background: rgba(184, 155, 114, 0.85);
          border-color: #b89b72;
          color: #111;
        }
        .gal-arrow.left {
          left: 16px;
        }
        .gal-arrow.right {
          right: 16px;
        }
        .gal-count {
          position: absolute;
          top: 22px;
          right: 70px;
          font-size: 0.72rem;
          letter-spacing: 1px;
          padding: 0.3rem 0.7rem;
          border-radius: 50px;
          background: rgba(10, 10, 10, 0.55);
          color: #f5f0e1;
          z-index: 4;
        }
        .sheet-desc {
          margin: 0 0 1.8rem;
          max-width: 760px;
          color: rgba(245, 240, 225, 0.72);
          line-height: 1.7;
          font-size: 0.95rem;
        }
        .unit-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(230px, 1fr));
          gap: 1.2rem;
        }
        .unit-card {
          border: 1px solid rgba(184, 155, 114, 0.18);
          border-radius: 16px;
          overflow: hidden;
          background: rgba(255, 255, 255, 0.02);
          display: flex;
          flex-direction: column;
          transition: transform 0.35s cubic-bezier(0.23, 1, 0.32, 1), border-color 0.35s ease;
        }
        .unit-card:hover {
          transform: translateY(-6px);
          border-color: rgba(184, 155, 114, 0.5);
        }
        .unit-photo {
          position: relative;
          height: 150px;
          overflow: hidden;
        }
        .unit-photo img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          transition: transform 0.8s ease;
        }
        .unit-card:hover .unit-photo img {
          transform: scale(1.07);
        }
        .unit-from {
          position: absolute;
          right: 10px;
          bottom: 10px;
          font-size: 0.75rem;
          font-weight: 600;
          color: #b89b72;
          background: rgba(10, 10, 10, 0.78);
          border: 1px solid rgba(184, 155, 114, 0.35);
          padding: 0.25rem 0.65rem;
          border-radius: 50px;
        }
        .unit-info {
          padding: 1rem 1.1rem 1.1rem;
          display: flex;
          flex-direction: column;
          gap: 0.4rem;
          flex: 1;
        }
        .unit-name {
          font-size: 1.15rem;
          font-weight: 400;
        }
        .unit-note {
          font-size: 0.75rem;
          color: rgba(245, 240, 225, 0.55);
        }
        .unit-rates {
          list-style: none;
          margin: 0.3rem 0 0.6rem;
          padding: 0;
          font-size: 0.82rem;
        }
        .unit-rates li {
          display: flex;
          justify-content: space-between;
          padding: 0.35rem 0;
          border-bottom: 1px dashed rgba(255, 255, 255, 0.08);
          color: rgba(245, 240, 225, 0.7);
        }
        .unit-rates strong {
          color: #b89b72;
          font-weight: 600;
        }
        .unit-book {
          margin-top: auto;
          border: 0;
          border-radius: 50px;
          background: #b89b72;
          color: #111;
          font-weight: 600;
          font-size: 0.72rem;
          letter-spacing: 1.5px;
          text-transform: uppercase;
          padding: 0.8rem 1rem;
          cursor: pointer;
          transition: background 0.2s ease, transform 0.2s ease;
        }
        .unit-book:hover {
          background: #d2b386;
          transform: translateY(-1px);
        }
        .sheet-facts {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 2rem;
          margin: 2.2rem 0 1rem;
          padding-top: 1.6rem;
          border-top: 1px solid rgba(245, 240, 225, 0.08);
        }
        .facts-title {
          font-size: 0.72rem;
          color: #b89b72;
          font-weight: 600;
          letter-spacing: 2px;
          text-transform: uppercase;
          margin-bottom: 0.7rem;
        }
        .facts-list {
          margin: 0;
          padding-left: 1.1rem;
          font-size: 0.82rem;
          line-height: 1.75;
          color: rgba(245, 240, 225, 0.72);
        }
        .amenity-list {
          list-style: none;
          padding: 0;
          margin: 0;
          display: flex;
          flex-wrap: wrap;
          gap: 0.45rem;
        }
        .amenity-list li {
          font-size: 0.72rem;
          padding: 0.3rem 0.7rem;
          border-radius: 50px;
          border: 1px solid rgba(184, 155, 114, 0.2);
          background: rgba(184, 155, 114, 0.06);
          color: rgba(245, 240, 225, 0.82);
        }
        .sheet-bar {
          position: sticky;
          bottom: 0;
          display: flex;
          align-items: center;
          gap: 0.8rem;
          padding: 1rem 2.2rem;
          background: rgba(14, 14, 14, 0.96);
          border-top: 1px solid rgba(184, 155, 114, 0.2);
          backdrop-filter: blur(10px);
        }
        .bar-price {
          display: flex;
          flex-direction: column;
          margin-right: auto;
          font-size: 0.75rem;
          color: rgba(245, 240, 225, 0.6);
        }
        .bar-price strong {
          font-size: 1rem;
          color: #b89b72;
          font-weight: 600;
        }
        .bar-wa,
        .bar-book {
          border-radius: 50px;
          padding: 0.85rem 1.5rem;
          font-size: 0.75rem;
          letter-spacing: 1.5px;
          text-transform: uppercase;
          font-weight: 600;
          cursor: pointer;
          text-decoration: none;
          white-space: nowrap;
        }
        .bar-wa {
          border: 1px solid rgba(245, 240, 225, 0.3);
          color: #f5f0e1;
          background: transparent;
        }
        .bar-book {
          border: 0;
          background: #b89b72;
          color: #111;
        }
        @media (max-width: 720px) {
          .room-modal-overlay {
            padding: 0;
            align-items: flex-end;
          }
          .room-sheet {
            max-height: 94vh;
            border-radius: 22px 22px 0 0 !important;
          }
          .sheet-gallery {
            height: 300px;
            border-radius: 22px 22px 0 0;
          }
          .gallery-title {
            left: 1.2rem;
            right: 1.2rem;
            bottom: 1.4rem;
          }
          .gallery-dots {
            display: none;
          }
          .gal-arrow {
            width: 38px;
            height: 38px;
            top: 38%;
          }
          .gal-arrow.left {
            left: 10px;
          }
          .gal-arrow.right {
            right: 10px;
          }
          .sheet-body {
            padding: 1.4rem 1.1rem 0.5rem;
          }
          .unit-grid {
            grid-template-columns: 1fr 1fr;
            gap: 0.8rem;
          }
          .unit-photo {
            height: 110px;
          }
          .unit-info {
            padding: 0.8rem;
          }
          .unit-name {
            font-size: 1rem;
          }
          .unit-book {
            font-size: 0.65rem;
            letter-spacing: 0.5px;
            padding: 0.7rem 0.5rem;
          }
          .sheet-facts {
            grid-template-columns: 1fr;
            gap: 1.4rem;
          }
          .sheet-bar {
            padding: 0.8rem 1rem calc(0.8rem + env(safe-area-inset-bottom));
          }
          .bar-price span {
            display: none;
          }
          .bar-wa,
          .bar-book {
            padding: 0.8rem 1rem;
            letter-spacing: 0.5px;
          }
        }
        @media (prefers-reduced-motion: reduce) {
          .gallery-img {
            transition: opacity 0.3s ease;
            transform: none !important;
          }
        }
      `}</style>
    </div>
  );
};

// ---------------------------------------------------------------------------
// Section: floating cards + full room catalogue
// ---------------------------------------------------------------------------
export const RoomExplorer = ({ onBookNow }: { onBookNow?: (roomType: string, unit?: string) => void }) => {
  const [activeRoom, setActiveRoom] = useState<any | null>(null);
  const [roomsList, setRoomsList] = useState<any[]>(ROOM_CATALOG);
  const [isMounted, setIsMounted] = useState(false);
  const [focus, setFocus] = useState(0);
  const dragX = useRef<number | null>(null);
  const indicatorRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setIsMounted(true);
    // Rooms can be edited from the admin panel; use those when available.
    fetch("/api/rooms")
      .then((r) => r.json())
      .then((data) => {
        if (data.success && Array.isArray(data.rooms) && data.rooms.length && data.rooms.every((r) => Array.isArray(r.unitList))) {
          setRoomsList(data.rooms);
        }
      })
      .catch(() => {});
  }, []);

  const count = roomsList.length;
  const go = (d: number) => setFocus((f) => (f + d + count) % count);
  const [paused, setPaused] = useState(false);
  const resumeTimer = useRef<any>(null);
  const pauseFor = (ms = 8000) => {
    setPaused(true);
    clearTimeout(resumeTimer.current);
    resumeTimer.current = setTimeout(() => setPaused(false), ms);
  };

  // Cards turn by themselves every few seconds (phone and desktop); any touch, click or hover pauses it.
  useEffect(() => {
    if (paused || activeRoom || count < 2) return;
    if (typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = setInterval(() => setFocus((f) => (f + 1) % count), 4200);
    return () => clearInterval(id);
  }, [paused, activeRoom, count]);

  return (
    <div style={{ position: "relative", width: "100%", display: "flex", flexDirection: "column", gap: "3rem" }}>
      {activeRoom &&
        isMounted &&
        createPortal(<RoomDetailsModal room={activeRoom} onClose={() => setActiveRoom(null)} onBookNow={onBookNow} />, document.body)}

      {/* Floating 3D cards */}
      <div
        className="room-explorer-canvas-container"
        tabIndex={0}
        aria-label="Room types. Use left and right arrows to browse, Enter to open."
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") go(1);
          if (e.key === "ArrowLeft") go(-1);
          if (e.key === "Enter") setActiveRoom(roomsList[focus]);
        }}
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
        onPointerDown={(e) => {
          dragX.current = e.clientX;
          pauseFor();
        }}
        onPointerUp={(e) => {
          if (dragX.current === null) return;
          const dx = e.clientX - dragX.current;
          dragX.current = null;
          if (Math.abs(dx) > 50) go(dx < 0 ? 1 : -1);
        }}
        style={{ height: "600px", width: "100%", position: "relative", touchAction: "pan-y", outline: "none" }}
      >
        {isMounted ? (
          <Canvas camera={{ position: [0, 0, 5.6], fov: 55 }} dpr={typeof window !== "undefined" && window.innerWidth < 768 ? 1 : [1, 2]}>
            <ambientLight intensity={0.32} />
            <directionalLight position={[5, 5, 5]} intensity={1} color={CREAM} />
            <pointLight position={[-5, 5, -5]} intensity={0.5} color={GOLD} />
            <Carousel rooms={roomsList} focus={focus} setFocus={setFocus} onOpen={setActiveRoom} indicatorRef={indicatorRef} />
          </Canvas>
        ) : (
          <div style={{ height: "100%", background: "#111" }} />
        )}

        {/* Prev / next */}
        {[-1, 1].map((d) => (
          <button
            key={d}
            onClick={() => {
              pauseFor();
              go(d);
            }}
            aria-label={d < 0 ? "Previous room" : "Next room"}
            className="explorer-arrow"
            style={{
              position: "absolute",
              top: "50%",
              [d < 0 ? "left" : "right"]: "0.5rem",
              transform: "translateY(-50%)",
              width: 48,
              height: 48,
              borderRadius: "50%",
              border: "1px solid rgba(184,155,114,0.4)",
              background: "rgba(10,10,10,0.6)",
              color: GOLD,
              fontSize: "1.2rem",
              cursor: "pointer",
              zIndex: 5,
            }}
          >
            {d < 0 ? "‹" : "›"}
          </button>
        ))}

        {/* Scroll indicator for the cards: fills one segment per card as they arrive */}
        <div ref={indicatorRef} className="card-scroll-indicator" aria-hidden="true">
          <span className="csi-cue">
            Scroll
            <span className="csi-line">
              <span className="csi-line-fill" />
              <span className="csi-dot" />
            </span>
          </span>
          <span className="csi-segs">
            {roomsList.map((r, i) => (
              <span key={r.id || r.name || i} className="csi-seg">
                <span className="csi-seg-fill" />
              </span>
            ))}
          </span>
        </div>
        <style jsx>{`
          .card-scroll-indicator {
            position: absolute;
            left: 50%;
            bottom: 2.6rem;
            transform: translateX(-50%);
            z-index: 4;
            display: flex;
            align-items: center;
            gap: 1rem;
            pointer-events: none;
            color: rgba(245, 240, 225, 0.55);
            font-size: 0.6rem;
            font-weight: 600;
            letter-spacing: 3px;
            text-transform: uppercase;
          }
          .csi-cue {
            display: inline-flex;
            align-items: center;
            gap: 0.6rem;
            transition: opacity 0.6s ease;
          }
          .csi-line {
            position: relative;
            width: 1px;
            height: 26px;
            background: rgba(184, 155, 114, 0.22);
            overflow: hidden;
          }
          .csi-line-fill {
            position: absolute;
            inset: 0;
            background: #b89b72;
            transform-origin: top;
            transform: scaleY(0);
          }
          .csi-dot {
            position: absolute;
            left: -1px;
            top: 0;
            width: 3px;
            height: 6px;
            border-radius: 3px;
            background: #f5f0e1;
            animation: csiDrop 1.8s cubic-bezier(0.65, 0, 0.35, 1) infinite;
          }
          @keyframes csiDrop {
            0% { transform: translateY(-6px); opacity: 0; }
            25% { opacity: 1; }
            100% { transform: translateY(26px); opacity: 0; }
          }
          .csi-segs {
            display: inline-flex;
            gap: 6px;
          }
          .csi-seg {
            position: relative;
            width: 22px;
            height: 2px;
            border-radius: 2px;
            background: rgba(184, 155, 114, 0.2);
            overflow: hidden;
          }
          .csi-seg-fill {
            position: absolute;
            inset: 0;
            background: #b89b72;
            transform-origin: left;
            transform: scaleX(0);
          }
          @media (max-width: 720px) {
            .card-scroll-indicator {
              bottom: 0.4rem;
              gap: 0.8rem;
            }
            .csi-seg {
              width: 16px;
            }
          }
          @media (prefers-reduced-motion: reduce) {
            .csi-dot {
              animation: none;
              display: none;
            }
            .csi-cue {
              transition: none;
            }
          }
        `}</style>
      </div>

      {/* Room name tabs under the cards */}
      <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: "0.5rem", marginTop: "-2rem" }}>
        {roomsList.map((r, i) => (
          <button
            key={r.id || r.name}
            onClick={() => { pauseFor(); setFocus(i); }}
            style={{
              borderRadius: 50,
              padding: "0.5rem 1rem",
              fontSize: "0.78rem",
              cursor: "pointer",
              border: `1px solid ${i === focus ? GOLD : "rgba(245,240,225,0.15)"}`,
              background: i === focus ? "rgba(184,155,114,0.15)" : "transparent",
              color: i === focus ? GOLD : "rgba(245,240,225,0.7)",
            }}
          >
            {r.name}
          </button>
        ))}
      </div>

      {/* All rooms catalogue */}
      <div style={{ padding: "0 1rem" }}>
        <h3 style={{ fontSize: "1.3rem", fontWeight: 300, color: CREAM, letterSpacing: "2px", textTransform: "uppercase", margin: "1rem 0 0.6rem", textAlign: "center" }}>
          Rooms &amp; Rates
        </h3>
        <p style={{ textAlign: "center", color: "rgba(245,240,225,0.55)", fontSize: "0.85rem", margin: "0 0 2rem" }}>
          Rates per night include GST and breakfast. Check-in {POLICY.checkIn}, check-out {POLICY.checkOut}.
        </p>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: "2rem" }}>
          {roomsList.map((room) => {
            return (
              <div
                key={room.id || room.name}
                className="glass card-hover-effect"
                style={{ borderRadius: 16, overflow: "hidden", border: "1px solid rgba(184, 155, 114, 0.15)", display: "flex", flexDirection: "column", position: "relative", boxShadow: "0 20px 40px rgba(0,0,0,0.3)", background: "rgba(255,255,255,0.01)" }}
              >
                <div style={{ height: 220, width: "100%", position: "relative", overflow: "hidden", cursor: "pointer" }} onClick={() => setActiveRoom(room)}>
                  <img className="zoom-in-bg" src={room.images?.[0]} alt={room.name} loading="lazy" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                </div>

                <div style={{ padding: "1.6rem", display: "flex", flexDirection: "column", gap: "1rem", flex: 1, justifyContent: "space-between" }}>
                  <div>
                    <h4 style={{ color: CREAM, fontFamily: "var(--font-display)", fontSize: "1.65rem", fontWeight: 500, letterSpacing: "0.02em", margin: 0 }}>{room.name}</h4>
                    <span style={{ display: "block", marginTop: "0.25rem", fontSize: "0.7rem", letterSpacing: "2px", textTransform: "uppercase", color: "rgba(245,240,225,0.5)" }}>
                      From {inr(room.price)} a night ·{" "}
                      <a href={`/rooms/${room.id}`} style={{ color: GOLD, textDecoration: "none", whiteSpace: "nowrap" }}>
                        Room page →
                      </a>
                    </span>
                    <p style={{ color: "rgba(245, 240, 225, 0.6)", fontSize: "0.85rem", lineHeight: 1.6, margin: "0.6rem 0 1rem" }}>{room.desc}</p>

                    <div style={{ display: "flex", flexWrap: "wrap", gap: "0.4rem 1.2rem", fontSize: "0.75rem", color: "rgba(245,240,225,0.7)", marginBottom: "1rem", borderTop: "1px solid rgba(255,255,255,0.06)", borderBottom: "1px solid rgba(255,255,255,0.06)", padding: "0.6rem 0" }}>
                      <span>{room.bedType}</span>
                      <span>Up to {room.maxGuests} guests</span>
                      <span>{(room.units || []).join(", ")}</span>
                    </div>

                    <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.8rem" }}>
                      <tbody>
                        {rateGroups(room).map((g) => (
                          <tr key={g.label} style={{ borderBottom: "1px dashed rgba(255,255,255,0.08)" }}>
                            <td style={{ padding: "0.45rem 0", color: "rgba(245,240,225,0.75)", verticalAlign: "top" }}>{g.label}</td>
                            <td style={{ padding: "0.45rem 0", textAlign: "right" }}>
                              {g.rates.map((r) => (
                                <div key={r.guests} style={{ whiteSpace: "nowrap" }}>
                                  <span style={{ color: GOLD, fontWeight: 600 }}>{inr(r.price)}</span>
                                  <span style={{ color: "rgba(245,240,225,0.5)" }}> · {r.guests} guests</span>
                                </div>
                              ))}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  <div style={{ display: "flex", gap: "1rem", marginTop: "0.5rem" }}>
                    <button
                      onClick={() => onBookNow && onBookNow(room.name)}
                      className="button"
                      style={{ borderRadius: 50, backgroundColor: GOLD, color: "#111111", padding: "0.75rem 1.4rem", fontSize: "0.72rem", letterSpacing: "1px", textTransform: "uppercase", fontWeight: 600, flex: 1.2 }}
                    >
                      Book Now
                    </button>
                    <button
                      onClick={() => setActiveRoom(room)}
                      style={{ borderRadius: 50, backgroundColor: "transparent", border: "1px solid rgba(245, 240, 225, 0.25)", color: "rgba(245, 240, 225, 0.85)", padding: "0.75rem 1.2rem", fontSize: "0.72rem", letterSpacing: "1px", textTransform: "uppercase", cursor: "pointer", flex: 1 }}
                    >
                      View Rooms
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
