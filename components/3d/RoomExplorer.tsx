// @ts-nocheck
import { useState, useRef, useEffect, Suspense } from "react";
import { createPortal } from "react-dom";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { Text, Image as DreiImage } from "@react-three/drei";
import gsap from "gsap";
import { ROOM_CATALOG, POLICY, inr, roomOptions } from "../../lib/roomCatalog";

const GOLD = "#b89b72";
const CREAM = "#f5f0e1";
// Fonts shipped with the site, so the 3D card text never depends on an outside server
const FONT = "/fonts/inter-latin-400-normal.woff";
const FONT_BOLD = "/fonts/inter-latin-600-normal.woff";

// ---------------------------------------------------------------------------
// Floating 3D card
// ---------------------------------------------------------------------------
interface CardProps {
  room: any;
  index: number;
  focus: number;
  total: number;
  spacing: number;
  onClick: () => void;
}

const RoomCard: React.FC<CardProps> = ({ room, index, focus, total, spacing, onClick }) => {
  const groupRef = useRef<THREE.Group>(null);
  const [hovered, setHovered] = useState(false);
  // Circular carousel: cards sit on both sides of the focused one
  const half = Math.floor(total / 2);
  const offset = ((index - focus + total + half) % total) - half;
  const isFocused = offset === 0;

  useFrame((state) => {
    const g = groupRef.current;
    if (!g) return;
    const t = state.clock.getElapsedTime();
    const targetX = offset * spacing;
    const targetZ = -Math.abs(offset) * 1.3;
    const targetRotY = -offset * 0.32 + (hovered && isFocused ? 0.12 : 0);
    g.position.x = THREE.MathUtils.lerp(g.position.x, targetX, 0.08);
    g.position.z = THREE.MathUtils.lerp(g.position.z, targetZ, 0.08);
    g.position.y = Math.sin(t * 1.4 + index) * 0.12; // gentle float
    g.rotation.y = THREE.MathUtils.lerp(g.rotation.y, targetRotY, 0.08);
    const s = hovered ? 1.05 : 1;
    g.scale.lerp(new THREE.Vector3(s, s, s), 0.1);
  });

  const guestsLine = `UP TO ${room.maxGuests} GUESTS  ·  ${(room.units || []).length || room.availableCount} UNITS`;

  return (
    <group
      ref={groupRef}
      position={[offset * spacing, 0, -Math.abs(offset) * 1.3]}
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
      <mesh>
        <boxGeometry args={[2.3, 3.3, 0.08]} />
        <meshStandardMaterial color={room.color || "#0b3d2e"} roughness={0.25} metalness={0.65} />
      </mesh>

      {room.images?.[0] && (
        <Suspense fallback={null}>
          <DreiImage url={room.images[0]} scale={[2.1, 1.45]} position={[0, 0.8, 0.05]} toneMapped={false} />
        </Suspense>
      )}

      <Suspense fallback={null}>
      <Text font={FONT_BOLD} position={[0, -0.12, 0.06]} fontSize={0.165} color={CREAM} anchorX="center" anchorY="middle" maxWidth={2}>
        {room.name.toUpperCase()}
      </Text>
      <Text font={FONT_BOLD} position={[0, -0.5, 0.06]} fontSize={0.14} color={room.theme || GOLD} anchorX="center" anchorY="middle">
        {`FROM INR ${Number(room.price).toLocaleString("en-IN")} / NIGHT`}
      </Text>
      <Text font={FONT} position={[0, -0.74, 0.06]} fontSize={0.075} color="#d9d2c0" anchorX="center" anchorY="middle">
        INCLUDING GST AND BREAKFAST
      </Text>
      <Text font={FONT} position={[0, -1.0, 0.06]} fontSize={0.08} color="#d9d2c0" anchorX="center" anchorY="middle" maxWidth={2}>
        {guestsLine}
      </Text>
      <Text font={FONT_BOLD} position={[0, -1.36, 0.06]} fontSize={0.105} color={CREAM} anchorX="center" anchorY="middle" letterSpacing={0.12}>
        {isFocused ? "EXPLORE ROOM" : "VIEW"}
      </Text>
      </Suspense>
    </group>
  );
};

const Carousel = ({ rooms, focus, setFocus, onOpen }) => {
  const { viewport } = useThree();
  const spacing = Math.max(1.9, Math.min(2.9, viewport.width / 2.6));
  return (
    <>
      {rooms.map((room, idx) => (
        <RoomCard
          key={room.id || room.name}
          room={room}
          index={idx}
          focus={focus}
          total={rooms.length}
          spacing={spacing}
          onClick={() => (idx === focus ? onOpen(room) : setFocus(idx))}
        />
      ))}
    </>
  );
};

