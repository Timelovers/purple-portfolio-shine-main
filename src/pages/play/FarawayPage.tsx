import { FormEvent, useEffect, useMemo, useState } from "react";
import PlayBack from "@/components/play/PlayBack";
import { haversineKm, loadJson, saveJson } from "@/lib/playUtils";
import "@/styles/play.css";

type City = { id: string; name: string; lat: number; lng: number; x: number; y: number };
type Flight = {
  id: string;
  from: string;
  to: string;
  message: string;
  startedAt: number;
  durationMs: number;
};

const CITIES: City[] = [
  { id: "seattle", name: "西雅图", lat: 47.6, lng: -122.3, x: 29, y: 38 },
  { id: "sf", name: "旧金山", lat: 37.8, lng: -122.4, x: 26, y: 46 },
  { id: "sanjose", name: "圣何塞", lat: 37.3, lng: -121.9, x: 27, y: 48 },
  { id: "la", name: "洛杉矶", lat: 34.1, lng: -118.2, x: 27, y: 51 },
  { id: "sd", name: "圣迭戈", lat: 32.7, lng: -117.2, x: 28, y: 53 },
  { id: "denver", name: "丹佛", lat: 39.7, lng: -105.0, x: 37, y: 48 },
  { id: "dallas", name: "达拉斯", lat: 32.8, lng: -96.8, x: 41, y: 55 },
  { id: "houston", name: "休斯顿", lat: 29.8, lng: -95.4, x: 42, y: 58 },
  { id: "chicago", name: "芝加哥", lat: 41.9, lng: -87.6, x: 46, y: 45 },
  { id: "detroit", name: "底特律", lat: 42.3, lng: -83.0, x: 49, y: 45 },
  { id: "columbus", name: "哥伦布", lat: 40.0, lng: -83.0, x: 49, y: 48 },
  { id: "atlanta", name: "亚特兰大", lat: 33.7, lng: -84.4, x: 49, y: 53 },
  { id: "miami", name: "迈阿密", lat: 25.8, lng: -80.2, x: 52, y: 61 },
  { id: "boston", name: "波士顿", lat: 42.4, lng: -71.1, x: 55, y: 43 },
  { id: "ny", name: "纽约", lat: 40.7, lng: -74.0, x: 54, y: 45 },
  { id: "philly", name: "费城", lat: 40.0, lng: -75.2, x: 53, y: 47 },
  { id: "dc", name: "华盛顿", lat: 38.9, lng: -77.0, x: 52, y: 48 },
  { id: "mexico", name: "墨西哥城", lat: 19.4, lng: -99.1, x: 38, y: 69 },
  { id: "paris", name: "巴黎", lat: 48.9, lng: 2.3, x: 71, y: 52 },
];

const STORE = "play-faraway-flights";

function cityById(id: string) {
  return CITIES.find((c) => c.id === id) ?? CITIES[0];
}

function flightSeconds(from: City, to: City) {
  return Math.max(12, Math.min(48, Math.round(haversineKm(from, to) / 220)));
}

function remain(ms: number) {
  const s = Math.max(0, Math.ceil(ms / 1000));
  if (s < 60) return `${s} 秒`;
  return `${Math.floor(s / 60)} 分 ${s % 60} 秒`;
}

