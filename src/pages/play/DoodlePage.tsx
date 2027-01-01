import { PointerEvent, useEffect, useRef, useState } from "react";
import PlayBack from "@/components/play/PlayBack";
import { canvasPoint, loadJson, saveJson } from "@/lib/playUtils";
import "@/styles/play.css";

type Season = "winter" | "spring" | "summer" | "autumn";
type Note = { id: string; data: string; text: string };

const STORE = "play-doodle-notes";
const SEASONS: Season[] = ["winter", "spring", "summer", "autumn"];
const SEASON_LABEL: Record<Season, string> = { winter: "冬夜", spring: "春日", summer: "夏晚", autumn: "秋暮" };
const FLAGS = ["H", "A", "P", "P", "Y", "N", "E", "W", "Y", "E", "A", "R"];
const FLAGS_ZH = ["新", "年", "快", "乐"];
const FLAG_COLORS = ["#f2c14e", "#e36b6b", "#7eb7d6", "#f0b4c8", "#8dcc74"];
const BLESSINGS = ["新年快乐，慢慢来。", "愿你今晚被好好接住。", "把好运画给你。", "星星也在替你加油。", "花会开的，别着急。"];

function paintDoodle(canvas: HTMLCanvasElement, n: number) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  ctx.fillStyle = "#fff8ea";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.strokeStyle = "#24193A";
  ctx.lineWidth = 3;
  const kind = n % 5;
  if (kind === 0) {
    ctx.fillStyle = "#f0a15a";
    ctx.beginPath();
    ctx.ellipse(160, 128, 52, 40, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(118, 108);
    ctx.lineTo(108, 72);
    ctx.lineTo(138, 96);
    ctx.moveTo(202, 108);
    ctx.lineTo(214, 72);
    ctx.lineTo(184, 96);
    ctx.stroke();
    ctx.fillStyle = "#24193A";
    ctx.beginPath();
    ctx.arc(142, 124, 3, 0, Math.PI * 2);
    ctx.arc(178, 124, 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(150, 140);
    ctx.quadraticCurveTo(160, 150, 170, 140);
    ctx.stroke();
  } else if (kind === 1) {
    ctx.fillStyle = "#f4efe4";
    ctx.beginPath();
    ctx.ellipse(160, 150, 70, 28, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = "#c46b4a";
    ctx.beginPath();
    ctx.moveTo(110, 148);
    ctx.quadraticCurveTo(160, 118, 210, 148);
    ctx.stroke();
    ctx.strokeStyle = "#24193A";
    ctx.beginPath();
    ctx.moveTo(196, 92);
    ctx.lineTo(214, 168);
    ctx.moveTo(208, 90);
    ctx.lineTo(226, 166);
    ctx.stroke();
  } else if (kind === 2) {
    const colors = ["#f2c14e", "#e36b6b", "#7eb7d6", "#f0b4c8"];
    for (let i = 0; i < 16; i += 1) {
      const a = (i / 16) * Math.PI * 2;
      ctx.strokeStyle = colors[i % colors.length];
      ctx.beginPath();
      ctx.moveTo(160, 120);
      ctx.lineTo(160 + Math.cos(a) * 58, 120 + Math.sin(a) * 58);
      ctx.stroke();
    }
  } else if (kind === 3) {
    ctx.fillStyle = "#f2c14e";
    for (let i = 0; i < 5; i += 1) {
      const x = 70 + i * 46;
      const y = 90 + (i % 2) * 28;
      ctx.beginPath();
      for (let p = 0; p < 5; p += 1) {
        const a = -Math.PI / 2 + (p * 2 * Math.PI) / 5;
        const b = a + Math.PI / 5;
        ctx.lineTo(x + Math.cos(a) * 16, y + Math.sin(a) * 16);
        ctx.lineTo(x + Math.cos(b) * 7, y + Math.sin(b) * 7);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
  } else {
    ctx.fillStyle = "#e36b8a";
    for (let i = 0; i < 6; i += 1) {
      const a = (i / 6) * Math.PI * 2;
      ctx.beginPath();
      ctx.ellipse(160 + Math.cos(a) * 22, 118 + Math.sin(a) * 22, 16, 10, a, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    ctx.fillStyle = "#f2c14e";
    ctx.beginPath();
    ctx.arc(160, 118, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }
  ctx.fillStyle = "#24193A";
  ctx.font = '22px "Ma Shan Zheng", "ZCOOL KuaiLe", cursive';
  ctx.textAlign = "center";
  ctx.fillText(BLESSINGS[kind], 160, 236);
}

function paintScratch(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  ctx.globalCompositeOperation = "source-over";
  const g = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
  g.addColorStop(0, "#d9cce8");
  g.addColorStop(1, "#c9bddc");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.strokeStyle = "rgba(120,96,150,.22)";
  ctx.lineWidth = 8;
  for (let i = -canvas.height; i < canvas.width; i += 16) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i + canvas.height, canvas.height);
    ctx.stroke();
  }
  ctx.fillStyle = "#4d3a68";
  ctx.font = '26px "ZCOOL KuaiLe", cursive';
  ctx.textAlign = "center";
  ctx.fillText("刮开看看", canvas.width / 2, 118);
  ctx.fillText("陌生人留给你的画", canvas.width / 2, 154);
  ctx.font = '16px "Ma Shan Zheng", cursive';
  ctx.fillText("轻轻刮开", canvas.width / 2, 210);
}

function Bunting({ words }: { words: string[] }) {
  const width = Math.max(280, words.length * 28);
  return (
    <svg className="bunting-svg" viewBox={`0 0 ${width} 78`} aria-hidden="true">
      <path d={`M 8 16 Q ${width / 2} 42 ${width - 8} 16`} fill="none" stroke="#f4e2b8" strokeWidth="2" />
      {words.map((ch, i) => {
        const x = 18 + i * ((width - 36) / Math.max(1, words.length - 1));
        const y = 16 + Math.sin((i / Math.max(1, words.length - 1)) * Math.PI) * 16;
        const tilt = (i % 2 === 0 ? -1 : 1) * 6;
        return (
          <g key={`${ch}-${i}`} transform={`translate(${x} ${y}) rotate(${tilt})`}>
            <polygon points="-11,0 11,0 0,28" fill={FLAG_COLORS[i % FLAG_COLORS.length]} stroke="#24193A" strokeWidth="1.2" />
            <text x="0" y="14" textAnchor="middle" fontSize="11" fill={i % 2 ? "#fff8ea" : "#24193A"} fontFamily="ZCOOL KuaiLe, cursive">
              {ch}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

const DoodlePage = () => {
  const scratchRef = useRef<HTMLCanvasElement>(null);
  const underRef = useRef<HTMLCanvasElement>(null);
  const drawRef = useRef<HTMLCanvasElement>(null);
  const drawing = useRef(false);
  const [season, setSeason] = useState<Season>("winter");
  const [mode, setMode] = useState<"scratch" | "draw">("scratch");
  const [notes, setNotes] = useState<Note[]>(() => loadJson(STORE, []));
  const [index, setIndex] = useState(0);
  const [text, setText] = useState("");
  const [color, setColor] = useState("#3b2a22");

  const current = notes[index];

  useEffect(() => {
    document.title = "亲爱的涂鸦";
  }, []);

  useEffect(() => {
    saveJson(STORE, notes);
  }, [notes]);

  useEffect(() => {
    const under = underRef.current;
    if (!under) return;
    if (current?.data) {
      const img = new Image();
      img.onload = () => {
        const ctx = under.getContext("2d");
        ctx?.drawImage(img, 0, 0, under.width, under.height);
      };
      img.src = current.data;
    } else {
      paintDoodle(under, index + 1);
    }
    const scratch = scratchRef.current;
    if (scratch) paintScratch(scratch);
  }, [current, index, mode]);

  useEffect(() => {
    const canvas = drawRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx || mode !== "draw") return;
    ctx.fillStyle = "#fff8ea";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }, [mode]);

  const scratch = (x: number, y: number) => {
    const canvas = scratchRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const p = canvasPoint(canvas, x, y);
    ctx.globalCompositeOperation = "destination-out";
    ctx.beginPath();
    ctx.arc(p.x, p.y, 26, 0, Math.PI * 2);
    ctx.fill();
  };

  const reveal = () => {
    const canvas = scratchRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
  };

  const paint = (e: PointerEvent<HTMLCanvasElement>, start: boolean) => {
    const canvas = drawRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const p = canvasPoint(canvas, e.clientX, e.clientY);
    ctx.strokeStyle = color;
    ctx.lineWidth = 5;
    ctx.lineCap = "round";
    if (start) {
      ctx.beginPath();
      ctx.moveTo(p.x, p.y);
    } else {
      ctx.lineTo(p.x, p.y);
      ctx.stroke();
    }
  };

  const post = () => {
    const canvas = drawRef.current;
    if (!canvas) return;
    setNotes((prev) => [{ id: `${Date.now()}`, data: canvas.toDataURL(), text: text.trim() }, ...prev]);
    setText("");
    setIndex(0);
    setMode("scratch");
  };

  return (
    <div className={`play-page doodle season-${season}`}>
      <img className="doodle-bg" src="/play-assets/deardoodle-street.jpg" alt="" />
      <div className="paper-grain" aria-hidden="true" />
      <div className="doodle-particles" aria-hidden="true">
        {Array.from({ length: 18 }).map((_, i) => (
          <i key={i} style={{ left: `${(i * 17) % 100}%`, animationDelay: `${i * 0.35}s` }} />
        ))}
      </div>
      <div className="play-top">
        <PlayBack tone="doodle" />
      </div>
      <header className="doodle-nav">
        <b>dear doodle *</b>
        <button type="button" onClick={() => setSeason(SEASONS[(SEASONS.indexOf(season) + 1) % 4])}>
          点一下换季节 · {SEASON_LABEL[season]}
        </button>
      </header>
      <div className="bunting">
        <Bunting words={FLAGS} />
        <Bunting words={FLAGS_ZH} />
      </div>
      <div className="street">
        <div className="card">
          <span className="tape left" />
          <span className="tape right" />
          <svg className="clip" viewBox="0 0 36 28" aria-hidden="true">
            <path d="M8 24 V10 a10 10 0 0 1 20 0 v14" fill="none" stroke="#c5c0b4" strokeWidth="3" />
            <path d="M12 24 V12 a6 6 0 0 1 12 0 v12" fill="none" stroke="#8d887c" strokeWidth="2" />
            <rect x="6" y="20" width="24" height="6" rx="1" fill="#d9d3c6" stroke="#24193A" />
          </svg>
          {mode === "scratch" ? (
            <>
              <div className="stack">
                <canvas ref={underRef} width={320} height={280} />
                <canvas
                  ref={scratchRef}
                  width={320}
                  height={280}
                  onPointerDown={(e) => {
                    e.currentTarget.setPointerCapture(e.pointerId);
                    scratch(e.clientX, e.clientY);
                  }}
                  onPointerMove={(e) => {
                    if (e.buttons || e.pointerType !== "mouse") scratch(e.clientX, e.clientY);
                  }}
                />
              </div>
              <p className="hint">用鼠标或手指刮开 · 或者直接揭开</p>
              <button type="button" onClick={reveal}>
                直接揭开
              </button>
              {current?.text && <p className="note">{current.text}</p>}
            </>
          ) : (
            <>
              <p className="wave">给陌生人留一张画</p>
              <canvas
                ref={drawRef}
                width={320}
                height={280}
                onPointerDown={(e) => {
                  drawing.current = true;
                  e.currentTarget.setPointerCapture(e.pointerId);
                  paint(e, true);
                }}
                onPointerMove={(e) => {
                  if (drawing.current) paint(e, false);
                }}
                onPointerUp={() => {
                  drawing.current = false;
                }}
              />
              <div className="colors">
                {["#3b2a22", "#e36b6b", "#3d7ea6", "#3f8f5a", "#d4a017"].map((c) => (
                  <button key={c} type="button" style={{ background: c }} onClick={() => setColor(c)} aria-label={c} />
                ))}
              </div>
              <input value={text} maxLength={140} onChange={(e) => setText(e.target.value)} placeholder="写一句给陌生人的话" />
              <button type="button" onClick={post}>
                投进邮筒
              </button>
            </>
          )}
        </div>
      </div>
      <div className="dock">
        <button type="button" className={mode === "scratch" ? "on" : ""} onClick={() => setMode("scratch")}>
          刮一刮
        </button>
        <button type="button" className={mode === "draw" ? "on" : ""} onClick={() => setMode("draw")}>
          画一张
        </button>
        {mode === "scratch" && (
          <button type="button" onClick={() => setIndex((n) => n + 1)}>
            下一张
          </button>
        )}
      </div>
      <style>{`
        .doodle,.doodle button,.doodle input{font-family:"ZCOOL KuaiLe","Ma Shan Zheng",cursive}
        .doodle{min-height:100vh;color:#f7efe4;position:relative;overflow:hidden;background:#2a1848}
        .doodle-bg{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:center bottom;transition:filter .6s ease}
        .season-spring .doodle-bg{filter:hue-rotate(55deg) saturate(.85) brightness(1.18)}
        .season-summer .doodle-bg{filter:hue-rotate(150deg) saturate(1.05) brightness(1.05)}
        .season-autumn .doodle-bg{filter:hue-rotate(18deg) saturate(1.1) sepia(.18)}
        .doodle-particles{position:absolute;inset:0;pointer-events:none;z-index:1}
        .doodle-particles i{position:absolute;top:-12px;width:8px;height:8px;border-radius:2px;background:#f2c14e;opacity:.8;animation:fall 7s linear infinite}
        .season-spring .doodle-particles i{background:#f0b4c8;border-radius:50%}
        .season-summer .doodle-particles i{background:#ffe7a0}
        .season-autumn .doodle-particles i{background:#e08a4a}
        .doodle-nav{position:relative;z-index:4;display:flex;justify-content:space-between;padding:58px 16px 0;align-items:center}
        .doodle-nav b{font-family:"Ma Shan Zheng",cursive;font-size:28px;text-shadow:0 2px 8px rgba(20,10,30,.45)}
        .doodle-nav button,.dock button,.card button{border:2px solid #24193A;border-radius:255px 15px 225px 15px / 15px 225px 15px 255px;padding:8px 12px;background:#fff8ea;color:#24193A;box-shadow:3px 3px 0 #24193A}
        .bunting{position:relative;z-index:4;display:flex;flex-direction:column;align-items:center;gap:0;padding-top:4px}
        .bunting-svg{width:min(620px,92vw);height:74px;display:block}
        .street{position:relative;z-index:3;min-height:calc(100vh - 250px);padding-bottom:78px}
        .card{position:absolute;left:50%;top:46%;transform:translate(-50%,-50%);width:min(320px,86vw);background:rgba(255,248,234,.94);border:2px solid #24193A;border-radius:255px 18px 225px 18px / 18px 225px 18px 255px;padding:22px 12px 10px;color:#24193A;text-align:center;box-shadow:4px 4px 0 #24193A}
        .clip{position:absolute;top:-22px;left:50%;width:36px;height:28px;margin-left:-18px}
        .tape{position:absolute;top:12px;width:62px;height:18px;background:rgba(236,214,164,.88);transform:rotate(-16deg);box-shadow:0 1px 0 rgba(36,25,58,.15)}
        .tape.left{left:10px}
        .tape.right{right:10px;transform:rotate(14deg)}
        .stack{position:relative}
        .stack canvas,.card>canvas{width:auto;height:168px;max-width:100%;display:block;margin:0 auto;border:2px solid #24193A;border-radius:18px 8px 16px 10px;background:#fff8ea;touch-action:none}
        .stack canvas+canvas{width:auto;height:168px}
        .stack canvas+canvas{position:absolute;inset:0;background:transparent}
        .hint,.note,.wave{font-size:15px}
        .wave,.hint{background:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='80' height='8'%3E%3Cpath d='M0 4 Q 10 0 20 4 T 40 4 T 60 4 T 80 4' fill='none' stroke='%2324193A' stroke-width='1.4'/%3E%3C/svg%3E") bottom center / 80px 8px no-repeat;padding-bottom:8px}
        .colors{display:flex;justify-content:center;gap:8px;margin:8px 0}
        .colors button{width:26px;height:26px;border-radius:50%;border:2px solid #24193A;box-shadow:none;padding:0}
        .card input{width:100%;margin:8px 0;padding:8px;border:2px solid #24193A;border-radius:18px 8px 16px 10px;background:#fffdf8}
        .dock{position:fixed;left:50%;bottom:14px;transform:translateX(-50%);display:flex;gap:8px;z-index:15;background:rgba(255,248,234,.94);padding:8px;border:2px solid #24193A;border-radius:255px 16px 225px 16px / 16px 225px 16px 255px;box-shadow:3px 3px 0 #24193A}
        .dock button.on{background:#f2c14e}
        @keyframes fall{to{transform:translateY(110vh) rotate(180deg)}}
        @media(max-width:700px){.doodle{overflow:auto}.doodle-bg{inset:auto;top:0;left:0;width:100%;height:auto;object-fit:contain;object-position:center top}.street{min-height:0;padding:10px 0 108px}.card{position:relative;left:auto;top:auto;transform:none;margin:0 auto;width:min(320px,90vw)}.bunting-svg{width:96vw;height:52px}}
      `}</style>
    </div>
  );
};

export default DoodlePage;
