import { FormEvent, PointerEvent, useEffect, useMemo, useRef, useState } from "react";
import PlayBack from "@/components/play/PlayBack";
import { downloadDataUrl, loadJson, saveJson } from "@/lib/playUtils";
import "@/styles/play.css";

const STEPS = [
  { k: "name", q: "先写下你的名字？", ph: "你的名字" },
  { k: "handle", q: "你的账号是？", ph: "@账号" },
  { k: "song", label: "年度单曲", q: "这一年的那首歌？", ph: "夜里循环的那首" },
  { k: "food", label: "年度食物", q: "停不下来的食物？", ph: "麻辣烫" },
  { k: "drink", label: "年度饮料", q: "最爱的饮料？", ph: "热可可" },
  { k: "memory", label: "最爱回忆", q: "这一年最喜欢的回忆？", ph: "海边的傍晚" },
  { k: "win", label: "最大胜利", q: "这一年最大的胜利？", ph: "做成了一件事" },
  { k: "loss", label: "最大失落", q: "最大的失落？", ph: "弄丢了耳机" },
  { k: "word", label: "2026 是", q: "用一句话形容 2026。", ph: "乱糟糟但可爱" },
  { k: "next", label: "2027 目标", q: "2027 想多要一点什么？", ph: "支线任务" },
  { k: "rating", label: "年度评分", q: "给这一年打个分。", ph: "8/10", picks: ["6/10", "7/10", "8/10", "9/10", "10/10"] },
] as const;

const LINES = STEPS.filter((s) => "label" in s);
const STICKERS = ["star", "cat", "cocoa", "bow", "flower", "note", "spark", "heart", "moon"] as const;
type StickerId = (typeof STICKERS)[number];
const STORE = "play-receipt-2026";
const BAYER = [
  [0, 8, 2, 10],
  [12, 4, 14, 6],
  [3, 11, 1, 9],
  [15, 7, 13, 5],
];

type Sticker = { id: string; mark: StickerId; x: number; y: number; rot: number };

