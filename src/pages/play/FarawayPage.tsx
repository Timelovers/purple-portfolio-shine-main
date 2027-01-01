import { FormEvent, useEffect, useMemo, useState } from "react";
import PlayBack from "@/components/play/PlayBack";
import { haversineKm, loadJson, saveJson } from "@/lib/playUtils";
import "@/styles/play.css";

type City = { id: string; name: string; lat: number; lng: number; x: number; y: number; side?: "left" | "right"; tilt: number };
type Flight = {
  id: string;
  from: string;
  to: string;
  message: string;
  startedAt: number;
  durationMs: number;
};

const CITIES: City[] = [
  { id: "seattle", name: "西雅图", lat: 47.6, lng: -122.3, x: 19.6, y: 29.4, side: "left", tilt: -3 },
  { id: "sf", name: "旧金山", lat: 37.8, lng: -122.4, x: 16.4, y: 39.6, side: "left", tilt: 2 },
  { id: "la", name: "洛杉矶", lat: 34.1, lng: -118.2, x: 18.2, y: 46.8, side: "left", tilt: -2 },
  { id: "denver", name: "丹佛", lat: 39.7, lng: -105.0, x: 26.8, y: 40.8, side: "left", tilt: 3 },
  { id: "chicago", name: "芝加哥", lat: 41.9, lng: -87.6, x: 31.6, y: 35.6, side: "right", tilt: -2 },
  { id: "dallas", name: "达拉斯", lat: 32.8, lng: -96.8, x: 29.4, y: 48.6, side: "left", tilt: 2 },
  { id: "boston", name: "波士顿", lat: 42.4, lng: -71.1, x: 39.8, y: 31.8, side: "right", tilt: 3 },
  { id: "ny", name: "纽约", lat: 40.7, lng: -74.0, x: 38.6, y: 36.4, side: "right", tilt: -3 },
  { id: "miami", name: "迈阿密", lat: 25.8, lng: -80.2, x: 37.4, y: 53.6, side: "right", tilt: 2 },
  { id: "mexico", name: "墨西哥城", lat: 19.4, lng: -99.1, x: 27.2, y: 58.4, side: "left", tilt: -2 },
  { id: "london", name: "伦敦", lat: 51.5, lng: -0.1, x: 61.4, y: 29.6, side: "left", tilt: 2 },
  { id: "paris", name: "巴黎", lat: 48.9, lng: 2.3, x: 65.8, y: 35.8, side: "right", tilt: -2 },
];

const STORE = "play-faraway-flights";
const STAMPS = ["纸飞机", "远方", "2027"];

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

function PaperPlane() {
  return (
    <svg viewBox="0 0 64 36" aria-hidden="true">
      <path d="M2 18 L60 4 L38 18 L60 32 Z" fill="#fffdf8" stroke="#6a4a32" strokeWidth="1.4" />
      <path d="M38 18 L60 4 L46 20 Z" fill="#f3e6cf" stroke="#6a4a32" strokeWidth="1.2" />
      <path d="M38 18 L28 30 L34 18 Z" fill="#e7d3b0" />
    </svg>
  );
}

function Flap({ value }: { value: string }) {
  return (
    <strong className="flap">
      {value.split("").map((digit, i) => (
        <b key={`${digit}-${i}`}>{digit}</b>
      ))}
    </strong>
  );
}

