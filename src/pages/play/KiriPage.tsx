import { ChangeEvent, useEffect, useRef, useState } from "react";
import PlayBack from "@/components/play/PlayBack";
import { downloadDataUrl } from "@/lib/playUtils";
import "@/styles/play.css";

type Mode = "photo" | "polaroid" | "pixel";

const SAMPLES = [
  { id: "alps", name: "阿尔卑斯", region: "精选", colors: ["#d9e6f2", "#8aa4b8", "#f4efe4"] },
  { id: "konark", name: "科纳克", region: "精选", colors: ["#f0c27a", "#c46b4a", "#6b3f2a"] },
  { id: "agra", name: "阿格拉", region: "精选", colors: ["#f6e2b8", "#d7b48a", "#8a6a4a"] },
  { id: "kashmir", name: "克什米尔", region: "北部", colors: ["#c9d7ef", "#6f8f78", "#f4efe4"] },
  { id: "mumbai", name: "孟买", region: "南部", colors: ["#f2b36d", "#3d6d8a", "#f4efe4"] },
  { id: "kerala", name: "喀拉拉", region: "南部", colors: ["#7eb7a0", "#2f6b4e", "#f4efe4"] },
  { id: "fuji", name: "富士山", region: "世界", colors: ["#d7e4f2", "#5d7ea0", "#f7fbff"] },
];

function paintSample(canvas: HTMLCanvasElement, colors: string[]) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const g = ctx.createLinearGradient(0, 0, 0, canvas.height);
  g.addColorStop(0, colors[0]);
  g.addColorStop(1, colors[1]);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = colors[2];
  ctx.beginPath();
  ctx.moveTo(0, canvas.height * 0.7);
  ctx.lineTo(canvas.width * 0.35, canvas.height * 0.38);
  ctx.lineTo(canvas.width * 0.55, canvas.height * 0.62);
  ctx.lineTo(canvas.width * 0.8, canvas.height * 0.34);
  ctx.lineTo(canvas.width, canvas.height * 0.68);
  ctx.lineTo(canvas.width, canvas.height);
  ctx.lineTo(0, canvas.height);
  ctx.fill();
}

