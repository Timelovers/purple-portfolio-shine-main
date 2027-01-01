import { FormEvent, useEffect, useMemo, useState } from "react";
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
const STICKERS = ["★", "♥", "☀", "✿", "♪", "☁", "✦"];
const STORE = "play-receipt-2026";

type Sticker = { id: string; mark: string; x: number; y: number };

const ReceiptPage = () => {
  const saved = loadJson<{ answers: Record<string, string>; stickers: Sticker[] }>(STORE, { answers: {}, stickers: [] });
  const [view, setView] = useState<"home" | "chat" | "print" | "out">("home");
  const [step, setStep] = useState(0);
  const [draft, setDraft] = useState("");
  const [answers, setAnswers] = useState<Record<string, string>>(saved.answers);
  const [stickers, setStickers] = useState<Sticker[]>(saved.stickers);
  const [picked, setPicked] = useState(STICKERS[0]);

  useEffect(() => {
    document.title = "年度小票";
  }, []);

  useEffect(() => {
    saveJson(STORE, { answers, stickers });
  }, [answers, stickers]);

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
        <p>希望你这一年过得很好 ♡</p>
        {stickers.map((s) => (
          <i key={s.id} style={{ left: `${s.x}%`, top: `${s.y}%` }}>
            {s.mark}
          </i>
        ))}
      </div>
    ),
    [answers, stickers],
  );

  const saveImage = () => {
    const canvas = document.createElement("canvas");
    canvas.width = 640;
    canvas.height = 1100;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, 640, 1100);
    ctx.fillStyle = "#1d4f91";
    ctx.font = "20px monospace";
    ctx.fillText("*** 年度回顾 ***", 180, 60);
    ctx.font = "bold 48px monospace";
    ctx.fillText("2026 WRAPPED", 150, 130);
    ctx.font = "18px monospace";
    ctx.fillText(`顾客：${answers.name || "你"}`, 48, 180);
    LINES.forEach((line, i) => {
      ctx.fillText(line.label || "", 48, 240 + i * 70);
      ctx.fillText(answers[line.k] || "—", 48, 268 + i * 70);
    });
    downloadDataUrl(canvas.toDataURL("image/png"), "2026-年度小票.png");
  };

  return (
    <div className="play-page receipt">
      <div className="play-top">
        <PlayBack />
      </div>
      {view === "home" && (
        <section className="home">
          <h1>
            <span>2026</span>
            <span>年度回顾</span>
          </h1>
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
            开始 →
          </button>
          <div className="folder">年度小票</div>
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
            <p>点小票贴上贴纸</p>
            <div className="tray">
              {STICKERS.map((s) => (
                <button key={s} type="button" className={picked === s ? "on" : ""} onClick={() => setPicked(s)}>
                  {s}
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
            onClick={(e) => {
              const rect = e.currentTarget.getBoundingClientRect();
              setStickers((prev) => [
                ...prev,
                { id: `${Date.now()}`, mark: picked, x: ((e.clientX - rect.left) / rect.width) * 100, y: ((e.clientY - rect.top) / rect.height) * 100 },
              ]);
            }}
          >
            {receipt}
          </div>
        </section>
      )}
      <style>{`
        .receipt{min-height:100vh;background:radial-gradient(circle at 20% 10%,#fff 0 16%,transparent 17%),linear-gradient(#d7ecff,#9ec9f5);color:#16375f;font-family:ui-monospace,Menlo,monospace}
        .home{min-height:100vh;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:72px 16px 180px}
        .home h1{margin:0;font-size:clamp(48px,10vw,92px);line-height:.9;color:#2f7de1}
        .home h1 span{display:block}
        .home button,.chat button,.out button{border:0;border-radius:10px;padding:10px 16px;background:#1d4f91;color:#fff}
        .folder{margin-top:36px;width:min(280px,80vw);height:120px;background:#7eb6ea;border-radius:12px 12px 4px 4px;display:grid;place-items:center;color:#fff;letter-spacing:.2em}
        .chat{display:grid;grid-template-columns:minmax(260px,360px) minmax(220px,300px);gap:24px;justify-content:center;padding:68px 16px 24px}
        .phone{background:#f4f7fb;border-radius:24px;overflow:hidden;min-height:520px;display:flex;flex-direction:column}
        .phone header{display:flex;gap:8px;align-items:center;padding:12px;background:#fff}
        .phone .log{flex:1;padding:16px}
        .phone form{display:flex;gap:8px;padding:12px}
        .phone input{flex:1;border:1px solid #c5d7ea;border-radius:999px;padding:10px 12px}
        .picks{display:flex;flex-wrap:wrap;gap:6px;margin-top:12px}
        .paper{position:relative;background:#fff;padding:18px 14px 24px;box-shadow:0 12px 24px rgba(20,50,90,.14);font-size:13px}
        .paper h2{text-align:center;margin:8px 0}
        .paper .row{display:flex;justify-content:space-between;gap:8px;border-bottom:1px dashed #9ec0e6;padding:8px 0}
        .paper i{position:absolute;transform:translate(-50%,-50%);font-style:normal;font-size:26px}
        .printing{min-height:100vh;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px}
        .printer{background:#d9e2ea;padding:10px 24px;border-radius:8px}
        .out{display:grid;grid-template-columns:220px minmax(240px,320px);gap:20px;justify-content:center;padding:68px 16px 24px}
        .out aside{display:flex;flex-direction:column;gap:8px}
        .tray{display:flex;flex-wrap:wrap;gap:6px}
        .tray button{background:#e8f2fc;color:#16375f}
        .tray button.on{outline:2px solid #1d4f91}
        @media(max-width:760px){.chat,.out{grid-template-columns:1fr}}
        @media print{.play-top,.out aside{display:none}}
      `}</style>
    </div>
  );
};

export default ReceiptPage;
