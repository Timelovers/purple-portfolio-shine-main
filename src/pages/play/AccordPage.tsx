import { useEffect, useMemo, useRef, useState } from "react";
import PlayBack from "@/components/play/PlayBack";
import { playTone } from "@/lib/playUtils";
import { Mixer, axes, catalog, layerNames, layers, rank, type Layer } from "@/vendor/accord";
import "@/styles/play.css";

function drawPetals(canvas: HTMLCanvasElement, color: string, profile: readonly number[], total: number) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  ctx.clearRect(0, 0, 840, 740);
  ctx.save();
  ctx.translate(420, 370);
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = '27px "Noto Serif SC", serif';
  ctx.strokeStyle = "#fbe3ae45";
  for (const radius of [88, 167, 246, 251]) {
    ctx.beginPath();
    ctx.arc(0, 0, radius, 0, Math.PI * 2);
    ctx.stroke();
  }
  profile.forEach((v, i) => {
    const angle = (i * Math.PI) / 3;
    const x = Math.sin(angle);
    const y = -Math.cos(angle);
    ctx.fillStyle = "#f9e4bd";
    ctx.fillText(axes[i], 318 * x, 311 * y);
    ctx.save();
    ctx.rotate(angle);
    ctx.beginPath();
    ctx.moveTo(0, -269);
    ctx.lineTo(5, -261);
    ctx.lineTo(0, -253);
    ctx.lineTo(-5, -261);
    ctx.fill();
    if (total) {
      const length = 105 + 16 * v;
      ctx.globalCompositeOperation = "screen";
      for (let j = -14; j <= 14; j += 1) {
        ctx.save();
        ctx.rotate(j * 0.029);
        const radius = (length - Math.abs(j) * 3.4) / 2;
        ctx.beginPath();
        ctx.ellipse(0, -radius, radius * 0.47, radius, 0, 0, Math.PI * 2);
        ctx.fillStyle = `${color}05`;
        ctx.fill();
        ctx.strokeStyle = j === 0 ? "#ffe7ba" : `${color}ac`;
        ctx.lineWidth = 1.4;
        ctx.stroke();
        ctx.restore();
      }
    }
    ctx.restore();
  });
  ctx.restore();
}

function playChord(midi: number) {
  const root = 440 * 2 ** ((midi - 69) / 12);
  playTone(root, 0.7, "triangle", 0.05);
  playTone(root * 1.26, 0.8, "sine", 0.03);
  playTone(root * 1.5, 0.9, "sine", 0.025);
}

const BLACK = new Set([1, 3, 6, 8, 10, 13, 15, 17]);