const KiriPage = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [night, setNight] = useState(false);
  const [mode, setMode] = useState<Mode>("photo");
  const [open, setOpen] = useState(false);
  const [caption, setCaption] = useState("新年快乐");
  const [photo, setPhoto] = useState<HTMLImageElement | HTMLCanvasElement | null>(null);
  const [region, setRegion] = useState("精选");

  useEffect(() => {
    document.title = "雪夜明信片";
    const sample = document.createElement("canvas");
    sample.width = 640;
    sample.height = 480;
    paintSample(sample, SAMPLES[0].colors);
    setPhoto(sample);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    ctx.fillStyle = night ? "#1b2740" : "#f4e6c8";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    if (!open) {
      ctx.fillStyle = "#2f5d45";
      ctx.fillRect(70, 40, 280, 220);
      ctx.strokeStyle = "#f4efe4";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(70, 40);
      ctx.lineTo(210, 150);
      ctx.lineTo(350, 40);
      ctx.moveTo(70, 260);
      ctx.lineTo(210, 150);
      ctx.lineTo(350, 260);
      ctx.stroke();
      ctx.fillStyle = "#fff8ee";
      ctx.beginPath();
      ctx.arc(210, 150, 28, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#87372f";
      ctx.font = "16px serif";
      ctx.textAlign = "center";
      ctx.fillText("打开", 210, 156);
      return;
    }
    if (mode === "polaroid") {
      ctx.fillStyle = "#fff";
      ctx.fillRect(28, 22, canvas.width - 56, canvas.height - 44);
    }
    const pad = mode === "polaroid" ? 46 : 22;
    const box = { x: pad, y: pad, w: canvas.width - pad * 2, h: canvas.height - pad - (mode === "polaroid" ? 70 : 42) };
    if (photo) {
      if (mode === "pixel") {
        const tiny = document.createElement("canvas");
        tiny.width = 48;
        tiny.height = 36;
        tiny.getContext("2d")?.drawImage(photo, 0, 0, 48, 36);
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(tiny, box.x, box.y, box.w, box.h);
        ctx.imageSmoothingEnabled = true;
      } else {
        ctx.drawImage(photo, box.x, box.y, box.w, box.h);
      }
    }
    ctx.fillStyle = mode === "polaroid" ? "#333" : night ? "#f4efe4" : "#3b2a22";
    ctx.font = "20px serif";
    ctx.textAlign = "center";
    ctx.fillText(caption, canvas.width / 2, canvas.height - 18);
  }, [photo, mode, caption, night, open]);

  const onFile = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const img = new Image();
    img.onload = () => {
      setPhoto(img);
      setOpen(true);
    };
    img.src = URL.createObjectURL(file);
  };

  const applySample = (colors: string[]) => {
    const sample = document.createElement("canvas");
    sample.width = 640;
    sample.height = 480;
    paintSample(sample, colors);
    setPhoto(sample);
    setOpen(true);
  };

  return (
    <div className={`play-page kiri ${night ? "night" : "day"}`}>
      <div className="play-top">
        <PlayBack light={night} />
      </div>
      <header>
        <b>kiri</b>
        <div>
          <button type="button" aria-pressed={!night} onClick={() => setNight(false)}>
            白天
          </button>
          <button type="button" aria-pressed={night} onClick={() => setNight(true)}>
            夜晚
          </button>
        </div>
      </header>
      <h1>
        把一张照片
        <br />
        折成小小的 <em>纸上世界。</em>
      </h1>
      <p>新年快乐。把照片折成一份可以留给喜欢的人的纪念。</p>
      <button type="button" className="stage" onClick={() => setOpen((v) => !v)} aria-label={open ? "合上盒子" : "打开盒子"}>
        <canvas ref={canvasRef} width={420} height={320} />
      </button>
      <div className="modes">
        {(
          [
            ["photo", "照片"],
            ["polaroid", "拍立得"],
            ["pixel", "像素工艺"],
          ] as const
        ).map(([id, label]) => (
          <button key={id} type="button" aria-pressed={mode === id} onClick={() => setMode(id)}>
            {label}
          </button>
        ))}
      </div>
      <div className="bar">
        <label>
          放入照片
          <input type="file" accept="image/*" onChange={onFile} />
        </label>
        <input value={caption} maxLength={16} onChange={(e) => setCaption(e.target.value)} aria-label="丝带上的字" />
        <button
          type="button"
          onClick={() => {
            const canvas = canvasRef.current;
            if (canvas) downloadDataUrl(canvas.toDataURL("image/png"), "kiri-明信片.png");
          }}
        >
          保存
        </button>
      </div>
      <div className="dock">
        {["精选", "北部", "南部", "世界"].map((r) => (
          <button key={r} type="button" aria-selected={region === r} onClick={() => setRegion(r)}>
            {r}
          </button>
        ))}
      </div>
      <div className="samples">
        {SAMPLES.filter((s) => region === "精选" || s.region === region || (region === "精选" && s.region === "精选")).map((s) => (
          <button key={s.id} type="button" onClick={() => applySample(s.colors)}>
            <i style={{ background: `linear-gradient(${s.colors[0]}, ${s.colors[1]})` }} />
            {s.name}
          </button>
        ))}
      </div>
      <style>{`
        .kiri{min-height:100vh;background:#fff8ee;color:#42251d;font-family:Georgia,"Songti SC",serif;padding:58px 16px 28px;text-align:center}
        .kiri.night{background:#1a2340;color:#f4efe4}
        .kiri header{display:flex;justify-content:space-between;align-items:center;max-width:920px;margin:0 auto 12px}
        .kiri header button,.modes button,.bar button,.dock button,.samples button{border:0;border-radius:999px;padding:8px 12px;background:#fff;color:#42251d}
        .kiri header button[aria-pressed=true],.modes button[aria-pressed=true],.dock button[aria-selected=true]{background:#42251d;color:#fff}
        .kiri h1{font-size:clamp(28px,5vw,48px);margin:8px 0}
        .kiri em{font-style:italic;color:#c46b4a}
        .stage{border:0;background:transparent;padding:0}
        .stage canvas{width:min(420px,90vw);height:auto;background:#fff;border-radius:18px;box-shadow:0 16px 28px rgba(40,30,20,.14)}
        .modes,.bar,.dock,.samples{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;margin-top:12px}
        .bar label{position:relative;overflow:hidden;background:#fff;color:#42251d;border-radius:999px;padding:8px 12px}
        .bar input[type=file]{position:absolute;inset:0;opacity:0}
        .bar input[type=text],.bar input:not([type=file]){border:1px solid #e2d3c0;border-radius:999px;padding:8px 12px}
        .samples button{display:flex;flex-direction:column;align-items:center;gap:4px;background:transparent}
        .samples i{width:72px;height:48px;border-radius:8px;display:block}
      `}</style>
    </div>
  );
};

export default KiriPage;
