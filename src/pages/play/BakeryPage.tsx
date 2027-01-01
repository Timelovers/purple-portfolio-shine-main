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
            <button type="button" className={tab === "ph" ? "on" : ""} onClick={() => setTab("ph")}>
              每小时
              <br />
              利润
            </button>
            <button type="button" className={tab === "roi" ? "on" : ""} onClick={() => setTab("roi")}>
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
        .bakery{min-height:100vh;color:#86695d;font-family:Georgia,"Songti SC",serif;padding:58px 12px 20px;background:linear-gradient(90deg,rgba(248,205,216,.4) 50%,transparent 50%),linear-gradient(rgba(248,205,216,.4) 50%,transparent 50%),#fffaf6;background-size:44px 44px}
        .frame{max-width:1120px;margin:0 auto;background:#e9dbd3;border:1px solid #bd9f93;border-radius:12px;padding:12px}
        .awning{height:72px;background:repeating-linear-gradient(90deg,#bd9f93 0 40px,#fff 40px 80px,#f8cdd8 80px 120px);border-radius:8px 8px 0 0}
        .bakery h1{text-align:center;margin:8px 0 14px;font-weight:400;font-size:42px;color:#b8998c}
        .cols{display:grid;grid-template-columns:200px 1fr 200px;gap:12px}
        .cols aside,.cols main{background:#fffaf4;border:2px solid #eadfd8;border-radius:6px;padding:10px}
        .cols aside button{display:block;width:100%;margin-bottom:8px;border:2px dashed #c9aea2;background:#fff;border-radius:40px;padding:12px;color:#86695d}
        .cols aside button.on{outline:2px solid #e996b0}
        .ph{background:#bd9f93;color:#fffaf4;padding:4px 8px;margin:-10px -10px 10px}
        .cols label{display:block;margin:8px 0}
        .cols select{width:100%;padding:6px;border:2px dashed #c9aea2;background:#fffdf6}
        .cols ol{list-style:none;padding:0;margin:8px 0 0;max-height:62vh;overflow:auto}
        .cols li{display:grid;grid-template-columns:28px 1fr auto;gap:8px;border:2px dashed #c9aea2;border-radius:5px;padding:8px;margin-bottom:8px;background:#fff}
        .cols li em{font-style:normal;color:#e48ba8;font-size:13px}
        .cols li span{color:#e996b0;font-size:24px}
        .heart,.pick{border:2px dashed #c9aea2;border-radius:8px;padding:10px;margin-bottom:8px;text-align:center}
        .heart em,.top em{color:#e996b0;font-style:normal}
        .top{display:flex;gap:10px;flex-wrap:wrap;align-items:center;margin-top:12px;border:2px dashed #c9aea2;background:#fde9ef;padding:10px}
        .top h2{margin:0;font-weight:400;color:#b8998c}
        @media(max-width:860px){.cols{grid-template-columns:1fr}.cols ol{max-height:none}}
      `}</style>
    </div>
  );
};

export default BakeryPage;
