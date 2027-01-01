import { FormEvent, useEffect, useRef, useState } from "react";
import PlayBack from "@/components/play/PlayBack";
import "@/styles/play.css";

const GOALS = [
  { id: "事业", cities: ["东京", "伦敦", "首尔", "新加坡"], chance: ["一个副业带来新职位", "旧同事打来一份邀约"], avoid: ["死等一个完美头衔", "把自己的功劳说得太小"] },
  { id: "积蓄", cities: ["苏黎世", "迪拜", "纽约", "香港"], chance: ["第一位回头客", "爱好开始赚钱"], avoid: ["一次把东西全升级", "把自己的时间标价太低"] },
  { id: "感情", cities: ["巴黎", "罗马", "里斯本", "京都"], chance: ["一顿差点推掉的晚饭", "火车上的一次偶遇"], avoid: ["等一句完美的开场白", "把一条消息读得太深"] },
  { id: "冒险", cities: ["雷克雅未克", "开普敦", "库斯科", "皇后镇"], chance: ["一次意外的中转", "说走就走的短途"], avoid: ["把每一分钟都排满", "带上三双靴子"] },
  { id: "健康", cities: ["温哥华", "悉尼", "卑尔根", "瓦伦西亚"], chance: ["隔壁新来的跑伴", "一条新的山路"], avoid: ["跳过休息日", "同时开始五种计划"] },
  { id: "创作", cities: ["柏林", "米兰", "蒙特利尔", "巴塞罗那"], chance: ["一次合作邀请", "第一次公开展示"], avoid: ["还没开始就先修改", "把最好的作品留在草稿里"] },
];

const MONTHS = ["一月", "二月", "三月", "四月", "五月", "六月", "七月", "八月", "九月", "十月", "十一月", "十二月"];

function rngFactory(seed0: number) {
  let seed = seed0;
  return (n: number) => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return Math.floor((seed / 4294967296) * n);
  };
}