const FarawayPage = () => {
  const [from, setFrom] = useState("ny");
  const [to, setTo] = useState("paris");
  const [message, setMessage] = useState("");
  const [stamp, setStamp] = useState(STAMPS[0]);
  const [cookie, setCookie] = useState(true);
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
      const my = Math.min(a.y, b.y) - 12;
      const x = (1 - t) * (1 - t) * a.x + 2 * (1 - t) * t * mx + t * t * b.x;
      const y = (1 - t) * (1 - t) * a.y + 2 * (1 - t) * t * my + t * t * b.y;
      const angle = (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI;
      return { ...flight, x, y, angle, a, b };
    });
  }, [flying, now]);

  return (
    <div className="play-page faraway">
      <div className="paper-grain" aria-hidden="true" />
      <div className="play-top">
        <PlayBack tone="ink" />
      </div>
      <header className="faraway-hud">
        <div>
          <h1>给想念的朋友写信</h1>
          <p>信会折成纸飞机，按缩短后的飞行时间飞到对方的城市。</p>
        </div>
        <button type="button" className="letter-btn" onClick={() => setOpen(true)}>
          写信
        </button>
      </header>

      <div className="faraway-desk">
        <div className="faraway-sheet">
          <img src="/play-assets/faraway-map.jpg" alt="水彩折叠世界地图" />
          <svg className="faraway-routes" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
            {planes.map((plane) => (
              <path
                key={plane.id}
                d={`M ${plane.a.x} ${plane.a.y} Q ${(plane.a.x + plane.b.x) / 2} ${Math.min(plane.a.y, plane.b.y) - 12} ${plane.b.x} ${plane.b.y}`}
                fill="none"
                stroke="#c4453c"
                strokeWidth="0.35"
                strokeDasharray="1.2 1"
              />
            ))}
            {flying.length === 0 && (
              <path d="M 38.6 36.4 Q 52 18 65.8 35.8" fill="none" stroke="#c4453c" strokeWidth="0.28" strokeDasharray="1.1 1" opacity="0.7" />
            )}
          </svg>
          {CITIES.map((city) => (
            <button
              key={city.id}
              type="button"
              className={`faraway-city ${city.side === "left" ? "left" : ""}`}
              style={{ left: `${city.x}%`, top: `${city.y}%` }}
              onClick={() => {
                setTo(city.id);
                setOpen(true);
              }}
            >
              <i />
              <span style={{ transform: `rotate(${city.tilt}deg)` }}>{city.name}</span>
            </button>
          ))}
          {planes.map((plane) => (
            <span
              key={plane.id}
              className="faraway-plane"
              style={{ left: `${plane.x}%`, top: `${plane.y}%`, transform: `translate(-50%,-50%) rotate(${plane.angle}deg)` }}
            >
              <PaperPlane />
            </span>
          ))}
          {flying.length === 0 && (
            <span className="faraway-plane idle">
              <PaperPlane />
            </span>
          )}
        </div>
      </div>

      <aside className="faraway-board">
        <div>
          <small>已寄出</small>
          <Flap value={String(flights.length).padStart(3, "0")} />
        </div>
        <div>
          <small>正在飞</small>
          <Flap value={String(flying.length).padStart(2, "0")} />
        </div>
        <ul>
          {flying.length === 0 && <li>航线空着，写一封信就会起飞</li>}
          {flying.slice(0, 4).map((f) => (
            <li key={f.id}>
              {cityById(f.from).name} → {cityById(f.to).name} · {remain(f.startedAt + f.durationMs - now)}
            </li>
          ))}
        </ul>
      </aside>

      {open && (
        <div className="faraway-modal">
          <form className={`airmail ${folding ? "folding" : ""}`} onSubmit={send}>
            <div className="airmail-sheet">
              <div className="airmail-head">
                <h2>航空信</h2>
                <button type="button" className={`stamp ${cookie ? "on" : ""}`} onClick={() => setCookie((v) => !v)} aria-pressed={cookie}>
                  {stamp}
                </button>
              </div>
              <div className="stamp-row">
                {STAMPS.map((item) => (
                  <button key={item} type="button" className={stamp === item ? "on" : ""} onClick={() => setStamp(item)}>
                    {item}
                  </button>
                ))}
              </div>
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
              {cookie && <p className="cookie">附上一小块饼干贴纸</p>}
              <p>
                预计飞行 {flightSeconds(cityById(from), cityById(to))} 秒
                {from === to ? " · 请选两个不同的城市" : ""}
              </p>
              <div className="airmail-actions">
                <button type="button" onClick={() => setOpen(false)}>
                  取消
                </button>
                <button type="submit" disabled={folding || from === to}>
                  {folding ? "正在折成纸飞机…" : "折好送出"}
                </button>
              </div>
            </div>
          </form>
        </div>
      )}

      <style>{`
        .faraway{background:#F4ECD8;color:#1D2C56;font-family:"Noto Serif SC","Songti SC",serif;min-height:100vh}
        .faraway-hud{display:flex;justify-content:space-between;gap:16px;padding:64px 28px 8px;align-items:flex-start}
        .faraway-hud h1{margin:0 0 6px;font-size:clamp(28px,4.6vw,46px);font-weight:600;letter-spacing:.12em;color:#1D2C56}
        .faraway-hud p{margin:0;color:#4d5d86;letter-spacing:.04em}
        .letter-btn{position:relative;background:#1D2C56;color:#fbf7ee;border:0;padding:14px 28px 12px 20px;font:600 16px "Noto Serif SC",serif;letter-spacing:.18em;clip-path:polygon(0 0,calc(100% - 18px) 0,100% 18px,100% 100%,0 100%);box-shadow:0 8px 16px rgba(29,44,86,.22)}
        .letter-btn:after{content:"";position:absolute;top:0;right:0;border-style:solid;border-width:0 18px 18px 0;border-color:#f4ecd8 #f4ecd8 #8ea0c4 #8ea0c4}
        .faraway-desk{padding:8px 18px 150px}
        .faraway-sheet{position:relative;max-width:1120px;margin:0 auto}
        .faraway-sheet img{width:100%;height:auto;display:block}
        .faraway-routes{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
        .faraway-city{position:absolute;transform:translate(-6px,-50%);display:flex;align-items:center;gap:5px;background:transparent;border:0;padding:0;color:#1D2C56;z-index:2}
        .faraway-city.left{flex-direction:row-reverse;transform:translate(calc(-100% + 6px),-50%)}
        .faraway-city i{width:8px;height:8px;border-radius:50%;background:#FBF7EE;border:1.5px solid #1D2C56;box-shadow:0 0 0 2px rgba(251,247,238,.7);flex:none}
        .faraway-city span{background:#FBF7EE;border:1px solid #1D2C56;border-radius:2px;padding:2px 7px;font:12px "Noto Serif SC",serif;box-shadow:1px 2px 0 rgba(29,44,86,.16);white-space:nowrap}
        .faraway-plane{position:absolute;width:56px;height:32px;filter:drop-shadow(0 8px 6px rgba(40,24,12,.28));pointer-events:none;z-index:3}
        .faraway-plane svg{width:100%;height:100%;display:block}
        .faraway-plane.idle{left:52%;top:24%;animation:glide 7s ease-in-out infinite}
        .faraway-board{position:fixed;left:16px;bottom:16px;width:min(340px,calc(100% - 32px));background:#1c2b58;color:#f4efe4;border-radius:4px;padding:12px 14px;display:grid;grid-template-columns:1fr 1fr;gap:8px;z-index:12;box-shadow:0 12px 24px rgba(20,24,48,.28);font-family:"Noto Serif SC",serif}
        .faraway-board small{display:block;opacity:.8;font-size:12px;letter-spacing:.14em}
        .faraway-board .flap{display:inline-flex;gap:4px;margin-top:6px}
        .faraway-board .flap b{position:relative;display:grid;place-items:center;width:28px;height:38px;font:600 22px "JetBrains Mono",monospace;background:linear-gradient(#2a3d72 0 48%,#17264c 52% 100%);box-shadow:inset 0 1px 0 rgba(255,255,255,.16)}
        .faraway-board .flap b:after{content:"";position:absolute;left:0;right:0;top:50%;height:1px;background:rgba(0,0,0,.55);box-shadow:0 1px 0 rgba(255,255,255,.14)}
        .faraway-board ul{grid-column:1/-1;margin:0;padding:8px 0 0;list-style:none;border-top:1px solid rgba(255,255,255,.16);font-size:13px}
        .faraway-board li{padding:3px 0}
        .faraway-modal{position:fixed;inset:0;background:rgba(40,28,18,.32);display:grid;place-items:center;padding:16px;z-index:30}
        .airmail{width:min(460px,100%);padding:10px;background:repeating-linear-gradient(135deg,#c4453c 0 10px,#fbf7ee 10px 20px,#2c5aa0 20px 30px,#fbf7ee 30px 40px);box-shadow:0 18px 36px rgba(29,44,86,.24)}
        .airmail.folding{animation:fold 1.1s ease forwards}
        .airmail-sheet{background:repeating-linear-gradient(#fbf7ee 0 27px,#d7e6f4 27px 28px);padding:16px 16px 14px;display:flex;flex-direction:column;gap:10px}
        .airmail-head{display:flex;justify-content:space-between;align-items:flex-start}
        .airmail h2{margin:0;font-weight:600;letter-spacing:.16em}
        .stamp{width:64px;height:74px;border:2px dashed #1D2C56;background:#fffdf8;color:#1D2C56;font:12px "Noto Serif SC",serif;transform:rotate(6deg)}
        .stamp.on{background:#f7efe0}
        .stamp-row{display:flex;gap:6px}
        .stamp-row button,.airmail-actions button{border:1px solid #1D2C56;background:#fbf7ee;color:#1D2C56;padding:6px 10px;font:13px "Noto Serif SC",serif}
        .stamp-row button.on,.airmail-actions button[type=submit]{background:#1D2C56;color:#fbf7ee}
        .airmail label{display:flex;flex-direction:column;gap:4px;font-size:13px;letter-spacing:.08em}
        .airmail select,.airmail textarea{border:0;border-bottom:1px solid #1D2C56;background:transparent;padding:6px 0;font:15px "Noto Serif SC",serif;color:#1D2C56}
        .cookie{margin:0;color:#8a4b28;font-size:13px}
        .airmail-actions{display:flex;justify-content:flex-end;gap:8px}
        @keyframes fold{to{transform:scale(.18) rotate(16deg);opacity:0}}
        @keyframes glide{0%{transform:translate(-50%,-50%) rotate(-12deg)}50%{transform:translate(40%,-80%) rotate(8deg)}100%{transform:translate(-50%,-50%) rotate(-12deg)}}
        @media(max-width:700px){.faraway-hud{flex-direction:column;padding-top:58px}.faraway-desk{padding-bottom:210px}.faraway-city span{font-size:10px;padding:1px 6px}}
      `}</style>
    </div>
  );
};

export default FarawayPage;
