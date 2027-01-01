import { ChangeEvent, PointerEvent, useEffect, useRef, useState } from "react";
import PlayBack from "@/components/play/PlayBack";
import { canvasPoint, playNoiseBurst, playTone } from "@/lib/playUtils";
import "@/styles/play.css";

type Stage = "open" | "draw" | "wish" | "show";

const FireworksPage = () => {
  const skyRef = useRef<HTMLCanvasElement>(null);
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
    const particles: { x: number; y: number; vx: number; vy: number; life: number; color: string }[] = [];
    const startShow = () => {
      const sample = art.getContext("2d")?.getImageData(0, 0, art.width, art.height).data;
      if (sample) {
        for (let y = 0; y < art.height; y += 7) {
          for (let x = 0; x < art.width; x += 7) {
            const i = (y * art.width + x) * 4;
            if (sample[i] + sample[i + 1] + sample[i + 2] > 90) {
              particles.push({
                x: sky.width / 2,
                y: sky.height * 0.7,
                vx: (sky.width * 0.3 + (x / art.width) * sky.width * 0.4 - sky.width / 2) / 36,
                vy: (sky.height * 0.16 + (y / art.height) * sky.height * 0.28 - sky.height * 0.7) / 36,
                life: 90,
                color: `rgb(${sample[i]},${sample[i + 1]},${sample[i + 2]})`,
              });
            }
          }
        }
      }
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
      ctx.fillStyle = "rgba(8,13,28,.28)";
      ctx.fillRect(0, 0, sky.width, sky.height);
      ctx.fillStyle = "#10182c";
      ctx.fillRect(0, sky.height * 0.64, sky.width, sky.height * 0.16);
      for (let i = 0; i < 16; i += 1) {
        const bh = 36 + ((i * 19) % 70);
        ctx.fillStyle = "#1a2744";
        ctx.fillRect(i * 60, sky.height * 0.64 - bh, 34, bh);
      }
      ctx.fillStyle = "#0c1424";
      ctx.fillRect(0, sky.height * 0.8, sky.width, sky.height * 0.2);
      particles.forEach((p) => {
        p.x += p.vx;
        p.y += p.vy;
        p.life -= 1;
        ctx.fillStyle = p.color;
        ctx.fillRect(p.x, p.y, 3, 3);
      });
      ctx.fillStyle = "#FFF5DF";
      ctx.font = "36px Georgia, serif";
      ctx.textAlign = "center";
      ctx.fillText(wish, sky.width / 2, sky.height * 0.2);
      raf = requestAnimationFrame(tick);
    };
    ctx.fillStyle = "#080D1C";
    ctx.fillRect(0, 0, sky.width, sky.height);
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
          <h1>
            你值得一场
            <br />
            <em>烟花</em>
          </h1>
          <p>画一场烟花，配上声音，把愿望写进夜空。</p>
          <button type="button" onClick={() => setStage("draw")}>
            做一场烟花
          </button>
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
            <label>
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
        <section className="open">
          <h1>写下你的愿望</h1>
          <input value={wish} maxLength={18} onChange={(e) => setWish(e.target.value)} />
          <button type="button" onClick={() => setStage("show")}>
            放到夜空里
          </button>
        </section>
      )}
      {stage === "show" && (
        <section className="show">
          <canvas ref={skyRef} width={960} height={540} />
          <button type="button" onClick={() => setStage("open")}>
            再做一场
          </button>
        </section>
      )}
      <style>{`
        .fireworks{min-height:100vh;background:#080D1C;color:#FFF5DF;font-family:"Be Vietnam Pro",system-ui,sans-serif}
        .fireworks nav{display:flex;justify-content:center;gap:18px;padding:58px 16px 0}
        .fireworks nav button{background:none;border:0;color:#c9cbe4}
        .fireworks nav button[aria-current]{color:#FFF5DF}
        .open{min-height:70vh;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;gap:16px;padding:24px}
        .open h1{font:300 clamp(36px,6vw,64px)/1.05 Georgia,"Songti SC",serif;margin:0}
        .open em{font-style:italic;color:#FFE1A3}
        .open button,.studio button,.show button{border:0;border-radius:999px;padding:12px 22px;background:#FFF5DF;color:#15193a}
        .open input{padding:12px;border-radius:10px;border:0;min-width:240px}
        .studio{display:grid;grid-template-columns:minmax(0,1fr) 240px;gap:20px;max-width:900px;margin:24px auto;padding:0 16px}
        .studio canvas{width:min(100%,420px);aspect-ratio:1;background:#10182c;border-radius:12px;touch-action:none}
        .colors{display:flex;gap:8px;margin:12px 0}
        .colors button{width:28px;height:28px;padding:0;background:transparent}
        .colors i{display:block;width:20px;height:20px;border-radius:50%}
        .studio label{display:block;margin:12px 0}
        .show{display:flex;flex-direction:column;align-items:center;gap:12px;padding:16px}
        .show canvas{width:min(960px,100%);height:auto}
        @media(max-width:720px){.studio{grid-template-columns:1fr}}
      `}</style>
    </div>
  );
};

export default FireworksPage;
