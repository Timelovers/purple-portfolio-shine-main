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

function seedDraw(canvas: HTMLCanvasElement, n: number) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  ctx.fillStyle = "#fff8ea";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.strokeStyle = "#3b2a22";
  ctx.fillStyle = "#3b2a22";
  ctx.lineWidth = 4;
  ctx.lineCap = "round";
  if (n % 3 === 0) {
    ctx.fillStyle = "#f2c14e";
    ctx.beginPath();
    ctx.arc(160, 120, 42, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#3b2a22";
    ctx.beginPath();
    ctx.arc(146, 112, 3, 0, Math.PI * 2);
    ctx.arc(174, 112, 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(160, 128, 16, 0.2 * Math.PI, 0.8 * Math.PI);
    ctx.stroke();
  } else if (n % 3 === 1) {
    ctx.fillStyle = "#f2c14e";
    ctx.beginPath();
    ctx.arc(160, 130, 48, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else {
    ctx.strokeRect(96, 88, 128, 96);
    ctx.beginPath();
    ctx.moveTo(96, 88);
    ctx.lineTo(160, 48);
    ctx.lineTo(224, 88);
    ctx.stroke();
  }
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
  ctx.font = "22px Georgia, serif";
  ctx.textAlign = "center";
  ctx.fillText("刮开看看", canvas.width / 2, 118);
  ctx.fillText("陌生人留给你的画", canvas.width / 2, 150);
  ctx.font = "14px Georgia, serif";
  ctx.fillText("轻轻刮开", canvas.width / 2, 210);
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
      seedDraw(under, index + 1);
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
      <div className="doodle-particles" aria-hidden="true">
        {Array.from({ length: 18 }).map((_, i) => (
          <i key={i} style={{ left: `${(i * 17) % 100}%`, animationDelay: `${i * 0.35}s` }} />
        ))}
      </div>
      <div className="play-top">
        <PlayBack light />
      </div>
      <header className="doodle-nav">
        <b>dear doodle *</b>
        <button type="button" onClick={() => setSeason(SEASONS[(SEASONS.indexOf(season) + 1) % 4])}>
          点一下换季节 · {SEASON_LABEL[season]}
        </button>
      </header>
      <div className="bunting" aria-hidden="true">
        <div>
          {FLAGS.map((ch, i) => (
            <i key={`${ch}-${i}`}>{ch}</i>
          ))}
        </div>
        <div>
          {FLAGS_ZH.map((ch, i) => (
            <i key={`${ch}-${i}`}>{ch}</i>
          ))}
        </div>
      </div>
      <div className="street">
        <div className="card">
          <span className="tape left" />
          <span className="tape right" />
          <div className="clip" />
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
              <p>给陌生人留一张画</p>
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
        .doodle{min-height:100vh;color:#f7efe4;font-family:"Comic Sans MS","Yuanti SC",sans-serif;position:relative;overflow:hidden;background:#2a1848}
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
        .doodle-nav b{text-shadow:0 2px 8px rgba(20,10,30,.45)}
        .doodle-nav button,.dock button,.card button{border:0;border-radius:999px;padding:8px 12px;background:#fff8ea;color:#3b2a22}
        .bunting{position:relative;z-index:4;display:flex;flex-direction:column;align-items:center;gap:6px;padding-top:10px}
        .bunting>div{display:flex;justify-content:center;gap:6px}
        .bunting i{font-style:normal;background:#f2c14e;color:#3b2a22;padding:5px 8px 12px;clip-path:polygon(0 0,100% 0,50% 100%);font-size:13px}
        .bunting i:nth-child(2n){background:#e36b6b;color:#fff8ea}
        .bunting i:nth-child(3n){background:#7eb7d6}
        .bunting i:nth-child(4n){background:#f0b4c8}
        .street{position:relative;z-index:3;min-height:calc(100vh - 150px)}
        .card{position:absolute;left:50%;top:48%;transform:translate(-50%,-50%);width:min(360px,90vw);background:rgba(232,224,242,.92);border:2px solid #d7c8ea;border-radius:16px;padding:22px 14px 14px;color:#3b2a22;text-align:center;box-shadow:0 18px 30px rgba(20,10,30,.28)}
        .clip{position:absolute;top:-14px;left:50%;width:28px;height:22px;margin-left:-14px;border:3px solid #3a3344;border-bottom:0;border-radius:12px 12px 0 0}
        .tape{position:absolute;top:10px;width:54px;height:18px;background:rgba(255,236,180,.72);transform:rotate(-18deg)}
        .tape.left{left:12px}
        .tape.right{right:12px;transform:rotate(16deg)}
        .stack{position:relative}
        .stack canvas,.card>canvas{width:100%;height:auto;display:block;border-radius:10px;background:#fff8ea;touch-action:none}
        .stack canvas+canvas{position:absolute;inset:0;background:transparent}
        .hint,.note{font-size:13px}
        .colors{display:flex;justify-content:center;gap:8px;margin:8px 0}
        .colors button{width:26px;height:26px;border-radius:50%;border:2px solid #fff}
        .card input{width:100%;margin:8px 0;padding:8px;border-radius:8px;border:1px solid #c9b3de}
        .dock{position:fixed;left:50%;bottom:14px;transform:translateX(-50%);display:flex;gap:8px;z-index:15;background:rgba(255,248,234,.9);padding:6px;border-radius:999px}
        .dock button.on{background:#f2c14e}
        @keyframes fall{to{transform:translateY(110vh) rotate(180deg)}}
        @media(max-width:700px){.doodle{overflow:auto}.doodle-bg{inset:auto;top:0;left:0;width:100%;height:auto;object-fit:contain;object-position:center top}.street{min-height:0;padding:10px 0 108px}.card{position:relative;left:auto;top:auto;transform:none;margin:0 auto;width:min(320px,90vw)}.bunting{gap:4px}.bunting i{font-size:11px;padding:4px 6px 10px}.dock button{white-space:nowrap;padding:8px 10px;font-size:13px}}
      `}</style>
    </div>
  );
};

export default DoodlePage;
