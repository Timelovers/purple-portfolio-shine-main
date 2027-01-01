import { ChangeEvent, useEffect, useRef, useState } from "react";
import PlayBack from "@/components/play/PlayBack";
import { paintPixelThumb } from "@/components/play/pixelTown";
import { downloadDataUrl } from "@/lib/playUtils";
import "@/styles/play.css";

type Mode = "photo" | "polaroid" | "pixel";

const SAMPLES = [
  { id: "alps", name: "阿尔卑斯", code: "CH", region: "精选" },
  { id: "konark", name: "科纳克", code: "OD", region: "精选" },
  { id: "agra", name: "阿格拉", code: "UP", region: "精选" },
  { id: "kashmir", name: "克什米尔", code: "JK", region: "北部" },
  { id: "mumbai", name: "孟买", code: "MH", region: "南部" },
  { id: "kerala", name: "喀拉拉", code: "KL", region: "南部" },
  { id: "jaipur", name: "斋浦尔", code: "RJ", region: "南部" },
  { id: "fuji", name: "富士山", code: "JP", region: "世界" },
];

function sampleCanvas(id: string) {
  const big = document.createElement("canvas");
  big.width = 640;
  big.height = 480;
  const ctx = big.getContext("2d");
  if (!ctx) return big;
  const sky = ctx.createLinearGradient(0, 0, 0, 480);
  sky.addColorStop(0, "#f7d7c4");
  sky.addColorStop(0.55, "#f3e2c8");
  sky.addColorStop(1, "#d7e6f2");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, 640, 480);
  ctx.fillStyle = "#f4efe8";
  ctx.beginPath();
  ctx.moveTo(0, 300);
  ctx.lineTo(140, 168);
  ctx.lineTo(250, 250);
  ctx.lineTo(390, 140);
  ctx.lineTo(520, 230);
  ctx.lineTo(640, 170);
  ctx.lineTo(640, 480);
  ctx.lineTo(0, 480);
  ctx.fill();
  ctx.fillStyle = "#c9d7ea";
  ctx.beginPath();
  ctx.moveTo(0, 340);
  ctx.lineTo(180, 230);
  ctx.lineTo(320, 310);
  ctx.lineTo(470, 210);
  ctx.lineTo(640, 290);
  ctx.lineTo(640, 480);
  ctx.lineTo(0, 480);
  ctx.fill();
  ctx.fillStyle = "#eef4fb";
  ctx.fillRect(0, 390, 640, 90);
  if (id === "konark" || id === "agra" || id === "jaipur") {
    ctx.fillStyle = id === "agra" ? "#f7f1e6" : "#d4893a";
    ctx.fillRect(230, 250, 180, 140);
    ctx.beginPath();
    ctx.moveTo(230, 250);
    ctx.lineTo(320, 180);
    ctx.lineTo(410, 250);
    ctx.fill();
  } else if (id === "mumbai") {
    ctx.fillStyle = "#3d6d8a";
    ctx.fillRect(0, 340, 640, 140);
    for (let i = 0; i < 9; i += 1) {
      ctx.fillStyle = "#f2b36d";
      ctx.fillRect(40 + i * 64, 220 + (i % 3) * 18, 42, 140);
    }
  } else {
    ctx.fillStyle = "#2f5d45";
    for (let i = 0; i < 8; i += 1) {
      const x = 40 + i * 74;
      ctx.beginPath();
      ctx.moveTo(x, 400);
      ctx.lineTo(x + 28, 300);
      ctx.lineTo(x + 56, 400);
      ctx.fill();
    }
  }
  return big;
}