// ---------------------------------------------------------------------------
// Room details modal (photos, info, all rates incl. GST)
// ---------------------------------------------------------------------------
interface TourProps {
  room: any;
  onClose: () => void;
  onBookNow?: (roomType: string) => void;
}

const RoomDetailsModal: React.FC<TourProps> = ({ room, onClose, onBookNow }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const images = room.images && room.images.length > 0 ? room.images : ["/img/river-sunset.jpg"];
  const [activeImage, setActiveImage] = useState(images[0]);
  const [matrix, setMatrix] = useState<any[]>([]);
  const options = roomOptions(room);

  useEffect(() => {
    document.body.style.overflow = "hidden";
    gsap.fromTo(containerRef.current, { opacity: 0 }, { opacity: 1, duration: 0.45, ease: "power2.out" });

    const onKey = (e: KeyboardEvent) => e.key === "Escape" && handleClose();
    window.addEventListener("keydown", onKey);

    fetch(`/api/rooms/availability?roomType=${encodeURIComponent(room.name)}`)
      .then((r) => r.json())
      .then((data) => data.success && data.matrix && setMatrix(data.matrix))
      .catch(() => {});

    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [room.name]);

  const handleClose = () => {
    gsap.to(containerRef.current, { opacity: 0, duration: 0.35, ease: "power2.in", onComplete: onClose });
  };

  const amenities = room.amenities && room.amenities.length > 0 ? room.amenities : [];

  return (
    <div
      ref={containerRef}
      role="dialog"
      aria-modal="true"
      aria-label={room.name}
      onClick={(e) => e.target === e.currentTarget && handleClose()}
      className="room-modal-overlay"
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 9999,
        backgroundColor: "rgba(10, 10, 10, 0.96)",
        backdropFilter: "blur(20px)",
        WebkitBackdropFilter: "blur(20px)",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        padding: "2rem",
        color: CREAM,
      }}
    >
      <div
        className="portfolio-card glass"
        style={{
          width: "100%",
          maxWidth: "1100px",
          backgroundColor: "rgba(255, 255, 255, 0.02)",
          border: "1px solid rgba(184, 155, 114, 0.2)",
          borderRadius: "24px",
          display: "grid",
          gridTemplateColumns: "minmax(0, 1.05fr) minmax(0, 1fr)",
          overflow: "hidden",
          boxShadow: "0 40px 100px rgba(0, 0, 0, 0.9)",
          position: "relative",
          maxHeight: "90vh",
        }}
      >
        {/* Close */}
        <button
          onClick={handleClose}
          aria-label="Close"
          style={{
            position: "absolute",
            top: 14,
            right: 14,
            zIndex: 20,
            width: 40,
            height: 40,
            borderRadius: "50%",
            border: "1px solid rgba(245,240,225,0.25)",
            background: "rgba(10,10,10,0.6)",
            color: CREAM,
            fontSize: "1rem",
            cursor: "pointer",
          }}
        >
          ✕
        </button>

        {/* Left: photos */}
        <div className="media-window" style={{ position: "relative", width: "100%", height: "100%", minHeight: "480px", overflow: "hidden", backgroundColor: "#000" }}>
          <img src={activeImage} alt={room.name} className="hover-zoom-media" style={{ width: "100%", height: "100%", objectFit: "cover" }} />

          {room.imagesAreGeneral && (
            <span style={{ position: "absolute", top: 16, left: 16, fontSize: "0.7rem", background: "rgba(10,10,10,0.6)", padding: "0.3rem 0.7rem", borderRadius: 50, color: "rgba(245,240,225,0.85)" }}>
              Resort photos
            </span>
          )}

          {images.length > 1 && (
            <div style={{ position: "absolute", bottom: 20, left: 20, display: "flex", gap: 8, zIndex: 12, background: "rgba(10,10,10,0.5)", padding: 6, borderRadius: 10, backdropFilter: "blur(5px)" }}>
              {images.map((img: string, i: number) => (
                <button
                  key={i}
                  onMouseEnter={() => setActiveImage(img)}
                  onClick={() => setActiveImage(img)}
                  aria-label={`Photo ${i + 1}`}
                  style={{
                    width: 54,
                    height: 54,
                    padding: 0,
                    borderRadius: 6,
                    overflow: "hidden",
                    cursor: "pointer",
                    border: activeImage === img ? `2px solid ${GOLD}` : "1px solid rgba(255,255,255,0.3)",
                    background: "none",
                  }}
                >
                  <img src={img} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right: details */}
        <div className="details-sheet" style={{ padding: "2.5rem 2.2rem", display: "flex", flexDirection: "column", gap: "1.4rem", overflowY: "auto", minWidth: 0 }}>
          <div>
            <span style={{ fontSize: "0.7rem", color: GOLD, fontWeight: 600, letterSpacing: "3px", textTransform: "uppercase" }}>
              {(room.units || []).length} units · up to {room.maxGuests} guests
            </span>
            <h2 style={{ fontSize: "1.9rem", fontWeight: 300, color: CREAM, margin: "0.4rem 0 0.8rem", lineHeight: 1.2 }}>{room.name}</h2>
            <p style={{ color: "rgba(245, 240, 225, 0.72)", fontSize: "0.9rem", lineHeight: 1.65, margin: 0 }}>{room.fullDesc || room.desc}</p>
          </div>

          {/* Rates table */}
          <div>
            <div role="heading" aria-level={3} style={{ fontSize: "0.75rem", color: GOLD, fontWeight: 600, letterSpacing: "2px", textTransform: "uppercase", margin: "0 0 0.6rem" }}>
              Rates per night (incl. GST & breakfast)
            </div>
            <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.85rem" }}>
              <thead>
                <tr style={{ color: "rgba(245,240,225,0.55)", textAlign: "left" }}>
                  <th style={{ fontWeight: 500, padding: "0.4rem 0" }}>Option</th>
                  <th style={{ fontWeight: 500, padding: "0.4rem 0" }}>Guests</th>
                  <th style={{ fontWeight: 500, padding: "0.4rem 0", textAlign: "right" }}>Rate</th>
                </tr>
              </thead>
              <tbody>
                {options.map((opt) =>
                  room.rates
                    .filter((r) => r.option === opt)
                    .map((r, i) => (
                      <tr key={opt + r.guests} style={{ borderTop: "1px solid rgba(245,240,225,0.08)" }}>
                        <td style={{ padding: "0.5rem 0", color: i === 0 ? CREAM : "rgba(245,240,225,0.35)" }}>{i === 0 ? opt : "〃"}</td>
                        <td style={{ padding: "0.5rem 0", color: "rgba(245,240,225,0.8)" }}>{r.guests} guests</td>
                        <td style={{ padding: "0.5rem 0", textAlign: "right", color: GOLD, fontWeight: 600, whiteSpace: "nowrap" }}>{inr(r.price)}</td>
                      </tr>
                    ))
                )}
              </tbody>
            </table>
            <p style={{ fontSize: "0.75rem", color: "rgba(245,240,225,0.55)", margin: "0.6rem 0 0", lineHeight: 1.6 }}>
              Extra bed {inr(POLICY.extraBed)}. Children are up to {POLICY.childMaxAge} years old; older guests count as adults.
            </p>
          </div>

          {/* Policies */}
          <div className="room-policy-grid" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.6rem 1rem", fontSize: "0.8rem", color: "rgba(245,240,225,0.75)", padding: "0.9rem 0", borderTop: "1px solid rgba(245,240,225,0.1)", borderBottom: "1px solid rgba(245,240,225,0.1)" }}>
            <div><strong style={{ color: CREAM }}>Check-in:</strong> {room.checkInTime || POLICY.checkIn}</div>
            <div><strong style={{ color: CREAM }}>Check-out:</strong> {room.checkOutTime || POLICY.checkOut}</div>
            <div style={{ gridColumn: "1 / -1", fontSize: "0.75rem", color: "rgba(245,240,225,0.6)", lineHeight: 1.6 }}>{POLICY.advance} {POLICY.cancellation}</div>
          </div>

          {/* Availability */}
          {matrix.length > 0 && (
            <div>
              <span style={{ fontSize: "0.65rem", color: GOLD, fontWeight: 600, letterSpacing: "1px", textTransform: "uppercase" }}>Next 7 days</span>
              <div style={{ display: "flex", gap: "0.4rem", marginTop: "0.4rem", overflowX: "auto", paddingBottom: "0.4rem" }}>
                {matrix.slice(0, 7).map((day, idx) => {
                  const dateObj = new Date(day.date);
                  const color = day.status === "Available" ? "#0b3d2e" : day.status === "Limited Rooms" ? "#e1caa0" : "#ffbaba";
                  const textColor = day.status === "Available" ? CREAM : "#111111";
                  return (
                    <div key={idx} style={{ flex: "1 0 auto", minWidth: 46, padding: "0.4rem 0.2rem", background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.05)", borderRadius: 8, display: "flex", flexDirection: "column", alignItems: "center", gap: "0.2rem", fontSize: "0.65rem" }}>
                      <span style={{ opacity: 0.6 }}>
                        {dateObj.toLocaleDateString("en-IN", { weekday: "short" })} {dateObj.getDate()}
                      </span>
                      <span style={{ padding: "0.1rem 0.3rem", borderRadius: 4, backgroundColor: color, color: textColor, fontWeight: 600, fontSize: "0.55rem" }}>
                        {day.status === "Available" ? "OPEN" : day.status === "Limited Rooms" ? "FEW" : "FULL"}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Amenities */}
          <div>
            <div role="heading" aria-level={3} style={{ fontSize: "0.75rem", color: GOLD, fontWeight: 600, letterSpacing: "2px", textTransform: "uppercase", margin: "0 0 0.6rem" }}>Amenities</div>
            <ul style={{ listStyle: "none", padding: 0, margin: 0, display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.45rem 1rem" }}>
              {amenities.map((feat: string, idx: number) => (
                <li key={idx} style={{ display: "flex", alignItems: "flex-start", gap: "0.5rem", fontSize: "0.78rem", color: "rgba(245, 240, 225, 0.85)" }}>
                  <span style={{ color: GOLD }}>✦</span>
                  <span>{feat}</span>
                </li>
              ))}
            </ul>
          </div>

          <div style={{ display: "flex", gap: "1rem", marginTop: "0.5rem" }}>
            <button
              onClick={() => {
                handleClose();
                if (onBookNow) setTimeout(() => onBookNow(room.name), 450);
              }}
              className="button"
              style={{ borderRadius: 50, backgroundColor: GOLD, color: "#111111", padding: "0.9rem 1.5rem", fontSize: "0.75rem", letterSpacing: "2px", textTransform: "uppercase", fontWeight: 600, flex: 1.4 }}
            >
              Book Now
            </button>
            <button
              onClick={handleClose}
              className="btn-exit"
              style={{ borderRadius: 50, backgroundColor: "transparent", border: "1px solid rgba(245, 240, 225, 0.25)", color: "rgba(245, 240, 225, 0.8)", padding: "0.9rem 1.5rem", fontSize: "0.75rem", letterSpacing: "2px", textTransform: "uppercase", cursor: "pointer", flex: 1 }}
            >
              Back
            </button>
          </div>
        </div>
      </div>

      <style jsx>{`
        .hover-zoom-media {
          animation: slowPan 20s infinite alternate ease-in-out;
        }
        .btn-exit:hover {
          border-color: #f5f0e1 !important;
          color: #f5f0e1 !important;
        }
        @keyframes slowPan {
          0% { transform: scale(1.02); }
          100% { transform: scale(1.12); }
        }
        @media (prefers-reduced-motion: reduce) {
          .hover-zoom-media { animation: none; }
        }
        @media (max-width: 820px) {
          .room-modal-overlay {
            padding: 0.6rem !important;
          }
          .portfolio-card {
            grid-template-columns: minmax(0, 1fr) !important;
            max-height: 92vh;
            overflow-y: auto;
          }
          .media-window {
            min-height: 260px !important;
            height: 260px !important;
          }
          .details-sheet {
            padding: 1.8rem 1.4rem !important;
            overflow-y: visible !important;
          }
        }
      `}</style>
    </div>
  );
};

// ---------------------------------------------------------------------------
// Section: floating cards + full room catalogue
// ---------------------------------------------------------------------------
export const RoomExplorer = ({ onBookNow }: { onBookNow?: (roomType: string) => void }) => {
  const [activeRoom, setActiveRoom] = useState<any | null>(null);
  const [roomsList, setRoomsList] = useState<any[]>(ROOM_CATALOG);
  const [isMounted, setIsMounted] = useState(false);
  const [focus, setFocus] = useState(0);
  const dragX = useRef<number | null>(null);

  useEffect(() => {
    setIsMounted(true);
    // Rooms can be edited from the admin panel; use those when available.
    fetch("/api/rooms")
      .then((r) => r.json())
      .then((data) => {
        if (data.success && Array.isArray(data.rooms) && data.rooms.length && data.rooms.every((r) => Array.isArray(r.rates))) {
          setRoomsList(data.rooms);
        }
      })
      .catch(() => {});
  }, []);

  const count = roomsList.length;
  const go = (d: number) => setFocus((f) => (f + d + count) % count);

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
        onPointerDown={(e) => (dragX.current = e.clientX)}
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
            <ambientLight intensity={0.5} />
            <directionalLight position={[5, 5, 5]} intensity={1} color={CREAM} />
            <pointLight position={[-5, 5, -5]} intensity={0.5} color={GOLD} />
            <Carousel rooms={roomsList} focus={focus} setFocus={setFocus} onOpen={setActiveRoom} />
          </Canvas>
        ) : (
          <div style={{ height: "100%", background: "#111" }} />
        )}

        {/* Prev / next */}
        {[-1, 1].map((d) => (
          <button
            key={d}
            onClick={() => go(d)}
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
      </div>

      {/* Room name tabs under the cards */}
      <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: "0.5rem", marginTop: "-2rem" }}>
        {roomsList.map((r, i) => (
          <button
            key={r.id || r.name}
            onClick={() => setFocus(i)}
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
            {r.name} · {inr(r.price)}
          </button>
        ))}
      </div>

      {/* All rooms catalogue */}
      <div style={{ padding: "0 1rem" }}>
        <h3 style={{ fontSize: "1.3rem", fontWeight: 300, color: CREAM, letterSpacing: "2px", textTransform: "uppercase", margin: "1rem 0 0.6rem", textAlign: "center" }}>
          All Rooms & Rates
        </h3>
        <p style={{ textAlign: "center", color: "rgba(245,240,225,0.55)", fontSize: "0.85rem", margin: "0 0 2rem" }}>
          Rates per night include GST and breakfast. Check-in {POLICY.checkIn}, check-out {POLICY.checkOut}.
        </p>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: "2rem" }}>
          {roomsList.map((room) => {
            const opts = roomOptions(room);
            return (
              <div
                key={room.id || room.name}
                className="glass card-hover-effect"
                style={{ borderRadius: 16, overflow: "hidden", border: "1px solid rgba(184, 155, 114, 0.15)", display: "flex", flexDirection: "column", position: "relative", boxShadow: "0 20px 40px rgba(0,0,0,0.3)", background: "rgba(255,255,255,0.01)" }}
              >
                <div style={{ height: 220, width: "100%", position: "relative", overflow: "hidden", cursor: "pointer" }} onClick={() => setActiveRoom(room)}>
                  <img className="zoom-in-bg" src={room.images?.[0]} alt={room.name} loading="lazy" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                  <div style={{ position: "absolute", top: 16, right: 16, background: "rgba(10,10,10,0.78)", padding: "0.4rem 0.8rem", borderRadius: 50, fontSize: "0.8rem", border: "1px solid rgba(184,155,114,0.3)", color: GOLD, fontWeight: 600 }}>
                    From {inr(room.price)}/night
                  </div>
                </div>

                <div style={{ padding: "1.6rem", display: "flex", flexDirection: "column", gap: "1rem", flex: 1, justifyContent: "space-between" }}>
                  <div>
                    <h4 style={{ color: CREAM, fontSize: "1.3rem", fontWeight: 400, margin: 0 }}>{room.name}</h4>
                    <p style={{ color: "rgba(245, 240, 225, 0.6)", fontSize: "0.85rem", lineHeight: 1.6, margin: "0.6rem 0 1rem" }}>{room.desc}</p>

                    <div style={{ display: "flex", flexWrap: "wrap", gap: "0.4rem 1.2rem", fontSize: "0.75rem", color: "rgba(245,240,225,0.7)", marginBottom: "1rem", borderTop: "1px solid rgba(255,255,255,0.06)", borderBottom: "1px solid rgba(255,255,255,0.06)", padding: "0.6rem 0" }}>
                      <span>{room.bedType}</span>
                      <span>Up to {room.maxGuests} guests</span>
                      <span>{(room.units || []).join(", ")}</span>
                    </div>

                    <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.8rem" }}>
                      <tbody>
                        {opts.map((opt) => (
                          <tr key={opt} style={{ borderBottom: "1px dashed rgba(255,255,255,0.08)" }}>
                            <td style={{ padding: "0.45rem 0", color: "rgba(245,240,225,0.75)", verticalAlign: "top" }}>{opt}</td>
                            <td style={{ padding: "0.45rem 0", textAlign: "right" }}>
                              {room.rates
                                .filter((r) => r.option === opt)
                                .map((r) => (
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
                      Photos & Details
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
