import { useEffect, useState } from "react";
import { useDayPart } from "./DayMood";

// "Today at Aroohan": local time, live temperature and today's sunrise / sunset at the resort.
// Weather comes from Open-Meteo (free, no key). If it can't load, only the time is shown.
const LAT = 26.2;
const LON = 91.95;
const WORDS: Record<number, string> = {
  0: "Clear", 1: "Mostly clear", 2: "Partly cloudy", 3: "Cloudy", 45: "Misty", 48: "Misty",
  51: "Light drizzle", 53: "Drizzle", 55: "Drizzle", 61: "Light rain", 63: "Rain", 65: "Heavy rain",
  80: "Showers", 81: "Showers", 82: "Heavy showers", 95: "Thunderstorm", 96: "Thunderstorm", 99: "Thunderstorm",
};
const hhmm = (iso: string) => {
  const [h, m] = iso.slice(11, 16).split(":").map(Number);
  return `${((h + 11) % 12) + 1}:${String(m).padStart(2, "0")} ${h < 12 ? "AM" : "PM"}`;
};

export const TodayAtAroohan = () => {
  const part = useDayPart();
  const [now, setNow] = useState("");
  const [wx, setWx] = useState<{ temp: number; words: string; sunrise: string; sunset: string } | null>(null);

  useEffect(() => {
    const tick = () => setNow(new Date().toLocaleTimeString("en-IN", { timeZone: "Asia/Kolkata", hour: "numeric", minute: "2-digit" }));
    tick();
    const t = setInterval(tick, 30000);
    const load = () =>
      fetch(`https://api.open-meteo.com/v1/forecast?latitude=${LAT}&longitude=${LON}&current=temperature_2m,weather_code&daily=sunrise,sunset&timezone=Asia%2FKolkata&forecast_days=1`)
        .then((r) => r.json())
        .then((d) => {
          if (typeof d?.current?.temperature_2m !== "number") return;
          setWx({ temp: Math.round(d.current.temperature_2m), words: WORDS[d.current.weather_code] || "", sunrise: hhmm(d.daily.sunrise[0]), sunset: hhmm(d.daily.sunset[0]) });
        })
        .catch(() => {});
    load();
    const w = setInterval(load, 20 * 60 * 1000);
    return () => {
      clearInterval(t);
      clearInterval(w);
    };
  }, []);

  if (!now) return null;
  const greeting = { dawn: "Morning mist on the river", day: "A bright day at the river", golden: "Golden hour on the Brahmaputra", dusk: "Dusk over the hills", night: "A quiet night by the river" }[part];

  return (
    <div className="today" aria-label="Today at Aroohan">
      <span className="k">Today at Aroohan</span>
      <span className="dot hide-sm" />
      <span>{greeting}</span>
      <span className="dot" />
      <span>{now}</span>
      {wx && (
        <>
          <span className="dot" />
          <span>
            {wx.temp}°C{wx.words ? `, ${wx.words.toLowerCase()}` : ""}
          </span>
          <span className="dot hide-sm" />
          <span className="hide-sm">Sunrise {wx.sunrise}</span>
          <span className="dot hide-sm" />
          <span className="hide-sm">Sunset {wx.sunset}</span>
        </>
      )}
      <style jsx>{`
        .today {
          display: inline-flex;
          align-items: center;
          flex-wrap: wrap;
          justify-content: center;
          gap: 0.55rem;
          font-size: 0.74rem;
          letter-spacing: 0.5px;
          color: rgba(245, 240, 225, 0.72);
          padding: 0.5rem 1.1rem;
          border-radius: 40px;
          background: rgba(10, 10, 10, 0.35);
          border: 1px solid rgba(184, 155, 114, 0.22);
          backdrop-filter: blur(8px);
          -webkit-backdrop-filter: blur(8px);
          margin: -1rem 0 1.6rem;
        }
        .k {
          color: #b89b72;
          letter-spacing: 2px;
          text-transform: uppercase;
          font-size: 0.62rem;
          font-weight: 600;
        }
        .dot {
          width: 3px;
          height: 3px;
          border-radius: 50%;
          background: rgba(184, 155, 114, 0.7);
        }
        @media (max-width: 640px) {
          .hide-sm {
            display: none;
          }
          .today {
            font-size: 0.68rem;
            margin: -1.2rem 0 1.2rem;
            row-gap: 0.25rem;
          }
          .k {
            flex-basis: 100%;
            text-align: center;
          }
        }
      `}</style>
    </div>
  );
};