const AccordPage = () => {
  const mixer = useMemo(() => new Mixer(() => undefined), []);
  const petalRef = useRef<HTMLCanvasElement>(null);
  const [, setTick] = useState(0);
  const [layer, setLayer] = useState<Layer>("top");
  const [started, setStarted] = useState(false);
  const [sealed, setSealed] = useState(false);
  const [bottleName, setBottleName] = useState("");
  const [gift, setGift] = useState(false);
  const [ripple, setRipple] = useState(0);
  const refresh = () => setTick((n) => n + 1);

  useEffect(() => {
    document.title = "闻弦";
  }, []);

  const mix = mixer.mix;
  const ready = layers.every((key) => mix.counts[key] > 0);
  const matched = ready ? rank(mixer.formula)[0]?.track : null;

  useEffect(() => {
    if (!started || !petalRef.current) return;
    drawPetals(petalRef.current, mix.color, mix.profile, mix.total);
  }, [started, mix.color, mix.profile, mix.total]);

  const add = (id: string) => {
    const note = catalog.find((n) => n.id === id);
    if (!note || sealed) return;
    try {
      mixer.edit(id, 1);
      setLayer(note.layer);
      playChord(note.midi);
      setRipple((n) => n + 1);
      refresh();
    } catch {
      /* limits from the MIT mixer */
    }
  };

  const seal = () => {
    if (!ready) return;
    setSealed(true);
    const notes = layers.flatMap((key) => mixer.formula[key]);
    notes.forEach((drop, i) => {
      const note = catalog.find((n) => n.id === drop.id);
      if (!note) return;
      window.setTimeout(() => playChord(note.midi), i * 220);
    });
  };

  if (!started) {
    return (
      <div className="play-page accord-room">
        <img className="accord-bg" src="/play-assets/accord-piano-room.jpg" alt="阳光下的钢琴房" />
        <div className="paper-grain" aria-hidden="true" />
        <div className="play-top">
          <PlayBack tone="serif" />
        </div>
        <div className="accord-keys">
          {catalog.slice(0, 12).map((note) => (
            <button key={note.id} type="button" aria-label={note.zh} onClick={() => playChord(note.midi)} />
          ))}
        </div>
        <div className="accord-title">
          <strong>闻弦</strong>
          <em>A C C O R D</em>
        </div>
        <div className="accord-actions">
          <button type="button" onClick={() => setStarted(true)}>
            游客进入
          </button>
          <span>|</span>
          <button type="button" onClick={() => setStarted(true)}>
            开始调香
          </button>
        </div>
        <p className="accord-credit">调香计算与花瓣图复用 Janiecc《闻弦 · ACCORD》开发套件（MIT）。琴房画面为原创插画，未使用正式游戏美术和录音。</p>
        <style>{roomCss}</style>
      </div>
    );
  }

  return (
    <div className="play-page accord-studio">
      <img className="accord-studio-bg" src="/play-assets/accord-piano-room.jpg" alt="" />
      <div className="paper-grain" aria-hidden="true" />
      <div className="play-top">
        <PlayBack tone="serif" />
      </div>
      <header>
        <div className="brand">
          ACCORD <i /> 闻弦
        </div>
        <small>暖光木桌</small>
      </header>
      <main>
        <section className="desk">
          <h1>调一瓶香</h1>
          <p>按下琴键，香料会滴进瓶里。每调选 1–3 种。</p>
          <nav>
            {layers.map((key, i) => (
              <button key={key} type="button" aria-pressed={layer === key} onClick={() => setLayer(key)}>
                <span>0{i + 1}</span>
                {layerNames[key]}
              </button>
            ))}
          </nav>
          <div className="notes">
            {catalog
              .filter((n) => n.layer === layer)
              .map((note) => {
                const drops = mixer.formula[note.layer].find((d) => d.id === note.id)?.drops ?? 0;
                return (
                  <button key={note.id} type="button" aria-pressed={drops > 0} onClick={() => add(note.id)} disabled={sealed}>
                    <i style={{ background: note.color }} />
                    {note.zh}
                    {drops ? ` × ${drops}` : ""}
                  </button>
                );
              })}
          </div>
          <section className="recipe">
            <div className="row">
              <h2>我的配方</h2>
              <div>
                <button
                  type="button"
                  disabled={!mixer.canUndo || sealed}
                  onClick={() => {
                    mixer.undo();
                    refresh();
                  }}
                >
                  撤销
                </button>
                <button
                  type="button"
                  disabled={sealed}
                  onClick={() => {
                    mixer.clear();
                    refresh();
                  }}
                >
                  清空
                </button>
              </div>
            </div>
            {layers.map((key) => (
              <div key={key} className="line">
                <span>{layerNames[key]}</span>
                {mixer.formula[key].length === 0 && " —"}
                {mixer.formula[key].map((drop) => {
                  const note = catalog.find((n) => n.id === drop.id);
                  return (
                    <button
                      key={drop.id}
                      type="button"
                      className="drop"
                      disabled={sealed}
                      onClick={() => {
                        mixer.edit(drop.id, -1);
                        refresh();
                      }}
                    >
                      {note?.zh} × {drop.drops} −
                    </button>
                  );
                })}
              </div>
            ))}
          </section>
        </section>
        <aside className="card">
          <div className="border">
            <div className="color">
              <i />
              <span>
                {mix.color} / {mix.total} 滴
              </span>
            </div>
            <div className={`bottle ${ripple ? "ripple" : ""}`} key={ripple} aria-hidden="true">
              <i style={{ height: `${Math.min(100, Math.max(8, mix.fraction * 100))}%`, background: `linear-gradient(180deg, rgba(255,255,255,.45), ${mix.color})` }} />
              <b />
            </div>
            <canvas ref={petalRef} width={840} height={740} />
            <div className="match">
              <small>匹配曲目</small>
              <h2>{matched ? matched.title : "请补齐前、中、后调"}</h2>
            </div>
            {!sealed ? (
              <button type="button" disabled={!ready} onClick={seal}>
                封瓶
              </button>
            ) : (
              <>
                <input value={bottleName} onChange={(e) => setBottleName(e.target.value)} placeholder="给这瓶香起个名字" maxLength={24} />
                <button type="button" onClick={() => setGift(true)}>
                  写明信片并装进礼盒
                </button>
              </>
            )}
          </div>
        </aside>
      </main>
      <div className="piano" aria-label="调香琴键">
        {catalog.map((note, i) => {
          const drops = mixer.formula[note.layer].find((d) => d.id === note.id)?.drops ?? 0;
          return (
            <button
              key={note.id}
              type="button"
              className={BLACK.has(i) ? "black" : "white"}
              disabled={sealed}
              onClick={() => add(note.id)}
              aria-label={note.zh}
            >
              <span>{note.zh}</span>
              {drops ? <em>{drops}</em> : null}
            </button>
          );
        })}
      </div>
      <footer>香料、示例曲目与匹配方法来自 MIT 套件。播放为本地合成音，不是原版录音。</footer>
      {gift && (
        <div className="gift">
          <div>
            <svg className="gift-leaf left" viewBox="0 0 80 80" aria-hidden="true">
              <path d="M12 68 C28 40 46 28 70 18" fill="none" stroke="#7a8a52" strokeWidth="1.4" />
              <path d="M28 48 C18 42 16 30 24 24 C34 30 36 42 28 48 Z" fill="#8aa05c" />
              <path d="M42 36 C34 28 36 16 46 14 C50 24 50 34 42 36 Z" fill="#6f8a48" />
            </svg>
            <svg className="gift-leaf right" viewBox="0 0 80 80" aria-hidden="true">
              <path d="M68 68 C52 40 34 28 10 18" fill="none" stroke="#7a8a52" strokeWidth="1.4" />
              <path d="M52 48 C62 42 64 30 56 24 C46 30 44 42 52 48 Z" fill="#8aa05c" />
              <path d="M38 36 C46 28 44 16 34 14 C30 24 30 34 38 36 Z" fill="#6f8a48" />
            </svg>
            <i className="gift-ribbon" />
            <small>植物礼盒</small>
            <h2>{bottleName || "未命名的一瓶"}</h2>
            <p>{matched?.title}</p>
            <p>{mix.color}</p>
            <button
              type="button"
              onClick={() => {
                layers
                  .flatMap((key) => mixer.formula[key])
                  .forEach((drop, i) => {
                    const note = catalog.find((n) => n.id === drop.id);
                    if (note) window.setTimeout(() => playChord(note.midi), i * 180);
                  });
              }}
            >
              打开听听
            </button>
            <button type="button" onClick={() => setGift(false)}>
              收起
            </button>
          </div>
        </div>
      )}
      <style>{studioCss}</style>
    </div>
  );
};

