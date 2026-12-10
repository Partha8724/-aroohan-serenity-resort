import { getStore, Stay } from "./store";

// Finds a guest's own booking by reference + the email (or mobile number) used to book it.
export async function findGuestStay(ref: string, emailOrPhone: string): Promise<{ stay: Stay; booking: any } | null> {
  const r = ref.trim().toUpperCase();
  if (!/^AR\d{4}-[A-Z0-9]{4}$/.test(r)) return null;
  try {
    const stays = await getStore().listStays({});
    const key = emailOrPhone.trim().toLowerCase();
    const digits = key.replace(/\D/g, "");
    const stay = stays.find(
      (s) => s.ref === r && ((s.guestEmail && s.guestEmail.toLowerCase() === key) || (digits.length >= 10 && (s.guestPhone || "").replace(/\D/g, "").endsWith(digits.slice(-10))))
    );
    if (!stay) return null;
    const status = stay.status === "CONFIRMED" ? "CONFIRMED" : stay.status === "HOLD" ? "PENDING" : "CANCELLED";
    return {
      stay,
      booking: {
        id: stay.ref,
        guestName: stay.guestName,
        guestEmail: stay.guestEmail,
        guestPhone: stay.guestPhone,
        guestIdentity: stay.guestCity || "",
        roomType: `${stay.roomType} (${stay.unitName})`,
        checkIn: stay.checkIn,
        checkOut: stay.checkOut,
        guests: stay.guests,
        totalPrice: stay.total,
        status,
        createdAt: stay.createdAt,
        paymentStatus: status === "CONFIRMED" ? "CONFIRMED" : status === "PENDING" ? "PENDING" : "CANCELLED",
      },
    };
  } catch {
    return null;
  }
}