const KiriPage = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [night, setNight] = useState(false);
  const [mode, setMode] = useState<Mode>("photo");
  const [open, setOpen] = useState(true);
  const [caption, setCaption] = useState("新年快乐");
  const [photo, setPhoto] = useState<HTMLImageElement | HTMLCanvasElement | null>(null);
  const [region, setRegion] = useState("精选");

  useEffect(() => {
    document.title = "雪夜明信片";
    const img = new Image();
    img.onload = () => setPhoto(img);
    img.src = "/play-assets/kiri-snow-village.jpg";
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    ctx.fillStyle = "#fff";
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
    ctx.fillStyle = "#fff";
    ctx.fillRect(18, 16, canvas.width - 36, canvas.height - 32);
    const pad = mode === "polaroid" ? 42 : 28;
    const box = { x: pad, y: pad, w: canvas.width - pad * 2, h: canvas.height - pad - (mode === "polaroid" ? 64 : 46) };
    if (photo) {
      const sw = photo instanceof HTMLImageElement ? photo.naturalWidth : photo.width;
      const sh = photo instanceof HTMLImageElement ? photo.naturalHeight : photo.height;
      const scale = Math.max(box.w / sw, box.h / sh);
      const cw = box.w / scale;
      const ch = box.h / scale;
      const sx = (sw - cw) / 2;
      const sy = (sh - ch) / 2;
      if (mode === "pixel") {
        const tiny = document.createElement("canvas");
        tiny.width = 48;
        tiny.height = 36;
        tiny.getContext("2d")?.drawImage(photo, sx, sy, cw, ch, 0, 0, 48, 36);
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(tiny, box.x, box.y, box.w, box.h);
        ctx.imageSmoothingEnabled = true;
      } else {
        ctx.drawImage(photo, sx, sy, cw, ch, box.x, box.y, box.w, box.h);
      }
    }
    ctx.fillStyle = "#3b2a22";
    ctx.font = "20px Georgia, serif";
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

  const applySample = (id: string) => {
    setPhoto(sampleCanvas(id));
    setOpen(true);
  };

  return (
    <div className={`play-page kiri ${night ? "night" : "day"}`}>
      <img className="kiri-world" src="/play-assets/kiri-snow-village.jpg" alt="" />
      <div className="kiri-nightfall" aria-hidden="true" />
      <div className="kiri-snow" aria-hidden="true">
        {Array.from({ length: 28 }).map((_, i) => (
          <i key={i} style={{ left: `${(i * 13) % 100}%`, animationDelay: `${(i % 9) * 0.4}s`, animationDuration: `${6 + (i % 5)}s` }} />
        ))}
      </div>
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
        <span className="seal">{open ? "合上" : "打开"}</span>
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
        {SAMPLES.filter((s) => region === "精选" || s.region === region).map((s) => (
          <button key={s.id} type="button" onClick={() => applySample(s.id)}>
            <SampleThumb id={s.id} code={s.code} />
            {s.name}
          </button>
        ))}
      </div>
      <style>{`
        .kiri{min-height:100vh;color:#42251d;font-family:Georgia,"Songti SC",serif;padding:52px 16px 36px;text-align:center;position:relative}
        .kiri.night{color:#f4efe4}
        .kiri-world{position:fixed;inset:0;width:100%;height:100%;object-fit:cover;z-index:0}
        .kiri-nightfall{position:fixed;inset:0;background:
          radial-gradient(circle at 18% 16%,rgba(255,255,255,.9) 0 1px,transparent 1.6px),
          radial-gradient(circle at 72% 12%,rgba(255,255,255,.8) 0 1px,transparent 1.6px),
          radial-gradient(circle at 44% 28%,rgba(255,236,180,.85) 0 1.2px,transparent 1.8px),
          radial-gradient(circle at 86% 32%,rgba(255,255,255,.7) 0 1px,transparent 1.6px),
          linear-gradient(rgba(6,12,40,.62),rgba(4,8,28,.86));
          background-size:180px 140px,220px 160px,160px 120px,200px 150px,auto;
          opacity:0;transition:opacity .5s ease;z-index:1;pointer-events:none}
        .kiri.night .kiri-nightfall{opacity:1}
        .kiri-snow{position:fixed;inset:0;pointer-events:none;z-index:1;opacity:0}
        .kiri.night .kiri-snow{opacity:1}
        .kiri-snow i{position:absolute;top:-10px;width:5px;height:5px;border-radius:50%;background:#fff;animation:snow linear infinite}
        .kiri header,.kiri h1,.kiri p,.kiri .stage,.kiri .modes,.kiri .bar,.kiri .dock,.kiri .samples{position:relative;z-index:2}
        .kiri header{display:flex;justify-content:space-between;align-items:center;max-width:920px;margin:0 auto 12px}
        .kiri header button,.modes button,.bar button,.dock button,.samples button{border:0;border-radius:999px;padding:8px 12px;background:rgba(255,248,238,.92);color:#42251d}
        .kiri header button[aria-pressed=true],.modes button[aria-pressed=true],.dock button[aria-selected=true]{background:#42251d;color:#fff}
        .kiri h1{font-size:clamp(28px,4.6vw,46px);margin:4px 0;font-weight:500;text-shadow:0 2px 10px rgba(255,248,238,.7)}
        .kiri.night h1{text-shadow:0 2px 12px rgba(8,14,36,.6)}
        .kiri em{font-style:italic;color:#a85a3a}
        .stage{border:0;background:transparent;padding:0;position:relative}
        .stage canvas{width:min(360px,86vw);height:auto;background:#fff8ee;border-radius:18px;box-shadow:0 18px 32px rgba(40,30,20,.22);border:12px solid #fff8ee}
        @keyframes snow{to{transform:translateY(110vh)}}
        .seal{position:absolute;right:18px;top:18px;background:#f4efe4;color:#87372f;border-radius:999px;padding:6px 10px;font-size:12px}
        .modes,.bar,.dock,.samples{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;margin-top:12px}
        .bar label{position:relative;overflow:hidden;background:#fff;color:#42251d;border-radius:999px;padding:8px 12px}
        .bar input[type=file]{position:absolute;inset:0;opacity:0}
        .bar input[type=text],.bar input:not([type=file]){border:1px solid #e2d3c0;border-radius:999px;padding:8px 12px}
        .samples button{display:flex;flex-direction:column;align-items:center;gap:4px;background:#fff;border-radius:12px;padding:6px}
        .samples canvas{width:72px;height:48px;border-radius:8px;display:block;image-rendering:pixelated}
        .samples small{position:absolute;margin-top:-46px;margin-left:46px;background:#42251d;color:#fff;border-radius:4px;padding:1px 4px;font-size:10px}
      `}</style>
    </div>
  );
};

function SampleThumb({ id, code }: { id: string; code: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    if (ref.current) paintPixelThumb(ref.current, id);
  }, [id]);
  return (
    <span style={{ position: "relative" }}>
      <canvas ref={ref} width={96} height={64} />
      <small>{code}</small>
    </span>
  );
}

export default KiriPage;
