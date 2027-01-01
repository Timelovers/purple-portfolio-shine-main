import { ChangeEvent, PointerEvent, useEffect, useRef, useState } from "react";
import PlayBack from "@/components/play/PlayBack";
import { canvasPoint, playNoiseBurst, playTone } from "@/lib/playUtils";
import "@/styles/play.css";

type Stage = "open" | "draw" | "wish" | "show";

function clearSky(ctx: CanvasRenderingContext2D, w: number, h: number) {
  ctx.clearRect(0, 0, w, h);
}

type Spark = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  max: number;
  color: string;
  size: number;
  tx?: number;
  ty?: number;
  hold?: boolean;
  willow?: boolean;
  rocket?: boolean;
};

function burstAt(list: Spark[], cx: number, cy: number, count: number, colors: string[], speed: number, willow = false) {
  for (let i = 0; i < count; i += 1) {
    const a = (i / count) * Math.PI * 2 + (i % 3) * 0.08;
    const sp = speed * (0.35 + (i % 7) * 0.08);
    list.push({
      x: cx,
      y: cy,
      vx: Math.cos(a) * sp,
      vy: Math.sin(a) * sp * (willow ? 0.55 : 1),
      life: (willow ? 160 : 120) + (i % 5) * 10,
      max: (willow ? 160 : 120) + (i % 5) * 10,
      color: colors[i % colors.length],
      size: 2.4 + (i % 4) * 0.7,
      willow,
    });
  }
  for (let i = 0; i < 18; i += 1) {
    list.push({
      x: cx,
      y: cy,
      vx: (Math.random() - 0.5) * 1.4,
      vy: (Math.random() - 0.5) * 1.4,
      life: 40 + (i % 5) * 8,
      max: 70,
      color: "#fff6d8",
      size: 1.4,
    });
  }
}

function launchRocket(list: Spark[], x: number, targetY: number) {
  list.push({
    x,
    y: targetY + 220,
    vx: (Math.random() - 0.5) * 0.4,
    vy: -4.6,
    life: 70,
    max: 70,
    color: "#ffe1a3",
    size: 2.2,
    rocket: true,
    ty: targetY,
  });
}

