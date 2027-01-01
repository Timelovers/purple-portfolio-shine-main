import { useEffect, useMemo, useState } from "react";
import PlayBack from "@/components/play/PlayBack";
import "@/styles/play.css";

type Recipe = {
  name: string;
  tier: string;
  sell: number;
  batch: number;
  cost: number;
  base: number;
  kind: "bake" | "assemble";
};

const RECIPES: Recipe[] = [
  { name: "草莓奶油蛋糕", tier: "杰作", sell: 46, batch: 1, cost: 15, base: 90, kind: "bake" },
  { name: "丹麦酥", tier: "很难", sell: 12, batch: 6, cost: 8, base: 40, kind: "bake" },
  { name: "草莓抹茶蛋糕", tier: "杰作", sell: 50, batch: 1, cost: 20, base: 90, kind: "assemble" },
  { name: "布朗尼", tier: "难", sell: 8, batch: 6, cost: 4, base: 18, kind: "bake" },
  { name: "可颂", tier: "难", sell: 7, batch: 6, cost: 3, base: 18, kind: "bake" },
  { name: "柠檬塔", tier: "难", sell: 11, batch: 4, cost: 6, base: 18, kind: "bake" },
  { name: "酸种布里欧修", tier: "很难", sell: 18, batch: 1, cost: 4, base: 40, kind: "bake" },
  { name: "玫瑰可丽饼", tier: "很难", sell: 19, batch: 1, cost: 7, base: 40, kind: "bake" },
  { name: "肉桂卷", tier: "很难", sell: 10, batch: 6, cost: 5, base: 40, kind: "bake" },
  { name: "马卡龙", tier: "杰作", sell: 14, batch: 6, cost: 9, base: 90, kind: "bake" },
  { name: "提拉米苏", tier: "杰作", sell: 42, batch: 1, cost: 16, base: 90, kind: "assemble" },
  { name: "姜饼屋", tier: "杰作", sell: 30, batch: 1, cost: 12, base: 90, kind: "assemble" },
  { name: "司康", tier: "简单", sell: 6, batch: 6, cost: 3, base: 8, kind: "bake" },
  { name: "玛德琳", tier: "很难", sell: 9, batch: 6, cost: 5, base: 40, kind: "bake" },
  { name: "焦糖布丁", tier: "进阶", sell: 7, batch: 4, cost: 3, base: 12, kind: "bake" },
  { name: "苹果派", tier: "难", sell: 15, batch: 1, cost: 6, base: 18, kind: "bake" },
];

const SWEETS: Record<string, string> = {
  草莓奶油蛋糕: "🍰",
  丹麦酥: "🥐",
  草莓抹茶蛋糕: "🍵",
  布朗尼: "🍫",
  可颂: "🥐",
  柠檬塔: "🍋",
  酸种布里欧修: "🍞",
  玫瑰可丽饼: "🥞",
  肉桂卷: "🌀",
  马卡龙: "🍬",
  提拉米苏: "☕",
  姜饼屋: "🏠",
  司康: "🍪",
  玛德琳: "🧁",
  焦糖布丁: "🍮",
  苹果派: "🥧",
};

const OVEN = [
  { lv: 1, sp: 1, n: 1 },
  { lv: 2, sp: 1.5, n: 1 },
  { lv: 3, sp: 2, n: 2 },
  { lv: 4, sp: 2.25, n: 3 },
];
const BENCH = [...OVEN, { lv: 5, sp: 2.5, n: 3 }];
const HANDS = 8;
const EXTRA = 0.74;

function factor(table: { lv: number; sp: number; n: number }[], lv: number) {
  const u = table.find((v) => v.lv === lv) ?? table[0];
  return (1 + EXTRA * (u.n - 1)) / (u.sp * u.n);
}

