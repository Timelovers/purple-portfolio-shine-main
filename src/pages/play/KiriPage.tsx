import { ChangeEvent, useEffect, useRef, useState } from "react";
import PlayBack from "@/components/play/PlayBack";
import { paintPixelThumb } from "@/components/play/pixelTown";
import { downloadDataUrl } from "@/lib/playUtils";
import "@/styles/play.css";

type Mode = "photo" | "polaroid" | "pixel";

const SAMPLES = [
  { id: "alps", name: "阿尔卑斯", code: "CH", region: "精选" },
  { id: "fuji", name: "富士山", code: "JP", region: "精选" },
  { id: "kyoto", name: "京都红叶", code: "JP", region: "精选" },
  { id: "paris", name: "巴黎夜塔", code: "FR", region: "世界" },
  { id: "hokkaido", name: "北海道", code: "JP", region: "北部" },
  { id: "santorini", name: "圣托里尼", code: "GR", region: "南部" },
  { id: "venice", name: "威尼斯", code: "IT", region: "南部" },
  { id: "reykjavik", name: "雷克雅未克", code: "IS", region: "世界" },
];

function sampleCanvas(id: string) {
  const thumb = document.createElement("canvas");
  paintPixelThumb(thumb, id);
  const big = document.createElement("canvas");
  big.width = 640;
  big.height = 440;
  const ctx = big.getContext("2d");
  if (ctx) {
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(thumb, 0, 0, 640, 440);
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
      ctx.fillStyle = "#f4ecdc";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = "rgba(60,40,24,.12)";
      ctx.fillRect(62, 48, 308, 236);
      const body = ctx.createLinearGradient(54, 36, 366, 272);
      body.addColorStop(0, "#2f6a4c");
      body.addColorStop(0.55, "#24543c");
      body.addColorStop(1, "#1b3f2e");
      ctx.fillStyle = body;
      ctx.fillRect(54, 36, 312, 236);
      ctx.fillStyle = "#1e4634";
      ctx.beginPath();
      ctx.moveTo(54, 36);
      ctx.lineTo(210, 156);
      ctx.lineTo(366, 36);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = "rgba(255,248,230,.08)";
      ctx.beginPath();
      ctx.moveTo(54, 272);
      ctx.lineTo(210, 156);
      ctx.lineTo(366, 272);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = "rgba(244,239,228,.28)";
      ctx.lineWidth = 1.5;
      ctx.strokeRect(68, 50, 284, 208);
      ctx.strokeStyle = "rgba(18,36,26,.35)";
      ctx.beginPath();
      ctx.moveTo(56, 38);
      ctx.lineTo(210, 154);
      ctx.lineTo(364, 38);
      ctx.stroke();
      ctx.strokeStyle = "rgba(255,248,230,.22)";
      ctx.beginPath();
      ctx.moveTo(58, 270);
      ctx.lineTo(210, 158);
      ctx.lineTo(362, 270);
      ctx.stroke();
      ctx.fillStyle = "rgba(40,16,12,.28)";
      ctx.beginPath();
      ctx.ellipse(214, 156, 28, 24, 0, 0, Math.PI * 2);
      ctx.fill();
      const wax = ctx.createRadialGradient(202, 140, 4, 210, 148, 28);
      wax.addColorStop(0, "#c45a4a");
      wax.addColorStop(0.55, "#8d2f2a");
      wax.addColorStop(1, "#6a221e");
      ctx.fillStyle = wax;
      ctx.beginPath();
      ctx.arc(210, 148, 27, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#f6d7a2";
      ctx.beginPath();
      for (let i = 0; i < 5; i += 1) {
        const a = -Math.PI / 2 + (i * 2 * Math.PI) / 5;
        const b = a + Math.PI / 5;
        ctx.lineTo(210 + Math.cos(a) * 12, 148 + Math.sin(a) * 12);
        ctx.lineTo(210 + Math.cos(b) * 5, 148 + Math.sin(b) * 5);
      }
      ctx.closePath();
      ctx.fill();
      return;
    }
    ctx.fillStyle = "#f7f1e6";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = "#fffdf8";
    ctx.fillRect(16, 14, canvas.width - 32, canvas.height - 28);
    ctx.strokeStyle = "rgba(90,64,40,.18)";
    ctx.strokeRect(16, 14, canvas.width - 32, canvas.height - 28);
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
    ctx.font = '20px "Noto Serif SC", serif';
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
      <div className="paper-grain" aria-hidden="true" />
      <div className="kiri-nightfall" aria-hidden="true" />
      <div className="kiri-stars" aria-hidden="true">
        {Array.from({ length: 22 }).map((_, i) => (
          <b key={i} style={{ left: `${(i * 19) % 96}%`, top: `${8 + ((i * 13) % 42)}%`, animationDelay: `${(i % 7) * 0.35}s` }} />
        ))}
      </div>
      <div className="kiri-snow" aria-hidden="true">
        {Array.from({ length: 36 }).map((_, i) => (
          <i key={i} style={{ left: `${(i * 13) % 100}%`, animationDelay: `${(i % 9) * 0.4}s`, animationDuration: `${7 + (i % 5)}s` }} />
        ))}
      </div>
      <div className="play-top">
        <PlayBack tone="paper" light={night} />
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
        .kiri{min-height:100vh;color:#42251d;font-family:"Noto Serif SC","Songti SC",serif;padding:52px 16px 36px;text-align:center;position:relative}
        .kiri.night{color:#f4efe4}
        .kiri.night .play-back-paper{color:#f4efe4;border-bottom-color:rgba(244,239,228,.55)}
        .kiri-world{position:fixed;inset:0;width:100%;height:100%;object-fit:cover;z-index:0}
        .kiri-nightfall{position:fixed;inset:0;background:linear-gradient(rgba(8,16,42,.58),rgba(4,8,28,.82));opacity:0;transition:opacity .5s ease;z-index:1;pointer-events:none}
        .kiri.night .kiri-nightfall{opacity:1}
        .kiri-stars{position:fixed;inset:0;pointer-events:none;z-index:1;opacity:0}
        .kiri.night .kiri-stars{opacity:1}
        .kiri-stars b{position:absolute;width:3px;height:3px;background:#fff8e8;box-shadow:0 0 6px #fff;animation:twinkle 2.4s ease-in-out infinite}
        .kiri-snow{position:fixed;inset:0;pointer-events:none;z-index:1;opacity:0}
        .kiri.night .kiri-snow{opacity:1}
        .kiri-snow i{position:absolute;top:-10px;width:4px;height:4px;background:#fff;animation:snow linear infinite}
        .kiri header,.kiri h1,.kiri p,.kiri .stage,.kiri .modes,.kiri .bar,.kiri .dock,.kiri .samples{position:relative;z-index:2}
        .kiri header{display:flex;justify-content:space-between;align-items:center;max-width:920px;margin:0 auto 12px}
        .kiri header b{letter-spacing:.18em;font-weight:400}
        .kiri header button,.modes button,.bar button,.dock button{border:1px solid rgba(66,37,29,.35);border-radius:2px;padding:7px 12px;background:rgba(255,248,238,.9);color:#42251d;font-family:inherit}
        .kiri header button[aria-pressed=true],.modes button[aria-pressed=true],.dock button[aria-selected=true]{background:#42251d;color:#fff8ee}
        .kiri h1{font-size:clamp(28px,4.6vw,46px);margin:4px 0;font-weight:400;letter-spacing:.08em;text-shadow:0 2px 10px rgba(255,248,238,.7)}
        .kiri.night h1{text-shadow:0 2px 12px rgba(8,14,36,.6)}
        .kiri em{font-family:"Playfair Display",serif;font-style:italic;color:#a85a3a}
        .stage{border:0;background:transparent;padding:0;position:relative}
        .stage canvas{width:min(380px,86vw);height:auto;background:#f7f1e6;border-radius:2px;box-shadow:0 2px 0 #efe4d2,0 18px 28px rgba(40,30,20,.24);border:10px solid #f7f1e6}
        @keyframes snow{to{transform:translateY(110vh)}}
        @keyframes twinkle{0%,100%{opacity:.25}50%{opacity:1}}
        .seal{position:absolute;right:16px;top:16px;background:#f4efe4;color:#87372f;border:1px solid #87372f;padding:4px 8px;font-size:12px}
        .modes,.bar,.dock,.samples{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;margin-top:12px}
        .bar label{position:relative;overflow:hidden;background:#fff8ee;color:#42251d;border:1px solid rgba(66,37,29,.35);padding:7px 12px}
        .bar input[type=file]{position:absolute;inset:0;opacity:0}
        .bar input[type=text],.bar input:not([type=file]){border:1px solid #e2d3c0;background:#fffdf8;color:#42251d;padding:7px 12px;font-family:inherit}
        .samples button{display:flex;flex-direction:column;align-items:center;gap:4px;background:#fffaf1;border:1px solid rgba(66,37,29,.2);border-radius:2px;padding:6px;font-family:inherit;box-shadow:0 6px 10px rgba(40,30,20,.12)}
        .samples canvas{width:96px;height:66px;display:block;image-rendering:pixelated}
        .samples small{position:absolute;top:-8px;right:-6px;background:#f7f1e6;color:#42251d;border:1px dashed #42251d;padding:0 4px;font:10px "JetBrains Mono",monospace}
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