const roomCss = `
.accord-room{min-height:100vh;background:#efe2cc;color:#3b2a22;overflow:hidden;position:relative;font-family:"Noto Serif SC","Songti SC",serif}
.accord-bg{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.accord-keys{position:absolute;left:46%;width:28%;top:62%;height:5.4%;display:flex;gap:2px;z-index:2}
.accord-keys button{flex:1;border:0;background:transparent;border-radius:0 0 4px 4px}
.accord-title{position:absolute;right:8%;top:28%;display:flex;flex-direction:column;align-items:flex-end;color:#fff8ea;z-index:2}
.accord-title strong{font-size:clamp(48px,7vw,84px);font-weight:400;letter-spacing:.22em;text-shadow:0 2px 18px rgba(80,40,20,.45),0 0 28px rgba(255,226,170,.55)}
.accord-title em{font-family:"Playfair Display",serif;font-style:italic;font-weight:400;font-size:clamp(16px,2.2vw,26px);letter-spacing:.42em;margin-top:8px;color:#f3d7a2;text-shadow:0 0 18px rgba(243,196,120,.7)}
.accord-actions{position:absolute;left:0;right:0;bottom:10%;display:flex;justify-content:center;align-items:center;gap:16px;z-index:2;color:#fff8ea}
.accord-actions button{border:0;background:transparent;color:#fff8ea;font:400 18px "Noto Serif SC",serif;letter-spacing:.18em;padding:4px 0;text-shadow:0 1px 10px rgba(40,20,10,.45)}
.accord-actions button:hover,.accord-actions button:focus-visible{box-shadow:0 2px 0 #f3d7a2}
.accord-credit{position:absolute;left:0;right:0;bottom:10px;text-align:center;font-size:12px;padding:0 16px;color:#fff;text-shadow:0 1px 8px rgba(40,20,10,.55);z-index:2}
@media(max-width:700px){.accord-keys{left:18%;width:64%;top:58%}.accord-title{right:6%;top:16%}}
`;

