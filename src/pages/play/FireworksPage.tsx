import { ChangeEvent, PointerEvent, useEffect, useRef, useState } from "react";
import PlayBack from "@/components/play/PlayBack";
import { canvasPoint, playNoiseBurst, playTone } from "@/lib/playUtils";
import "@/styles/play.css";

type Stage = "open" | "draw" | "wish" | "show";

function clearSky(ctx: CanvasRenderingContext2D, w: number, h: number) {
  ctx.clearRect(0, 0, w, h);
}

type Spark = { x: number; y: number; vx: number; vy: number; life: number; max: number; color: string; size: number; tx?: number; ty?: number; hold?: boolean };

function burstAt(list: Spark[], cx: number, cy: number, count: number, colors: string[], speed: number) {
  for (let i = 0; i < count; i += 1) {
    const a = (i / count) * Math.PI * 2 + (i % 3) * 0.08;
    const sp = speed * (0.35 + (i % 7) * 0.08);
    list.push({
      x: cx,
      y: cy,
      vx: Math.cos(a) * sp,
      vy: Math.sin(a) * sp,
      life: 120 + (i % 5) * 10,
      max: 120 + (i % 5) * 10,
      color: colors[i % colors.length],
      size: 2.8 + (i % 4) * 0.8,
    });
  }
}

function paintSparks(ctx: CanvasRenderingContext2D, sparks: Spark[], reflectY: number) {
  sparks.forEach((p) => {
    if (p.hold && p.tx !== undefined && p.ty !== undefined && p.life < p.max - 32) {
      p.x = p.tx;
      p.y = p.ty;
      p.vx = 0;
      p.vy = 0;
    } else {
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.012;
      p.vx *= 0.985;
      p.vy *= 0.985;
    }
    p.life -= 1;
    const alpha = Math.max(0, p.life / p.max);
    ctx.globalAlpha = alpha;
    ctx.strokeStyle = p.color;
    ctx.lineWidth = p.size;
    ctx.shadowColor = p.color;
    ctx.shadowBlur = 12;
    ctx.beginPath();
    ctx.moveTo(p.x, p.y);
    ctx.lineTo(p.x - p.vx * 6, p.y - p.vy * 6);
    ctx.stroke();
    ctx.fillStyle = "#fff8e8";
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size * 0.55, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = alpha * 0.28;
    ctx.beginPath();
    ctx.arc(p.x, reflectY + (reflectY - p.y) * 0.12, p.size * 0.45, 0, Math.PI * 2);
    ctx.fill();
  });
  ctx.shadowBlur = 0;
  ctx.globalAlpha = 1;
}