const BakeryPage = () => {
  const [oven, setOven] = useState(3);
  const [bench, setBench] = useState(3);
  const [tab, setTab] = useState<"ph" | "roi">("ph");

  useEffect(() => {
    document.title = "烘焙收益表";
  }, []);

  const rows = useMemo(() => {
    const fo = factor(OVEN, oven);
    const fb = factor(BENCH, bench);
    return RECIPES.map((r) => {
      const time = r.base * (r.kind === "assemble" ? fb : fo) + HANDS;
      const revenue = r.sell * r.batch;
      const profit = revenue - r.cost;
      return { ...r, time, profit, ph: (profit / time) * 60, mult: r.cost > 0 ? revenue / r.cost : 0 };
    }).sort((a, b) => (tab === "ph" ? b.ph - a.ph : b.mult - a.mult));
  }, [oven, bench, tab]);

  const bestReturn = [...rows].sort((a, b) => b.mult - a.mult)[0];
  const cheap = [...rows].filter((r) => r.cost <= 8).sort((a, b) => b.ph - a.ph)[0];

  return (
    <div className="play-page bakery">
      <div className="play-top">
        <PlayBack />
      </div>
      <div className="frame">
        <div className="awning" />
        <h1>烘焙与收益</h1>
        <div className="cols">
          <aside>
            <button type="button" className={`cookie ${tab === "ph" ? "on" : ""}`} onClick={() => setTab("ph")}>
              每小时
              <br />
              利润
            </button>
            <button type="button" className={`heartbtn ${tab === "roi" ? "on" : ""}`} onClick={() => setTab("roi")}>
              最佳回报
            </button>
            <div className="panel">
              <div className="ph">我的烘焙坊</div>
              <label>
                烤箱等级
                <select value={oven} onChange={(e) => setOven(Number(e.target.value))}>
                  {OVEN.map((u) => (
                    <option key={u.lv} value={u.lv}>
                      {u.lv} 级
                    </option>
                  ))}
                </select>
              </label>
              <label>
                案台等级
                <select value={bench} onChange={(e) => setBench(Number(e.target.value))}>
                  {BENCH.map((u) => (
                    <option key={u.lv} value={u.lv}>
                      {u.lv} 级
                    </option>
                  ))}
                </select>
              </label>
            </div>
          </aside>
          <main>
            <div className="ph">{tab === "ph" ? "这一小时谁最赚钱" : "每花一块钱能拿回多少"}</div>
            <p>{tab === "ph" ? "按当前烤箱和案台等级，排出每小时利润。" : "便宜的配方回报倍数可能很高，但每小时赚得不一定最多。"}</p>
            <ol>
              {rows.map((r, i) => (
                <li key={r.name}>
                  <b>{i + 1}</b>
                  <div>
                    <strong>
                      <i className="sweet" aria-hidden="true">{SWEETS[r.name] ?? "🍪"}</i>
                      {r.name} <em>~ {r.tier} ~</em>
                    </strong>
                    <small>
                      一批利润 {r.profit.toFixed(0)} · 成本 {r.cost} · {Math.round(r.time)} 分钟 · {r.mult.toFixed(1)} 倍
                    </small>
                  </div>
                  <span>{tab === "ph" ? r.ph.toFixed(1) : `${r.mult.toFixed(1)}x`}</span>
                </li>
              ))}
            </ol>
          </main>
          <aside>
            <div className="heart">
              <small>{tab === "ph" ? "今日头牌" : "最高回报"}</small>
              <b>{rows[0].name}</b>
              <em>{tab === "ph" ? `${rows[0].ph.toFixed(1)} / 小时` : `${rows[0].mult.toFixed(1)}x`}</em>
            </div>
            <div className="pick">
              <small>最佳回报</small>
              <b>{bestReturn.name}</b>
            </div>
            <div className="pick">
              <small>低成本优选</small>
              <b>{cheap?.name}</b>
            </div>
          </aside>
        </div>
        <section className="top">
          <h2>前五名</h2>
          {rows.slice(0, 5).map((r) => (
            <div key={r.name}>
              <b>{r.name}</b>
              <em>{tab === "ph" ? r.ph.toFixed(1) : `${r.mult.toFixed(1)}x`}</em>
            </div>
          ))}
        </section>
      </div>
      <style>{`
        .bakery{min-height:100vh;color:#86695d;font-family:Georgia,"Songti SC",serif;padding:58px 12px 20px;background:linear-gradient(90deg,rgba(248,205,216,.45) 50%,transparent 50%),linear-gradient(rgba(248,205,216,.45) 50%,transparent 50%),#fffaf6;background-size:36px 36px}
        .frame{max-width:1120px;margin:0 auto;background:#f7efe8;border:1px solid #bd9f93;border-radius:16px;padding:12px;box-shadow:0 16px 28px rgba(120,70,60,.12)}
        .awning{height:78px;background:repeating-linear-gradient(90deg,#bd9f93 0 36px,#fff 36px 72px,#f8cdd8 72px 108px);border-radius:12px 12px 0 0;position:relative}
        .awning:after{content:"";position:absolute;left:0;right:0;bottom:-10px;height:18px;background:radial-gradient(circle at 18px 0,#f7efe8 10px,transparent 11px) 0 0/36px 18px}
        .bakery h1{text-align:center;margin:22px auto 14px;font-weight:400;font-size:42px;color:#b8998c;width:min(460px,90%);padding:16px 22px;border:3px dotted #e4cfc4;border-radius:28px;background:#fffaf4;box-shadow:inset 0 0 0 6px #fff6f8,0 6px 0 #f0ddd4}
        .cols{display:grid;grid-template-columns:200px 1fr 200px;gap:12px}
        .cols aside,.cols main{background:#fffaf4;border:2px solid #eadfd8;border-radius:6px;padding:10px}
        .cols aside button{display:block;width:100%;margin-bottom:10px;border:0;background:#f3d7b0;color:#86695d;padding:16px 12px}
        .cols aside button.cookie{border-radius:50%;aspect-ratio:1;background:
          radial-gradient(circle at 32% 30%,#6b3a24 0 5px,transparent 6px),
          radial-gradient(circle at 68% 38%,#6b3a24 0 4px,transparent 5px),
          radial-gradient(circle at 48% 68%,#6b3a24 0 5px,transparent 6px),
          radial-gradient(circle at 28% 62%,#6b3a24 0 3px,transparent 4px),
          #f3d7b0;
          box-shadow:inset 0 0 0 7px #e8c49a,0 5px 0 #d7b48a}
        .cols aside button.heartbtn{display:block;width:132px;height:118px;margin:8px auto 14px;padding:28px 18px 18px;background:#f4a8bc;color:#7a3d4c;clip-path:path("M66 108 C20 78 4 52 18 30 C30 12 52 16 66 36 C80 16 102 12 114 30 C128 52 112 78 66 108 Z");box-shadow:none;font-size:14px}
        .cols aside button.on{outline:2px solid #e996b0}
        .ph{background:#bd9f93;color:#fffaf4;padding:4px 8px;margin:-10px -10px 10px}
        .cols label{display:block;margin:8px 0}
        .cols select{width:100%;padding:6px;border:2px dashed #c9aea2;background:#fffdf6}
        .cols ol{list-style:none;padding:0;margin:8px 0 0;max-height:62vh;overflow:auto}
        .cols li{display:grid;grid-template-columns:28px 1fr auto;gap:8px;border:2px dashed #c9aea2;border-radius:5px;padding:8px;margin-bottom:8px;background:#fff}
        .cols li em{font-style:normal;color:#e48ba8;font-size:13px}
        .cols li span{color:#e996b0;font-size:24px}
        .sweet{display:inline-grid;place-items:center;width:26px;height:26px;margin-right:6px;border-radius:50%;background:#fff6f8;box-shadow:inset 0 0 0 1px #f0d0da;font-style:normal;font-size:15px;vertical-align:-6px}
        .heart,.pick{border:2px dashed #c9aea2;border-radius:18px;padding:12px;margin-bottom:8px;text-align:center;background:#fff6f8}
        .heart{border-radius:50% 50% 46% 46%;min-height:110px;display:flex;flex-direction:column;justify-content:center}
        .heart em,.top em{color:#e996b0;font-style:normal}
        .top{display:flex;gap:10px;flex-wrap:wrap;align-items:center;margin-top:12px;border:2px dashed #c9aea2;background:#fde9ef;padding:10px;border-radius:12px}
        .top h2{margin:0;font-weight:400;color:#b8998c}
        @media(max-width:860px){.cols{grid-template-columns:1fr}.cols ol{max-height:none}}
      `}</style>
    </div>
  );
};

export default BakeryPage;