function StickerArt({ mark }: { mark: StickerId }) {
  if (mark === "star") {
    return (
      <svg viewBox="0 0 40 40" aria-hidden="true">
        <path d="M20 3 L24 15 L37 15 L27 23 L31 36 L20 28 L9 36 L13 23 L3 15 L16 15 Z" fill="#f0b429" stroke="#8a5a12" strokeWidth="1.4" />
      </svg>
    );
  }
  if (mark === "cat") {
    return (
      <svg viewBox="0 0 40 40" aria-hidden="true">
        <path d="M8 16 L12 6 L18 14 L22 14 L28 6 L32 16 C34 28 28 34 20 34 C12 34 6 28 8 16 Z" fill="#f0a15a" stroke="#6a3b1c" strokeWidth="1.4" />
        <circle cx="15" cy="22" r="1.6" fill="#3b2a22" />
        <circle cx="25" cy="22" r="1.6" fill="#3b2a22" />
      </svg>
    );
  }
  if (mark === "cocoa") {
    return (
      <svg viewBox="0 0 40 40" aria-hidden="true">
        <rect x="10" y="14" width="18" height="16" rx="3" fill="#c46b4a" stroke="#6a3b1c" />
        <path d="M28 18 H33 A4 4 0 0 1 33 28 H28" fill="none" stroke="#6a3b1c" strokeWidth="1.6" />
        <path d="M14 10 Q16 6 18 10 M20 9 Q22 5 24 9" fill="none" stroke="#8aa0b8" strokeWidth="1.4" />
      </svg>
    );
  }
  if (mark === "bow") {
    return (
      <svg viewBox="0 0 40 40" aria-hidden="true">
        <path d="M20 20 L6 10 V30 Z M20 20 L34 10 V30 Z" fill="#e36b8a" stroke="#8a3048" strokeWidth="1.2" />
        <circle cx="20" cy="20" r="4" fill="#f2c14e" />
      </svg>
    );
  }
  if (mark === "flower") {
    return (
      <svg viewBox="0 0 40 40" aria-hidden="true">
        <circle cx="20" cy="12" r="6" fill="#f0b4c8" />
        <circle cx="28" cy="20" r="6" fill="#f0b4c8" />
        <circle cx="20" cy="28" r="6" fill="#f0b4c8" />
        <circle cx="12" cy="20" r="6" fill="#f0b4c8" />
        <circle cx="20" cy="20" r="4" fill="#f0b429" />
      </svg>
    );
  }
  if (mark === "note") {
    return (
      <svg viewBox="0 0 40 40" aria-hidden="true">
        <path d="M16 28 A5 4 0 1 1 16 27 V10 L30 7 V24" fill="none" stroke="#3d7ea6" strokeWidth="2.4" />
        <ellipse cx="27" cy="26" rx="5" ry="4" fill="#3d7ea6" />
      </svg>
    );
  }
  if (mark === "spark") {
    return (
      <svg viewBox="0 0 40 40" aria-hidden="true">
        <path d="M20 4 L23 16 L36 20 L23 24 L20 36 L17 24 L4 20 L17 16 Z" fill="#7a5ad6" />
      </svg>
    );
  }
  if (mark === "moon") {
    return (
      <svg viewBox="0 0 40 40" aria-hidden="true">
        <path d="M24 6 A14 14 0 1 0 24 34 A11 11 0 1 1 24 6 Z" fill="#f2c14e" stroke="#8a5a12" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 40 40" aria-hidden="true">
      <path d="M20 34 C8 24 6 14 14 10 C18 8 20 12 20 12 C20 12 22 8 26 10 C34 14 32 24 20 34 Z" fill="#e36b7a" stroke="#8a3048" />
    </svg>
  );
}

function paintSky(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const w = canvas.width;
  const h = canvas.height;
  const img = ctx.createImageData(w, h);
  const clouds = [
    [0.18, 0.16, 0.16],
    [0.34, 0.22, 0.12],
    [0.72, 0.14, 0.18],
    [0.86, 0.24, 0.12],
    [0.5, 0.78, 0.2],
  ];
  for (let y = 0; y < h; y += 1) {
    for (let x = 0; x < w; x += 1) {
      const nx = x / w;
      const ny = y / h;
      const inCloud = clouds.some(([cx, cy, r]) => (nx - cx) ** 2 / (r * r) + (ny - cy) ** 2 / ((r * 0.55) ** 2) < 1);
      const edge = x < 10 || y < 10 || x > w - 11 || y > h - 11;
      const level = edge || inCloud ? 0.86 : 0.28 + ny * 0.18;
      const threshold = BAYER[y % 4][x % 4] / 16;
      const on = level > threshold;
      const i = (y * w + x) * 4;
      img.data[i] = on ? 236 : 142;
      img.data[i + 1] = on ? 246 : 196;
      img.data[i + 2] = on ? 255 : 236;
      img.data[i + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
}

const ReceiptPage = () => {
  const skyRef = useRef<HTMLCanvasElement>(null);
  const saved = loadJson<{ answers: Record<string, string>; stickers: Sticker[] }>(STORE, { answers: {}, stickers: [] });
  const [view, setView] = useState<"home" | "chat" | "print" | "out">("home");
  const [step, setStep] = useState(0);
  const [draft, setDraft] = useState("");
  const [answers, setAnswers] = useState<Record<string, string>>(saved.answers);
  const [stickers, setStickers] = useState<Sticker[]>(saved.stickers);
  const [picked, setPicked] = useState<StickerId>(STICKERS[0]);
  const dragId = useRef<string | null>(null);

  useEffect(() => {
    document.title = "年度小票";
  }, []);

  useEffect(() => {
    saveJson(STORE, { answers, stickers });
  }, [answers, stickers]);

  useEffect(() => {
    const canvas = skyRef.current;
    if (!canvas) return;
    const fit = () => {
      canvas.width = Math.max(320, Math.floor(window.innerWidth / 3));
      canvas.height = Math.max(240, Math.floor(window.innerHeight / 3));
      paintSky(canvas);
    };
    fit();
    window.addEventListener("resize", fit);
    return () => window.removeEventListener("resize", fit);
  }, [view]);

  const filled = LINES.filter((line) => answers[line.k]).length;
  const current = STEPS[step];

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const value = draft.trim();
    if (!value) return;
    const next = { ...answers, [current.k]: value };
    setAnswers(next);
    setDraft("");
    if (step + 1 >= STEPS.length) {
      setView("print");
      window.setTimeout(() => setView("out"), 1400);
    } else {
      setStep(step + 1);
    }
  };

  const place = (x: number, y: number) => {
    setStickers((prev) => [...prev, { id: `${Date.now()}`, mark: picked, x, y, rot: Math.round(Math.random() * 28 - 14) }]);
  };

  const receipt = useMemo(
    () => (
      <div className="paper">
        <div>*** 年度回顾 ***</div>
        <h2>
          2026
          <br />
          WRAPPED
        </h2>
        <div>1月1日 — 12月31日 2026</div>
        <div>顾客：{(answers.name || "你").toUpperCase()}</div>
        {answers.handle && <div>{answers.handle}</div>}
        <hr />
        {LINES.map((line) => (
          <div key={line.k} className="row">
            <span>{line.label}</span>
            <b>{answers[line.k] || "—"}</b>
          </div>
        ))}
        <hr />
        <p>希望你这一年过得很好</p>
        {stickers.map((s) => (
          <i
            key={s.id}
            style={{ left: `${s.x}%`, top: `${s.y}%`, transform: `translate(-50%,-50%) rotate(${s.rot}deg)` }}
            onPointerDown={(e) => {
              e.stopPropagation();
              dragId.current = s.id;
              e.currentTarget.setPointerCapture(e.pointerId);
            }}
          >
            <StickerArt mark={s.mark} />
          </i>
        ))}
      </div>
    ),
    [answers, stickers],
  );

  const saveImage = () => {
    const canvas = document.createElement("canvas");
    canvas.width = 720;
    canvas.height = 1280;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.fillStyle = "#fffef9";
    ctx.fillRect(0, 0, 720, 1280);
    ctx.fillStyle = "#1d4f91";
    ctx.font = "22px 'JetBrains Mono', monospace";
    ctx.fillText("*** 年度回顾 ***", 210, 70);
    ctx.font = "700 42px Silkscreen, monospace";
    ctx.fillText("2026", 270, 140);
    ctx.fillText("WRAPPED", 210, 190);
    ctx.font = "18px 'JetBrains Mono', monospace";
    ctx.fillText(`顾客：${answers.name || "你"}`, 56, 240);
    LINES.forEach((line, i) => {
      ctx.fillText(line.label || "", 56, 300 + i * 78);
      ctx.fillText(answers[line.k] || "—", 360, 300 + i * 78);
    });
    stickers.forEach((s) => {
      ctx.save();
      ctx.translate((s.x / 100) * 720, (s.y / 100) * 1280);
      ctx.rotate((s.rot * Math.PI) / 180);
      ctx.lineWidth = 2;
      if (s.mark === "heart") {
        ctx.fillStyle = "#e36b7a";
        ctx.beginPath();
        ctx.moveTo(0, 12);
        ctx.bezierCurveTo(-18, -2, -10, -16, 0, -6);
        ctx.bezierCurveTo(10, -16, 18, -2, 0, 12);
        ctx.fill();
      } else if (s.mark === "star" || s.mark === "spark") {
        ctx.fillStyle = s.mark === "star" ? "#f0b429" : "#7a5ad6";
        ctx.beginPath();
        for (let i = 0; i < 5; i += 1) {
          const a = -Math.PI / 2 + (i * 2 * Math.PI) / 5;
          const b = a + Math.PI / 5;
          ctx.lineTo(Math.cos(a) * 16, Math.sin(a) * 16);
          ctx.lineTo(Math.cos(b) * 7, Math.sin(b) * 7);
        }
        ctx.closePath();
        ctx.fill();
      } else if (s.mark === "cat") {
        ctx.fillStyle = "#f0a15a";
        ctx.beginPath();
        ctx.ellipse(0, 2, 14, 12, 0, 0, Math.PI * 2);
        ctx.fill();
      } else if (s.mark === "cocoa") {
        ctx.fillStyle = "#c46b4a";
        ctx.fillRect(-12, -8, 22, 18);
      } else if (s.mark === "bow") {
        ctx.fillStyle = "#e36b8a";
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(-16, -10);
        ctx.lineTo(-16, 10);
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(16, -10);
        ctx.lineTo(16, 10);
        ctx.fill();
      } else if (s.mark === "flower") {
        ctx.fillStyle = "#f0b4c8";
        ctx.beginPath();
        ctx.arc(0, 0, 14, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#f0b429";
        ctx.beginPath();
        ctx.arc(0, 0, 5, 0, Math.PI * 2);
        ctx.fill();
      } else if (s.mark === "moon") {
        ctx.fillStyle = "#f2c14e";
        ctx.beginPath();
        ctx.arc(0, 0, 14, 0.4, Math.PI * 1.7);
        ctx.fill();
      } else {
        ctx.strokeStyle = "#3d7ea6";
        ctx.beginPath();
        ctx.moveTo(-4, 10);
        ctx.lineTo(-4, -12);
        ctx.lineTo(12, -16);
        ctx.stroke();
      }
      ctx.restore();
    });
    downloadDataUrl(canvas.toDataURL("image/png"), "2026-年度小票.png");
  };

  const onStagePointer = (e: PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    if (dragId.current) {
      const id = dragId.current;
      setStickers((prev) => prev.map((s) => (s.id === id ? { ...s, x, y } : s)));
      return;
    }
    if (e.type === "pointerdown") place(x, y);
  };

  return (
    <div className="play-page receipt">
      <canvas ref={skyRef} className="receipt-sky" aria-hidden="true" />
      <div className="paper-grain" aria-hidden="true" />
      <div className="paper-grain" aria-hidden="true" />
      <div className="play-top">
        <PlayBack tone="pixel" />
      </div>
      {view === "home" && (
        <section className="home">
          <h1>
            <span>2026</span>
            <span>WRAPPED</span>
          </h1>
          <p className="cn">年度回顾</p>
          <p>
            把 2026 做成一张小票。
            <br />
            再贴上贴纸。
          </p>
          <button
            type="button"
            onClick={() => {
              setView("chat");
              setStep(0);
            }}
          >
            开始
          </button>
          <div className="folder-wrap">
            <div className="receipts">
              <i>2026</i>
              <i>2026</i>
              <i>2026</i>
            </div>
            <div className="folder">
              <span className="clip" />
              YEARLY RECEIPT
            </div>
          </div>
        </section>
      )}
      {view === "chat" && (
        <section className="chat">
          <div className="phone">
            <header>
              <button type="button" onClick={() => setView("home")}>
                ←
              </button>
              <b>年度小票</b>
              <small>2026 · {filled} / 9 行</small>
            </header>
            <div className="log">
              <p>{current.q}</p>
              {"picks" in current && current.picks && (
                <div className="picks">
                  {current.picks.map((p) => (
                    <button key={p} type="button" onClick={() => setDraft(p)}>
                      {p}
                    </button>
                  ))}
                </div>
              )}
            </div>
            <form onSubmit={submit}>
              <input value={draft} maxLength={32} placeholder={current.ph} onChange={(e) => setDraft(e.target.value)} />
              <button type="submit">发送</button>
            </form>
          </div>
          <div className="live">{receipt}</div>
        </section>
      )}
      {view === "print" && (
        <section className="printing">
          <div className="printer">正在打印…</div>
          {receipt}
        </section>
      )}
      {view === "out" && (
        <section className="out">
          <aside>
            <b>装饰</b>
            <p>点小票贴上贴纸，也可以拖动</p>
            <div className="tray">
              {STICKERS.map((s) => (
                <button key={s} type="button" className={picked === s ? "on" : ""} onClick={() => setPicked(s)} aria-label={s}>
                  <StickerArt mark={s} />
                </button>
              ))}
            </div>
            <button type="button" onClick={() => setView("chat")}>
              修改回答
            </button>
            <button type="button" onClick={saveImage}>
              保存图片
            </button>
            <button type="button" onClick={() => window.print()}>
              打印
            </button>
          </aside>
          <div
            className="stage"
            onPointerDown={onStagePointer}
            onPointerMove={(e) => {
              if (dragId.current) onStagePointer(e);
            }}
            onPointerUp={() => {
              dragId.current = null;
            }}
          >
            {receipt}
          </div>
        </section>
      )}
      <style>{`
        .receipt{min-height:100vh;color:#16375f;font-family:"JetBrains Mono",ui-monospace,monospace;position:relative}
        .receipt-sky{position:fixed;inset:0;width:100%;height:100%;image-rendering:pixelated;z-index:0}
        .receipt .play-top,.receipt .home,.receipt .chat,.receipt .printing,.receipt .out{position:relative;z-index:1}
        .home{min-height:100vh;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:72px 16px 40px}
        .home h1,.home .cn,.home p,.home button{background:rgba(255,252,246,.78);padding-left:12px;padding-right:12px}
        .home h1{padding-top:8px}
        .home button{padding:10px 16px}
        .home h1{margin:0;font-size:clamp(42px,8vw,78px);line-height:.9;color:#1d4f91;font-family:"Silkscreen",monospace;letter-spacing:.04em}
        .home h1 span{display:block}
        .home .cn{font-family:"ZCOOL KuaiLe","Noto Serif SC",cursive;font-size:28px;margin:8px 0 0;color:#1d4f91}
        .home p,.home button,.folder-wrap{position:relative}
        .home button,.chat button,.out button{border-radius:2px;padding:10px 16px;background:#eaf5ff;color:#1d4f91;border:2px solid #1d4f91;font-family:"JetBrains Mono",monospace}
        .folder-wrap{margin-top:28px;width:min(420px,88vw);position:relative;height:230px}
        .receipts{position:absolute;left:50%;bottom:86px;transform:translateX(-50%);display:flex;gap:8px}
        .receipts i{width:92px;height:120px;background:#fffef9;box-shadow:0 8px 16px rgba(20,50,90,.16);font-style:normal;color:#2f7de1;padding-top:16px;font-family:"Silkscreen",monospace;clip-path:polygon(0 0,100% 0,100% 92%,92% 100%,84% 92%,76% 100%,68% 92%,60% 100%,52% 92%,44% 100%,36% 92%,28% 100%,20% 92%,12% 100%,4% 92%,0 100%)}
        .receipts i:nth-child(1){transform:rotate(-9deg)}
        .receipts i:nth-child(2){transform:translateY(-12px) rotate(2deg);background:#fff7fb;color:#d46b86}
        .receipts i:nth-child(3){transform:rotate(8deg)}
        .folder{position:absolute;left:0;right:0;bottom:0;height:128px;background:linear-gradient(#9ec9f5,#6eaddf);border-radius:8px 8px 4px 4px;color:#eaf5ff;letter-spacing:.18em;display:grid;place-items:center;box-shadow:0 14px 0 #5b97c8,0 18px 22px rgba(20,50,90,.18);font-family:"Silkscreen",monospace;font-size:12px}
        .folder .clip{position:absolute;left:34px;top:-28px;width:22px;height:54px;border:4px solid #d5dee6;border-bottom-color:#9aa8b4;border-radius:12px;background:linear-gradient(90deg,#f4f7fa,#b7c3ce 40%,#eef3f7);box-shadow:2px 3px 0 rgba(40,60,80,.2)}
        .chat{display:grid;grid-template-columns:minmax(260px,360px) minmax(220px,300px);gap:24px;justify-content:center;padding:68px 16px 24px}
        .phone{background:#f4f7fb;border:2px solid #1d4f91;overflow:hidden;min-height:520px;display:flex;flex-direction:column}
        .phone header{display:flex;gap:8px;align-items:center;padding:12px;background:#fff}
        .phone .log{flex:1;padding:16px;font-family:"Noto Serif SC",serif}
        .phone form{display:flex;gap:8px;padding:12px}
        .phone input{flex:1;border:2px solid #9ec9f5;padding:10px 12px;font-family:"JetBrains Mono",monospace}
        .picks{display:flex;flex-wrap:wrap;gap:6px;margin-top:12px}
        .paper{position:relative;background:linear-gradient(#fffef9,#fff);padding:18px 14px 28px;box-shadow:0 12px 24px rgba(20,50,90,.14);font-size:13px;font-family:"JetBrains Mono",monospace;clip-path:polygon(0 0,100% 0,100% calc(100% - 10px),96% 100%,92% calc(100% - 10px),88% 100%,84% calc(100% - 10px),80% 100%,76% calc(100% - 10px),72% 100%,68% calc(100% - 10px),64% 100%,60% calc(100% - 10px),56% 100%,52% calc(100% - 10px),48% 100%,44% calc(100% - 10px),40% 100%,36% calc(100% - 10px),32% 100%,28% calc(100% - 10px),24% 100%,20% calc(100% - 10px),16% 100%,12% calc(100% - 10px),8% 100%,4% calc(100% - 10px),0 100%)}
        .paper h2{text-align:center;margin:8px 0;font-family:"Silkscreen",monospace;font-weight:700}
        .paper .row{display:flex;justify-content:space-between;gap:8px;border-bottom:1px dashed #9ec0e6;padding:8px 0}
        .paper i{position:absolute;width:36px;height:36px;font-style:normal;cursor:grab}
        .paper i svg,.tray svg{width:100%;height:100%;display:block}
        .tray button{width:42px;height:42px;padding:4px;background:#fff}
        .tray button.on{outline:2px solid #1d4f91}
        .printing{min-height:100vh;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px}
        .printer{background:#d9e2ea;padding:10px 24px;border:2px solid #1d4f91}
        .out{display:grid;grid-template-columns:220px minmax(240px,320px);gap:20px;justify-content:center;padding:68px 16px 24px}
        .out aside{display:flex;flex-direction:column;gap:8px;font-family:"Noto Serif SC",serif}
        .tray{display:flex;flex-wrap:wrap;gap:6px}
        .stage{touch-action:none}
        @media(max-width:760px){.chat,.out{grid-template-columns:1fr}}
        @media print{.play-top,.out aside,.receipt-sky{display:none}}
      `}</style>
    </div>
  );
};

export default ReceiptPage;