const FireworksPage = () => {
  const skyRef = useRef<HTMLCanvasElement>(null);
  const openRef = useRef<HTMLCanvasElement>(null);
  const drawRef = useRef<HTMLCanvasElement>(null);
  const drawing = useRef(false);
  const [stage, setStage] = useState<Stage>("open");
  const [wish, setWish] = useState("愿新的一年温柔一点");
  const [hasArt, setHasArt] = useState(false);
  const [color, setColor] = useState("#FFE1A3");
  const artUrl = useRef<string>("");

  useEffect(() => {
    document.title = "你值得一场烟花";
  }, []);

  useEffect(() => {
    if (stage !== "open") return;
    const canvas = openRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    let raf = 0;
    const sparks: Spark[] = [];
    const colors = ["#ffe1a3", "#f0b4c8", "#fff6d8", "#8ecae6", "#f28b82"];
    const burst = () => {
      burstAt(sparks, canvas.width * 0.28, canvas.height * 0.22, 96, colors, 3.2);
      burstAt(sparks, canvas.width * 0.72, canvas.height * 0.18, 88, colors, 3);
      burstAt(sparks, canvas.width * 0.5, canvas.height * 0.28, 64, colors, 2.4);
    };
    burst();
    const tick = () => {
      clearSky(ctx, canvas.width, canvas.height);
      paintSparks(ctx, sparks, canvas.height * 0.78);
      for (let i = sparks.length - 1; i >= 0; i -= 1) if (sparks[i].life <= 0) sparks.splice(i, 1);
      if (sparks.length < 12) burst();
      raf = requestAnimationFrame(tick);
    };
    tick();
    return () => cancelAnimationFrame(raf);
  }, [stage]);

  useEffect(() => {
    if (stage !== "draw") return;
    const canvas = drawRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    ctx.fillStyle = "#10182c";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }, [stage]);

  useEffect(() => {
    if (stage !== "show") return;
    const sky = skyRef.current;
    const ctx = sky?.getContext("2d");
    if (!sky || !ctx) return;
    const art = document.createElement("canvas");
    art.width = 360;
    art.height = 360;
    let raf = 0;
    const particles: Spark[] = [];
    const colors = ["#ffe1a3", "#f0b4c8", "#fff6d8", "#8ecae6", "#f28b82"];
    const startShow = () => {
      const sample = art.getContext("2d")?.getImageData(0, 0, art.width, art.height).data;
      if (sample) {
        for (let y = 0; y < art.height; y += 3) {
          for (let x = 0; x < art.width; x += 3) {
            const i = (y * art.width + x) * 4;
            if (sample[i] + sample[i + 1] + sample[i + 2] > 220) {
              const tx = sky.width * 0.28 + (x / art.width) * sky.width * 0.44;
              const ty = sky.height * 0.2 + (y / art.height) * sky.height * 0.26;
              particles.push({
                x: sky.width / 2,
                y: sky.height * 0.62,
                vx: (tx - sky.width / 2) / 28,
                vy: (ty - sky.height * 0.62) / 28,
                life: 260,
                max: 260,
                color: `rgb(${sample[i]},${sample[i + 1]},${sample[i + 2]})`,
                size: 4.2,
                tx,
                ty,
                hold: true,
              });
            }
          }
        }
      }
      burstAt(particles, sky.width * 0.22, sky.height * 0.22, 100, colors, 2.8);
      burstAt(particles, sky.width * 0.78, sky.height * 0.18, 92, colors, 2.6);
      playTone(160, 0.35, "sawtooth", 0.04);
      tick();
    };
    if (artUrl.current) {
      const img = new Image();
      img.onload = () => {
        art.getContext("2d")?.drawImage(img, 0, 0, art.width, art.height);
        startShow();
      };
      img.src = artUrl.current;
    } else {
      startShow();
    }
    const tick = () => {
      clearSky(ctx, sky.width, sky.height);
      paintSparks(ctx, particles, sky.height * 0.78);
      ctx.fillStyle = "#FFF5DF";
      ctx.font = "italic 46px Georgia, 'Songti SC', serif";
      ctx.textAlign = "center";
      ctx.shadowColor = "rgba(255,236,190,.55)";
      ctx.shadowBlur = 16;
      ctx.fillText(wish, sky.width / 2, sky.height * 0.52);
      if (particles.length < 40) {
        burstAt(particles, sky.width * 0.2, sky.height * 0.2, 70, colors, 2.4);
        burstAt(particles, sky.width * 0.8, sky.height * 0.18, 64, colors, 2.2);
      }
      ctx.shadowBlur = 0;
      raf = requestAnimationFrame(tick);
    };
    const pops = [0, 1, 2, 3].map((i) => window.setTimeout(() => playNoiseBurst(0.16, 0.05), 500 + i * 260));
    return () => {
      cancelAnimationFrame(raf);
      pops.forEach((id) => window.clearTimeout(id));
    };
  }, [stage, wish]);

  const paint = (e: PointerEvent<HTMLCanvasElement>, start: boolean) => {
    const canvas = drawRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const p = canvasPoint(canvas, e.clientX, e.clientY);
    ctx.strokeStyle = color;
    ctx.lineWidth = 6;
    ctx.lineCap = "round";
    if (start) {
      ctx.beginPath();
      ctx.moveTo(p.x, p.y);
    } else {
      ctx.lineTo(p.x, p.y);
      ctx.stroke();
    }
    setHasArt(true);
  };

  const onFile = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    const canvas = drawRef.current;
    const ctx = canvas?.getContext("2d");
    if (!file || !canvas || !ctx) return;
    const img = new Image();
    img.onload = () => {
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      setHasArt(true);
    };
    img.src = URL.createObjectURL(file);
  };

  return (
    <div className="play-page fireworks">
      <img className="fireworks-bg" src="/play-assets/fireworks-skyline.jpg" alt="" />
      <div className="play-top">
        <PlayBack light />
      </div>
      <nav>
        {(["open", "draw", "wish", "show"] as Stage[]).map((s, i) => (
          <button key={s} type="button" aria-current={stage === s ? "step" : undefined} onClick={() => setStage(s)}>
            {["开场", "画画", "愿望", "烟花"][i]}
          </button>
        ))}
      </nav>
      {stage === "open" && (
        <section className="open">
          <canvas ref={openRef} width={1280} height={720} />
          <div className="copy">
            <h1>
              你值得一场
              <br />
              <em>烟花</em>
            </h1>
            <p>画一场烟花，配上声音，把愿望写进夜空。</p>
            <button type="button" onClick={() => setStage("draw")}>
              做一场烟花
            </button>
          </div>
        </section>
      )}
      {stage === "draw" && (
        <section className="studio">
          <canvas
            ref={drawRef}
            width={360}
            height={360}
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
          <aside>
            <p>随便画</p>
            <div className="colors">
              {["#FFE1A3", "#f28b82", "#8ecae6", "#fff", "#c9a0ff"].map((c) => (
                <button key={c} type="button" aria-pressed={color === c} onClick={() => setColor(c)}>
                  <i style={{ background: c }} />
                </button>
              ))}
            </div>
            <label className="file">
              放入照片
              <input type="file" accept="image/*" onChange={onFile} />
            </label>
            <button
              type="button"
              disabled={!hasArt}
              onClick={() => {
                artUrl.current = drawRef.current?.toDataURL() ?? "";
                setStage("wish");
              }}
            >
              下一步
            </button>
          </aside>
        </section>
      )}
      {stage === "wish" && (
        <section className="open wish">
          <h1>写下你的愿望</h1>
          <input value={wish} maxLength={18} onChange={(e) => setWish(e.target.value)} />
          <button type="button" onClick={() => setStage("show")}>
            放到夜空里
          </button>
        </section>
      )}
      {stage === "show" && (
        <section className="show">
          <canvas ref={skyRef} width={1280} height={720} />
          <button type="button" onClick={() => setStage("open")}>
            再做一场
          </button>
        </section>
      )}
      <style>{`
        .fireworks{min-height:100vh;background:#080D1C;color:#FFF5DF;font-family:Georgia,"Songti SC",serif;position:relative}
        .fireworks-bg{position:fixed;inset:0;width:100%;height:100%;object-fit:cover;z-index:0}
        .fireworks nav{display:flex;justify-content:center;gap:18px;padding:58px 16px 0;position:relative;z-index:4}
        .fireworks nav button{background:none;border:0;color:#e7e2d4}
        .fireworks nav button[aria-current]{color:#FFF5DF}
        .open{min-height:calc(100vh - 90px);position:relative;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;gap:16px;padding:24px;overflow:hidden;z-index:2}
        .open canvas{position:absolute;inset:0;width:100%;height:100%}
        .open .copy,.open.wish h1,.open.wish input,.open.wish button{position:relative;z-index:2}
        .open h1{font:400 clamp(42px,7vw,82px)/0.98 Georgia,"Songti SC",serif;margin:0;text-shadow:0 8px 24px rgba(0,0,0,.55)}
        .open em{font-style:italic;font-weight:400;color:#FFE1A3;font-size:1.15em}
        .open button,.studio button,.show button{border:0;border-radius:999px;padding:12px 22px;background:#FFF5DF;color:#15193a}
        .open input{padding:12px;border-radius:10px;border:0;min-width:240px}
        .studio{position:relative;z-index:2;display:grid;grid-template-columns:minmax(0,1fr) 240px;gap:20px;max-width:900px;margin:24px auto;padding:0 16px}
        .studio canvas{width:min(100%,420px);aspect-ratio:1;background:rgba(8,13,28,.55);border-radius:12px;touch-action:none}
        .colors{display:flex;gap:8px;margin:12px 0}
        .colors button{width:28px;height:28px;padding:0;background:transparent}
        .colors i{display:block;width:20px;height:20px;border-radius:50%}
        .studio label{display:block;margin:12px 0}
        .studio .file{position:relative;overflow:hidden;display:inline-block;border-radius:999px;padding:10px 16px;background:#FFF5DF;color:#15193a}
        .studio .file input{position:absolute;inset:0;opacity:0}
        .show{position:relative;z-index:2;min-height:calc(100vh - 90px);display:flex;flex-direction:column;align-items:center;justify-content:flex-end;gap:12px;padding:16px 16px 28px}
        .show canvas{position:fixed;inset:0;width:100%;height:100%;background:transparent;pointer-events:none}
        .show button{position:relative;z-index:3}
        @media(max-width:720px){.studio{grid-template-columns:1fr}}
      `}</style>
    </div>
  );
};

export default FireworksPage;