function paintSparks(ctx: CanvasRenderingContext2D, sparks: Spark[], reflectY: number, time: number) {
  sparks.forEach((p) => {
    if (p.hold && p.tx !== undefined && p.ty !== undefined && p.life < p.max - 32) {
      p.x = p.tx;
      p.y = p.ty;
      p.vx = 0;
      p.vy = 0;
    } else {
      p.x += p.vx;
      p.y += p.vy;
      p.vy += p.rocket ? 0.02 : p.willow ? 0.028 : 0.016;
      p.vx *= 0.986;
      p.vy *= p.rocket ? 1 : 0.986;
    }
    if (!(p.hold && p.life < p.max - 32)) p.life -= 1;
    const alpha = p.hold && p.life < p.max - 32 ? 0.92 : Math.max(0, p.life / p.max);
    const trail = p.rocket ? 14 : p.willow ? 10 : 7;
    ctx.globalAlpha = alpha;
    ctx.strokeStyle = p.color;
    ctx.lineWidth = p.size;
    ctx.shadowColor = p.color;
    ctx.shadowBlur = p.rocket ? 16 : 12;
    ctx.beginPath();
    ctx.moveTo(p.x, p.y);
    ctx.lineTo(p.x - p.vx * trail, p.y - p.vy * trail);
    ctx.stroke();
    ctx.fillStyle = "#fff8e8";
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size * 0.5, 0, Math.PI * 2);
    ctx.fill();
    if (p.y < reflectY) {
      const wave = Math.sin(time / 160 + p.x / 22) * 8;
      const ry = reflectY + (reflectY - p.y) * 0.22;
      ctx.globalAlpha = alpha * 0.42;
      ctx.shadowBlur = 8;
      ctx.beginPath();
      ctx.moveTo(p.x + wave, ry);
      ctx.lineTo(p.x + wave - p.vx * 6, ry + 5);
      ctx.stroke();
      ctx.globalAlpha = alpha * 0.16;
      ctx.beginPath();
      ctx.ellipse(p.x + wave, ry + 2, 10 + p.size, 2.2, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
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
      launchRocket(sparks, canvas.width * 0.28, canvas.height * 0.22);
      launchRocket(sparks, canvas.width * 0.72, canvas.height * 0.18);
      burstAt(sparks, canvas.width * 0.28, canvas.height * 0.22, 96, colors, 3.2);
      burstAt(sparks, canvas.width * 0.72, canvas.height * 0.18, 88, colors, 3, true);
      burstAt(sparks, canvas.width * 0.5, canvas.height * 0.28, 64, colors, 2.4);
    };
    burst();
    let t = 0;
    const tick = () => {
      t += 16;
      clearSky(ctx, canvas.width, canvas.height);
      paintSparks(ctx, sparks, canvas.height * 0.74, t);
      for (let i = sparks.length - 1; i >= 0; i -= 1) {
        const spark = sparks[i];
        if (spark.rocket && spark.ty !== undefined && spark.y <= spark.ty) {
          burstAt(sparks, spark.x, spark.y, 70, colors, 2.6, i % 2 === 0);
          sparks.splice(i, 1);
        } else if (spark.life <= 0) sparks.splice(i, 1);
      }
      if (sparks.length < 18) burst();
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
      launchRocket(particles, sky.width * 0.22, sky.height * 0.22);
      launchRocket(particles, sky.width * 0.78, sky.height * 0.18);
      burstAt(particles, sky.width * 0.22, sky.height * 0.22, 100, colors, 2.8);
      burstAt(particles, sky.width * 0.78, sky.height * 0.18, 92, colors, 2.6, true);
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
    let t = 0;
    const tick = () => {
      t += 16;
      clearSky(ctx, sky.width, sky.height);
      paintSparks(ctx, particles, sky.height * 0.74, t);
      for (let i = particles.length - 1; i >= 0; i -= 1) {
        const spark = particles[i];
        if (spark.rocket && spark.ty !== undefined && spark.y <= spark.ty) {
          burstAt(particles, spark.x, spark.y, 64, colors, 2.5, true);
          particles.splice(i, 1);
        } else if (spark.life <= 0 && !spark.hold) particles.splice(i, 1);
      }
      ctx.fillStyle = "#FFF5DF";
      ctx.font = '42px "Ma Shan Zheng", "Noto Serif SC", serif';
      ctx.textAlign = "center";
      ctx.shadowColor = "rgba(255,236,190,.55)";
      ctx.shadowBlur = 16;
      ctx.fillText(wish, sky.width / 2, sky.height * 0.52);
      if (particles.filter((p) => !p.hold).length < 36) {
        launchRocket(particles, sky.width * 0.2, sky.height * 0.2);
        burstAt(particles, sky.width * 0.8, sky.height * 0.18, 64, colors, 2.2, true);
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
      <div className="film-grain" aria-hidden="true" />
      <div className="play-top">
        <PlayBack tone="film" />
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
        .fireworks{min-height:100vh;background:#080D1C;color:#FFF5DF;font-family:"Noto Serif SC","Songti SC",serif;position:relative}
        .fireworks-bg{position:fixed;inset:0;width:100%;height:100%;object-fit:cover;z-index:0}
        .fireworks nav{display:flex;justify-content:center;gap:18px;padding:58px 16px 0;position:relative;z-index:4}
        .fireworks nav button{background:none;border:0;color:#e7e2d4;font-family:inherit;letter-spacing:.16em}
        .fireworks nav button[aria-current]{color:#FFF5DF;box-shadow:0 1px 0 #FFE1A3}
        .open{min-height:calc(100vh - 90px);position:relative;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;gap:16px;padding:24px;overflow:hidden;z-index:2}
        .open canvas{position:absolute;inset:0;width:100%;height:100%}
        .open .copy,.open.wish h1,.open.wish input,.open.wish button{position:relative;z-index:2}
        .open h1{font:400 clamp(40px,6.4vw,76px)/1.05 "Noto Serif SC",serif;margin:0;letter-spacing:.28em;text-shadow:0 8px 24px rgba(0,0,0,.55)}
        .open em{font-family:"Ma Shan Zheng",cursive;font-style:normal;font-weight:400;color:#FFE1A3;font-size:1.45em;letter-spacing:.08em;text-shadow:0 0 22px rgba(255,214,140,.75)}
        .open button,.show button{border:0;border-bottom:1px solid #FFE1A3;border-radius:0;padding:6px 2px;background:transparent;color:#FFE1A3;font-family:"Noto Serif SC",serif;letter-spacing:.22em;text-shadow:0 0 14px rgba(255,214,140,.45)}
        .studio button{border:1px solid rgba(255,225,163,.55);border-radius:0;padding:10px 18px;background:transparent;color:#FFE1A3;font-family:"Noto Serif SC",serif;letter-spacing:.16em}
        .open input{padding:12px;border:0;border-bottom:1px solid #FFE1A3;background:transparent;color:#FFF5DF;min-width:240px;font-family:"Ma Shan Zheng",cursive;font-size:28px;text-align:center}
        .studio{position:relative;z-index:2;display:grid;grid-template-columns:minmax(0,1fr) 240px;gap:20px;max-width:900px;margin:24px auto;padding:0 16px}
        .studio canvas{width:min(100%,420px);aspect-ratio:1;background:rgba(8,13,28,.55);border:1px solid rgba(255,245,223,.28);touch-action:none}
        .colors{display:flex;gap:8px;margin:12px 0}
        .colors button{width:28px;height:28px;padding:0;background:transparent}
        .colors i{display:block;width:20px;height:20px;border-radius:50%}
        .studio label{display:block;margin:12px 0}
        .studio .file{position:relative;overflow:hidden;display:inline-block;border:0;border-bottom:1px solid #FFE1A3;padding:8px 2px;background:transparent;color:#FFE1A3}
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