const studioCss = `
.accord-studio{min-height:100vh;color:#3b2a22;font-family:"Noto Serif SC","Songti SC",serif;padding:58px 4% 28px;position:relative}
.accord-studio-bg{position:fixed;inset:0;width:100%;height:100%;object-fit:cover;filter:blur(14px) saturate(.95) brightness(1.02);transform:scale(1.06);z-index:0}
.accord-studio:before{content:"";position:fixed;inset:0;background:
  linear-gradient(180deg,rgba(92,58,32,.12),rgba(48,28,16,.38)),
  repeating-linear-gradient(90deg,rgba(90,52,28,.07) 0 1px,transparent 1px 14px),
  linear-gradient(180deg,rgba(168,112,64,.28),rgba(92,54,30,.42));z-index:0}
.accord-studio header,.accord-studio main,.accord-studio footer,.accord-studio .play-top,.accord-studio .piano{position:relative;z-index:1}
.accord-studio header{display:flex;justify-content:space-between;align-items:center;padding:8px 4px 12px;color:#fff6e8;text-shadow:0 1px 8px rgba(40,20,10,.4)}
.accord-studio .brand{font-size:22px;letter-spacing:.18em;display:flex;gap:14px;align-items:center}
.accord-studio .brand i,.accord-studio .color i{width:7px;height:7px;transform:rotate(45deg);background:currentColor}
.accord-studio{overflow:auto}
.accord-studio main{display:grid;grid-template-columns:minmax(0,1.35fr) minmax(0,.9fr);gap:22px;margin:8px 0 16px}
.accord-studio .desk,.accord-studio .card{background:
  linear-gradient(180deg,rgba(255,248,236,.28),rgba(120,74,40,.18)),
  repeating-linear-gradient(90deg,rgba(90,52,28,.08) 0 2px,transparent 2px 18px),
  linear-gradient(180deg,#c99562,#a56b3c 42%,#8d5730);
  border:1px solid rgba(255,236,200,.35);box-shadow:0 18px 30px rgba(40,20,10,.28),inset 0 1px 0 rgba(255,244,220,.35);padding:22px 20px;border-radius:6px}
.accord-studio h1{font-size:clamp(32px,3.2vw,44px);font-weight:400;letter-spacing:.14em;margin:0;color:#fff8ea}
.accord-studio .desk>p{color:#f6e6cc}
.accord-studio nav{margin-top:18px;gap:28px;border-bottom:1px solid rgba(255,236,200,.35);display:flex}
.accord-studio nav button{font-size:18px;display:flex;align-items:baseline;gap:8px;padding-bottom:8px;color:#f3e0c4;background:none;border:0;font-family:inherit}
.accord-studio nav button[aria-pressed=true]{color:#fff8ea;box-shadow:0 2px #f3d7a2}
.accord-studio .notes{margin-top:16px;display:grid;gap:8px;grid-template-columns:repeat(3,minmax(0,1fr))}
.accord-studio .notes button{display:flex;align-items:center;gap:8px;border:1px solid #8a5a32;min-height:46px;text-align:left;padding:7px 10px;border-radius:1px 8px 2px 7px;background:#fbf4e6;font:inherit;color:#3b2a22;box-shadow:1px 2px 0 rgba(60,32,16,.18)}
.accord-studio .notes button[aria-pressed=true]{background:#fff8ea;box-shadow:inset 0 0 0 1px #8a5a32,1px 2px 0 rgba(60,32,16,.18)}
.accord-studio .notes i{display:block;border-radius:50%;width:16px;height:16px;flex:none}
.accord-studio .recipe{margin-top:22px;color:#fff8ea}
.accord-studio .recipe h2{font-size:22px;font-weight:400;margin:0}
.accord-studio .row,.accord-studio .line{display:flex;align-items:center;justify-content:space-between;gap:8px}
.accord-studio .recipe .row{border-bottom:1px solid rgba(255,236,200,.3);padding-bottom:8px}
.accord-studio .recipe button{background:none;border:0;color:#f3d7a2;font:inherit}
.accord-studio .line{border-bottom:1px solid rgba(255,236,200,.22);min-height:42px;padding:6px 0;flex-wrap:wrap;justify-content:flex-start}
.accord-studio .line>span{width:64px;color:#f3e0c4}
.accord-studio .drop{border:0;background:rgba(255,248,236,.2);color:#fff8ea;padding:4px 8px}
.accord-studio .card{background:
  radial-gradient(ellipse at 50% 20%,rgba(255,236,200,.18),transparent 46%),
  linear-gradient(180deg,#6d3a32,#4a241f)}
.accord-studio .border{border:1px solid rgba(243,215,162,.45);text-align:center;display:flex;align-items:center;justify-content:space-between;flex-direction:column;padding:18px 10px 22px;min-height:100%;color:#fff1d4}
.accord-studio .bottle{width:72px;height:128px;margin:10px auto 0;border:2px solid rgba(255,248,236,.7);border-radius:12px 12px 28px 28px;position:relative;overflow:hidden;background:linear-gradient(90deg,rgba(255,255,255,.28),rgba(255,255,255,.06) 40%,rgba(255,255,255,.22));box-shadow:inset 8px 0 12px rgba(255,255,255,.18),0 10px 16px rgba(20,10,8,.25)}
.accord-studio .bottle i{position:absolute;left:0;right:0;bottom:0;transition:height .35s ease}
.accord-studio .bottle b{position:absolute;left:50%;top:18%;width:18px;height:18px;margin-left:-9px;border:1px solid rgba(255,255,255,.7);border-radius:50%;opacity:0}
.accord-studio .bottle.ripple b{animation:ripple .7s ease}
.accord-studio canvas{width:min(100%,280px);height:auto}
.accord-studio .color{gap:10px;color:#fae1be;font:12px/1.6 "Noto Serif SC",serif;letter-spacing:.12em;display:flex;align-items:center}
.accord-studio .match small{display:block;color:#edd1a9;letter-spacing:.24em}
.accord-studio .match h2{font-size:clamp(22px,2.2vw,30px);margin:7px 0;font-weight:400}
.accord-studio .card button{font-size:15px;min-width:64%;padding:10px 20px;border:1px solid #f1c79c9c;border-radius:2px;background:transparent;color:#fff1d4;font-family:inherit}
.accord-studio .card input{display:block;width:80%;margin:8px auto;padding:8px;border:0;border-bottom:1px solid #f1c79c9c;background:transparent;color:#fff1d4;font-family:inherit}
.accord-studio .piano{position:relative;left:auto;bottom:auto;transform:none;display:flex;align-items:flex-end;justify-content:center;gap:2px;margin:8px auto 10px;padding:10px 12px 8px;background:linear-gradient(#5a3824,#3c2418);border:1px solid rgba(255,236,200,.28);box-shadow:0 12px 24px rgba(20,10,8,.35),inset 0 1px 0 rgba(255,236,200,.18);z-index:6;max-width:96vw;overflow:auto;width:max-content}
.accord-studio .piano button{position:relative;border:0;padding:0;font-family:"Noto Serif SC",serif}
.accord-studio .piano .white{width:36px;height:86px;background:linear-gradient(#fffdf8,#efe4d2);border-radius:0 0 4px 4px;box-shadow:inset 0 -8px 0 rgba(80,50,30,.08);color:#5a4030}
.accord-studio .piano .black{width:24px;height:54px;margin:0 -7px;background:linear-gradient(#3a2a24,#16110f);color:#f6e6cc;z-index:1;border-radius:0 0 3px 3px}
.accord-studio .piano span{position:absolute;left:1px;right:1px;bottom:4px;font-size:10px;line-height:1.1;writing-mode:horizontal-tb}
.accord-studio .piano em{position:absolute;top:4px;left:0;right:0;font-style:normal;font-size:10px}
.accord-studio footer{padding:8px 0 0;color:#f6e6cc;font-size:12px;text-shadow:0 1px 6px rgba(20,10,8,.4)}
.gift{position:fixed;inset:0;background:rgba(40,24,16,.45);display:grid;place-items:center;padding:16px;z-index:8}
.gift>div{position:relative;width:min(400px,100%);text-align:center;padding:42px 28px 24px;color:#5a4030;background:
  radial-gradient(circle at 18% 16%,rgba(180,140,80,.2),transparent 30%),
  radial-gradient(circle at 82% 28%,rgba(120,150,90,.18),transparent 28%),
  repeating-linear-gradient(0deg,rgba(180,140,80,.05) 0 1px,transparent 1px 7px),
  linear-gradient(#fff8ee,#f3e4c8);
  border:10px solid #efe0b8;box-shadow:0 0 0 2px #c6a15a,inset 0 0 0 1px rgba(198,161,90,.55),0 22px 40px rgba(40,20,10,.3);font-family:"Noto Serif SC",serif}
.gift-leaf{position:absolute;width:64px;height:64px;opacity:.9}
.gift-leaf.left{left:8px;top:8px}
.gift-leaf.right{right:8px;top:8px}
.gift-ribbon{position:absolute;left:50%;top:-8px;width:18px;height:46px;margin-left:-9px;background:linear-gradient(#c6a15a,#8a6232);box-shadow:0 2px 0 rgba(80,50,20,.2)}
.gift small{letter-spacing:.28em;color:#8a6232}
.gift h2{font-weight:400;margin:8px 0}
.gift button{margin:6px;border:0;border-bottom:1px solid #c6a15a;background:transparent;color:#5a4030;padding:8px 10px;font-family:inherit;letter-spacing:.12em}
@keyframes ripple{0%{opacity:.9;transform:scale(.4)}100%{opacity:0;transform:scale(2.4)}}
@media(max-width:800px){.accord-studio main{grid-template-columns:1fr}.accord-studio .notes{grid-template-columns:repeat(2,minmax(0,1fr))}.accord-studio .piano .white{width:28px;height:78px}.accord-studio .piano .black{width:18px;height:48px}}
`;

export default AccordPage;
