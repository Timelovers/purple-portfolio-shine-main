import { PointerEvent, useEffect, useRef, useState } from "react";
import PlayBack from "@/components/play/PlayBack";
import { canvasPoint, loadJson, saveJson } from "@/lib/playUtils";
import "@/styles/play.css";

type Season = "winter" | "spring" | "summer" | "autumn";
type Note = { id: string; data: string; text: string };

const STORE = "play-doodle-notes";
const SEASONS: Season[] = ["winter", "spring", "summer", "autumn"];
const SEASON_LABEL: Record<Season, string> = { winter: "冬夜", spring: "春日", summer: "夏晚", autumn: "秋暮" };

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
    ctx.beginPath();
    ctx.arc(160, 120, 42, 0, Math.PI * 2);
    ctx.stroke();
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
    const ctx = scratch?.getContext("2d");
    if (!scratch || !ctx) return;
    ctx.globalCompositeOperation = "source-over";
    ctx.fillStyle = "#d7c6ea";
    ctx.fillRect(0, 0, scratch.width, scratch.height);
    ctx.fillStyle = "#5a3d78";
    ctx.font = "22px serif";
    ctx.textAlign = "center";
    ctx.fillText("刮开看看", scratch.width / 2, 150);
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
    ctx.arc(p.x, p.y, 20, 0, Math.PI * 2);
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
        {"新年快乐".split("").map((ch) => (
          <i key={ch}>{ch}</i>
        ))}
      </div>
      <div className="street">
        <div className="moon" />
        <div className="lamp" />
        <div className="balloons">2027</div>
        <div className="clock" />
        <div className="post">留下涂鸦</div>
        <div className="card">
          <div className="clip" />
          {mode === "scratch" ? (
            <>
              <p>刮开看看陌生人留给你的画</p>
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
              <p className="hint">用鼠标或手指刮 · 或者直接揭开</p>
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
                投进信箱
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
        .doodle{min-height:100vh;color:#f7efe4;font-family:"Comic Sans MS","Yuanti SC",sans-serif}
        .season-winter{background:linear-gradient(#24143d,#4a2a62 58%,#1b1430)}
        .season-spring{background:linear-gradient(#f7c6d8,#f3e0b5 62%,#7ea35a);color:#3b2a22}
        .season-summer{background:linear-gradient(#1d3b6e,#e08a4a 70%,#2a1840)}
        .season-autumn{background:linear-gradient(#3a2040,#c46b4a 65%,#3d2a22)}
        .doodle-nav{display:flex;justify-content:space-between;padding:58px 16px 0;align-items:center}
        .doodle-nav button,.dock button,.card button{border:0;border-radius:999px;padding:8px 12px;background:#fff8ea;color:#3b2a22}
        .bunting{display:flex;justify-content:center;gap:10px;padding-top:8px}
        .bunting i{font-style:normal;background:#f2c14e;color:#3b2a22;padding:4px 8px;clip-path:polygon(0 0,100% 0,50% 100%)}
        .street{position:relative;min-height:calc(100vh - 180px)}
        .moon{position:absolute;left:8%;top:10%;width:62px;height:62px;border-radius:50%;background:#f4e7b0}
        .lamp{position:absolute;left:10%;bottom:18%;width:8px;height:110px;background:#2a2118}
        .lamp:before{content:"";position:absolute;top:-16px;left:-12px;width:32px;height:26px;background:#f2c14e;border-radius:8px}
        .balloons{position:absolute;left:16%;bottom:22%;font-size:42px;color:#f2c14e}
        .clock{position:absolute;left:28%;bottom:28%;width:50px;height:84px;background:#3a2a55;border-radius:8px 8px 0 0}
        .post{position:absolute;right:8%;bottom:18%;background:#c4453c;color:#fff;padding:18px 10px;border-radius:8px}
        .card{position:absolute;left:50%;top:48%;transform:translate(-50%,-50%);width:min(350px,90vw);background:#efe4f8;border:3px dashed #c9b3de;border-radius:18px;padding:16px 12px;color:#3b2a22;text-align:center}
        .clip{position:absolute;top:-10px;left:50%;width:28px;height:16px;margin-left:-14px;background:#333;border-radius:4px}
        .stack{position:relative}
        .stack canvas,.card>canvas{width:100%;height:auto;display:block;border-radius:10px;background:#fff8ea;touch-action:none}
        .stack canvas+canvas{position:absolute;inset:0}
        .hint,.note{font-size:13px}
        .colors{display:flex;justify-content:center;gap:8px;margin:8px 0}
        .colors button{width:26px;height:26px;border-radius:50%;border:2px solid #fff}
        .card input{width:100%;margin:8px 0;padding:8px;border-radius:8px;border:1px solid #c9b3de}
        .dock{position:fixed;left:50%;bottom:14px;transform:translateX(-50%);display:flex;gap:8px;z-index:15}
        .dock button.on{background:#f2c14e}
      `}</style>
    </div>
  );
};

export default DoodlePage;