const PassPage = () => {
  const passRef = useRef<HTMLCanvasElement>(null);
  const [name, setName] = useState("");
  const [age, setAge] = useState("25");
  const [goal, setGoal] = useState(0);
  const [phase, setPhase] = useState<"form" | "board" | "pass">("form");
  const [flip, setFlip] = useState("····");
  const [city, setCity] = useState("");

  useEffect(() => {
    document.title = "新年登机牌";
  }, []);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    let seed = 7;
    for (const ch of `${name.trim().toLowerCase()}-${age}-${goal}`) seed = (Math.imul(seed, 31) + ch.charCodeAt(0)) >>> 0;
    const rng = rngFactory(seed);
    const picked = GOALS[goal];
    const dest = picked.cities[rng(picked.cities.length)];
    const month = MONTHS[rng(12)];
    const luck = 70 + rng(31);
    const seat = `${1 + rng(30)}${"ABCDEF"[rng(6)]}`;
    const chance = picked.chance[rng(picked.chance.length)];
    const avoid = picked.avoid[rng(picked.avoid.length)];
    setCity(dest);
    setPhase("board");
    const letters = dest.split("");
    let step = 0;
    const spin = () => {
      setFlip(letters.map((ch, i) => (step > i + 3 ? ch : "ABCDEFGHIJKLMNOPQRSTUVWXYZ"[rng(26)])).join(""));
      step += 1;
      if (step < letters.length + 6) window.setTimeout(spin, 60);
      else {
        setPhase("pass");
        window.setTimeout(() => paintPass(dest, month, luck, seat, chance, avoid), 30);
      }
    };
    spin();
  };

  const paintPass = (dest: string, month: string, luck: number, seat: string, chance: string, avoid: string) => {
    const canvas = passRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const paintBody = (scene?: HTMLImageElement) => {
    ctx.fillStyle = "#fffaf0";
    ctx.fillRect(0, 0, 1200, 1595);
    ctx.fillStyle = "#e84020";
    ctx.fillRect(0, 0, 1200, 154);
    ctx.fillStyle = "#fff";
    ctx.font = "bold 52px sans-serif";
    ctx.fillText("登机牌", 60, 98);
    ctx.fillText("AR 027", 920, 96);
    if (scene) {
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, 154, 1200, 500);
      ctx.clip();
      ctx.drawImage(scene, 360, 70, 900, 460, 0, 154, 1200, 500);
      ctx.restore();
      const fade = ctx.createLinearGradient(0, 154, 0, 390);
      fade.addColorStop(0, "rgba(255,248,236,.88)");
      fade.addColorStop(1, "rgba(255,248,236,0)");
      ctx.fillStyle = fade;
      ctx.fillRect(0, 154, 1200, 250);
    } else {
      const sky = ctx.createLinearGradient(0, 154, 0, 660);
      sky.addColorStop(0, "#83cede");
      sky.addColorStop(1, "#ffedbd");
      ctx.fillStyle = sky;
      ctx.fillRect(0, 154, 1200, 510);
    }
    ctx.fillStyle = "rgba(255,250,240,.82)";
    ctx.fillRect(36, 188, 420, 176);
    ctx.fillStyle = "#102f45";
    ctx.font = "bold 34px Courier New";
    ctx.fillText("目的地  /  2027", 59, 230);
    ctx.font = "900 92px sans-serif";
    ctx.fillText(dest, 51, 340);
    ctx.fillStyle = "#fffaf0";
    ctx.fillRect(0, 654, 1200, 20);
    ctx.fillStyle = "#d7c4a0";
    ctx.beginPath();
    ctx.arc(0, 664, 28, 0, Math.PI * 2);
    ctx.arc(1200, 664, 28, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#102f45";
    const field = (label: string, value: string, x: number, y: number) => {
      ctx.fillStyle = "#486679";
      ctx.font = "bold 28px Courier New";
      ctx.fillText(label, x, y);
      ctx.fillStyle = "#102f45";
      ctx.font = "bold 46px sans-serif";
      ctx.fillText(value, x, y + 56);
    };
    field("旅客", name.trim(), 65, 740);
    field("座位", seat, 895, 740);
    field("目标", GOALS[goal].id, 65, 900);
    field("幸运月份", month, 460, 900);
    field("幸运值", `${luck}%`, 895, 900);
    field("会遇见", chance, 65, 1060);
    field("请避开", avoid, 65, 1210);
    ctx.fillStyle = "#102f45";
    for (let i = 66; i < 1125; ) {
      const w = 2 + ((i * 7) % 10);
      ctx.fillRect(i, 1360, w, 87);
      i += w + 6;
    }
    ctx.font = "28px Courier New";
    ctx.fillText("2027年1月1日  /  仅供娱乐", 65, 1510);
    };
    const scene = new Image();
    scene.onload = () => paintBody(scene);
    scene.onerror = () => paintBody();
    scene.src = "/play-assets/flight2027-sky.jpg";
  };

  const download = () => {
    const canvas = passRef.current;
    if (!canvas) return;
    const a = document.createElement("a");
    a.href = canvas.toDataURL("image/png");
    a.download = `2027登机牌-${city}.png`;
    a.click();
  };

  return (
    <div className="play-page pass">
      <img className="pass-art" src="/play-assets/flight2027-sky.jpg" alt="" />
      <div className="play-top">
        <PlayBack />
      </div>
      <header>
        <div className="brand">
          <b>✈</b> 航班 2027
        </div>
        <small>
          <i /> {phase === "pass" ? "登机牌已开出" : "正在办理登机"}
        </small>
      </header>
      <section>
        <div className="hero">
          <small>2026年12月31日 / 单程</small>
          <h1>
            你的 2027
            <br />
            登机牌
          </h1>
          <p>{phase === "pass" ? `下一站：${city}。座位已经留好。` : "选一个目标，看看新的一年会把你带到哪里。"}</p>
        </div>
        <article>
          {phase === "form" && (
            <form onSubmit={submit}>
              <div className="bar">
                <span>✈ 办理登机</span>
                <small>航班 AR 027</small>
              </div>
              <div className="pad">
                <div className="fields">
                  <label>
                    旅客姓名
                    <input value={name} onChange={(e) => setName(e.target.value)} maxLength={22} required placeholder="你的名字" />
                  </label>
                  <label>
                    年龄
                    <input type="number" min={1} max={120} value={age} onChange={(e) => setAge(e.target.value)} required />
                  </label>
                </div>
                <fieldset>
                  <legend>2027 最想完成的事</legend>
                  <div className="goals">
                    {GOALS.map((g, i) => (
                      <button key={g.id} type="button" aria-pressed={goal === i} onClick={() => setGoal(i)}>
                        {g.id}
                      </button>
                    ))}
                  </div>
                </fieldset>
                <button className="go" type="submit">
                  领取登机牌 →
                </button>
              </div>
              <div className="stub">
                <div />
                <small>AR027 · 2026 / 2027 · 01 JAN</small>
              </div>
            </form>
          )}
          {phase === "board" && (
            <div className="board">
              <small>正在寻找目的地</small>
              <div>{flip}</div>
            </div>
          )}
          {phase === "pass" && (
            <div>
              <canvas ref={passRef} width={1200} height={1595} />
              <div className="actions">
                <button type="button" onClick={download}>
                  下载图片
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setPhase("form");
                    setCity("");
                  }}
                >
                  再办一张
                </button>
              </div>
            </div>
          )}
        </article>
      </section>
      <footer>仅供娱乐 · 你的资料只留在这台设备上</footer>
      <style>{`
        .pass{min-height:100vh;color:#102f45;font-family:Georgia,"Songti SC",serif;position:relative;overflow:hidden}
        .pass-art{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
        .pass header,.pass section,.pass footer{position:relative;width:min(1120px,90%);margin:auto}
        .pass header{height:84px;display:flex;align-items:center;justify-content:space-between;border-bottom:1px solid rgba(16,47,69,.18);padding-left:120px}
        .brand{font-size:22px;font-weight:700;font-style:italic;display:flex;gap:8px;align-items:center}
        .brand b{background:#102f45;color:#fff;border-radius:20px;padding:2px 8px;transform:rotate(-12deg)}
        .pass header i{display:inline-block;width:9px;height:9px;background:#128162;border-radius:50%;margin-right:6px}
        .pass section{display:grid;grid-template-columns:1fr 430px;gap:5%;align-items:center;min-height:calc(100vh - 160px);padding:24px 0}
        .hero h1{font-size:clamp(40px,6vw,84px);line-height:.96;letter-spacing:-.04em;margin:16px 0;font-weight:500}
        .hero p{max-width:390px;font-size:18px}
        form,article canvas{background:#fff8ee;width:100%;box-shadow:0 18px 36px rgba(16,47,69,.22)}
        form{border-radius:8px;overflow:hidden;position:relative}
        form:before,form:after{content:"";position:absolute;top:58%;width:22px;height:22px;border-radius:50%;background:transparent;box-shadow:0 0 0 40px transparent}
        article canvas{height:auto;display:block;border-radius:8px}
        .bar{background:#e84020;color:#fff;padding:16px 22px;display:flex;justify-content:space-between;font-weight:800;font-family:Arial,sans-serif}
        .pad{padding:20px 22px;background:linear-gradient(#fffaf2,#fff6ea)}
        .fields{display:grid;grid-template-columns:1fr 82px;gap:12px}
        .pass input{display:block;width:100%;margin-top:8px;padding:12px;border:1px solid #bec5c4;border-radius:8px;background:#fffef9}
        fieldset{border:0;padding:0;margin:18px 0}
        legend{font:700 12px "Courier New",monospace;letter-spacing:1px}
        .goals{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:8px}
        .goals button{background:transparent;color:#102f45;border:1px solid #c5cbca;border-radius:9px;padding:12px}
        .goals button[aria-pressed=true]{color:#ae3017;background:#ffe6d8;border-color:#ea4825}
        .go{width:100%;height:52px;border:0;border-radius:9px;background:#102f45;color:#fff;font-weight:700}
        .stub{border-top:2px dashed #c3c4b9;padding:16px 22px;text-align:center;background:#fff8ee;position:relative}
        .stub:before,.stub:after{content:"";position:absolute;top:-11px;width:22px;height:22px;border-radius:50%;background:#d7c4a0}
        .stub:before{left:-11px}
        .stub:after{right:-11px}
        .stub div{height:28px;background:repeating-linear-gradient(90deg,#112f3e 0 2px,transparent 2px 6px,#112f3e 6px 8px,transparent 8px 14px)}
        .board{background:#102f45;color:#fff;border-radius:14px;padding:36px 16px;text-align:center;font-size:32px;letter-spacing:4px}
        .actions{display:flex;gap:8px;margin-top:12px}
        .actions button{flex:1;border:0;border-radius:8px;padding:12px;background:#102f45;color:#fff}
        .pass footer{height:56px;color:#fff;display:flex;align-items:center;text-shadow:0 1px 8px rgba(8,20,32,.45)}
        @media(max-width:800px){.pass header{padding-left:0;padding-top:48px;height:auto}.pass section{grid-template-columns:1fr}.hero h1{font-size:42px}}
      `}</style>
    </div>
  );
};

export default PassPage;