const FarawayPage = () => {
  const [from, setFrom] = useState("ny");
  const [to, setTo] = useState("paris");
  const [message, setMessage] = useState("");
  const [open, setOpen] = useState(false);
  const [folding, setFolding] = useState(false);
  const [flights, setFlights] = useState<Flight[]>(() => loadJson(STORE, []));
  const [now, setNow] = useState(Date.now());

  useEffect(() => {
    document.title = "远方来信";
    const t = window.setInterval(() => setNow(Date.now()), 200);
    return () => window.clearInterval(t);
  }, []);

  useEffect(() => {
    saveJson(STORE, flights);
  }, [flights]);

  const flying = flights.filter((f) => now < f.startedAt + f.durationMs);

  const send = (e: FormEvent) => {
    e.preventDefault();
    if (!message.trim() || from === to) return;
    setFolding(true);
    window.setTimeout(() => {
      const a = cityById(from);
      const b = cityById(to);
      setFlights((prev) => [
        {
          id: `${Date.now()}`,
          from,
          to,
          message: message.trim(),
          startedAt: Date.now(),
          durationMs: flightSeconds(a, b) * 1000,
        },
        ...prev,
      ]);
      setMessage("");
      setOpen(false);
      setFolding(false);
    }, 1100);
  };

  const planes = useMemo(() => {
    return flying.map((flight) => {
      const a = cityById(flight.from);
      const b = cityById(flight.to);
      const t = Math.min(1, (now - flight.startedAt) / flight.durationMs);
      const mx = (a.x + b.x) / 2;
      const my = Math.min(a.y, b.y) - 10;
      const x = (1 - t) * (1 - t) * a.x + 2 * (1 - t) * t * mx + t * t * b.x;
      const y = (1 - t) * (1 - t) * a.y + 2 * (1 - t) * t * my + t * t * b.y;
      const angle = (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI;
      return { ...flight, x, y, angle };
    });
  }, [flying, now]);

  return (
    <div className="play-page faraway">
      <div className="play-top">
        <PlayBack />
      </div>
      <header className="faraway-hud">
        <div>
          <h1>给想念的朋友写信</h1>
          <p>信会折成纸飞机，按缩短后的飞行时间飞到对方的城市。</p>
        </div>
        <button type="button" onClick={() => setOpen(true)}>
          写信
        </button>
      </header>

      <div className="faraway-desk">
        <div className="faraway-sheet">
          <svg viewBox="0 0 100 78" role="img" aria-label="折痕纸上的水彩地图">
            <rect width="100" height="78" fill="#f4ead6" />
            <path d="M0 0h48v78H0z" fill="#efe2c8" />
            <path d="M52 0h48v78H52z" fill="#f7efe0" />
            <path d="M48 0h4v78h-4z" fill="#e4d3b4" />
            <path d="M8 28c8-10 18-12 26-6 5 4 4 12-2 16-7 5-8 12-4 18-8 4-16-2-20-10-3-6-4-12 0-18z" fill="#7eb7c9" opacity=".9" />
            <path d="M18 22c10-8 22-6 28 4 4 7 1 14-6 16-8 3-10 10-6 16-8 4-18-2-22-12-3-8-2-16 6-24z" fill="#d7b56a" />
            <path d="M22 40c8-2 14 4 14 12 0 8-8 14-16 12-6-2-8-10-4-16 2-4 4-6 6-8z" fill="#c9844a" />
            <path d="M58 24c10-6 22-2 26 8 3 8-2 14-8 16-8 2-10 8-6 14-8 2-16-6-16-16 0-8 0-16 4-22z" fill="#8fbf78" />
            <path d="M62 48c8 0 14 6 12 12-2 6-10 8-16 4-4-3-4-10 0-14 1-1 2-2 4-2z" fill="#d2a15a" />
            {CITIES.map((city) => (
              <g key={city.id}>
                <circle cx={city.x} cy={city.y} r="0.7" fill="#fffaf0" stroke="#5a4636" strokeWidth="0.2" />
                <text x={city.x + 1.2} y={city.y - 0.8} fontSize="1.8" fill="#3d4d78">
                  {city.name}
                </text>
              </g>
            ))}
            {planes.map((plane) => (
              <g key={plane.id} transform={`translate(${plane.x} ${plane.y}) rotate(${plane.angle})`}>
                <path d="M-2.2 0 L2.4 -1 L1.3 0 L2.4 1 Z" fill="#fffdf8" stroke="#6a4a32" strokeWidth="0.12" />
              </g>
            ))}
          </svg>
        </div>
      </div>

      <aside className="faraway-board">
        <div>
          <small>已寄出</small>
          <strong>{String(flights.length).padStart(3, "0")}</strong>
        </div>
        <div>
          <small>正在飞</small>
          <strong>{String(flying.length).padStart(2, "0")}</strong>
        </div>
        <ul>
          {flying.length === 0 && <li>现在没有在飞的纸飞机</li>}
          {flying.slice(0, 4).map((f) => (
            <li key={f.id}>
              {cityById(f.from).name} → {cityById(f.to).name} · {remain(f.startedAt + f.durationMs - now)}
            </li>
          ))}
        </ul>
      </aside>

      {open && (
        <div className="faraway-modal">
          <form className={folding ? "folding" : ""} onSubmit={send}>
            <h2>写一封短信</h2>
            <label>
              从
              <select value={from} onChange={(e) => setFrom(e.target.value)}>
                {CITIES.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </label>
            <label>
              到
              <select value={to} onChange={(e) => setTo(e.target.value)}>
                {CITIES.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </label>
            <label>
              想说的话
              <textarea value={message} onChange={(e) => setMessage(e.target.value)} maxLength={180} rows={4} required />
            </label>
            <p>
              预计飞行 {flightSeconds(cityById(from), cityById(to))} 秒
              {from === to ? " · 请选两个不同的城市" : ""}
            </p>
            <div>
              <button type="button" onClick={() => setOpen(false)}>
                取消
              </button>
              <button type="submit" disabled={folding || from === to}>
                {folding ? "正在折成纸飞机…" : "折好送出"}
              </button>
            </div>
          </form>
        </div>
      )}

      <style>{`
        .faraway{background:#f1e6d4;color:#2c3d6b;font-family:Georgia,"Songti SC",serif;min-height:100vh}
        .faraway-hud{display:flex;justify-content:space-between;gap:16px;padding:64px 28px 8px;align-items:flex-start}
        .faraway-hud h1{margin:0 0 6px;font-size:clamp(28px,4.6vw,46px);font-weight:500}
        .faraway-hud p{margin:0;color:#4d5d86}
        .faraway-hud button,.faraway-modal button[type=submit]{background:#24356a;color:#fff;border:0;border-radius:6px;padding:12px 22px;font-size:16px}
        .faraway-desk{padding:8px 18px 140px}
        .faraway-sheet{max-width:1100px;margin:0 auto;filter:drop-shadow(0 18px 24px rgba(70,50,20,.16))}
        .faraway-sheet svg{width:100%;height:auto;display:block}
        .faraway-board{position:fixed;left:16px;bottom:16px;width:min(340px,calc(100% - 32px));background:#24356a;color:#f4efe4;border-radius:10px;padding:12px 14px;display:grid;grid-template-columns:1fr 1fr;gap:8px;z-index:12}
        .faraway-board small{display:block;opacity:.8;font-size:12px}
        .faraway-board strong{font-size:28px;letter-spacing:2px}
        .faraway-board ul{grid-column:1/-1;margin:0;padding:8px 0 0;list-style:none;border-top:1px solid rgba(255,255,255,.16);font-size:13px}
        .faraway-board li{padding:3px 0}
        .faraway-modal{position:fixed;inset:0;background:rgba(40,28,18,.32);display:grid;place-items:center;padding:16px;z-index:30}
        .faraway-modal form{width:min(420px,100%);background:#fffaf0;border-radius:14px;padding:18px;display:flex;flex-direction:column;gap:10px}
        .faraway-modal form.folding{animation:fold 1.1s ease forwards}
        .faraway-modal label{display:flex;flex-direction:column;gap:4px}
        .faraway-modal select,.faraway-modal textarea{border:1px solid #d8c4a4;border-radius:8px;padding:8px;font:inherit}
        .faraway-modal form>div{display:flex;justify-content:flex-end;gap:8px}
        .faraway-modal button{border:0;border-radius:8px;padding:10px 14px}
        @keyframes fold{to{transform:scale(.18) rotate(16deg);opacity:0}}
        @media(max-width:700px){.faraway-hud{flex-direction:column;padding-top:58px}.faraway-desk{padding-bottom:200px}}
      `}</style>
    </div>
  );
};

export default FarawayPage;
