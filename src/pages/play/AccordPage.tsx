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
  ctx.font = '27px Georgia, "Songti SC", serif';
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

const AccordPage = () => {
  const mixer = useMemo(() => new Mixer(() => undefined), []);
  const petalRef = useRef<HTMLCanvasElement>(null);
  const [, setTick] = useState(0);
  const [layer, setLayer] = useState<Layer>("top");
  const [started, setStarted] = useState(false);
  const [sealed, setSealed] = useState(false);
  const [bottleName, setBottleName] = useState("");
  const [gift, setGift] = useState(false);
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
      playTone(440 * 2 ** ((note.midi - 69) / 12), 0.45, "triangle", 0.07);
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
      window.setTimeout(() => playTone(440 * 2 ** ((note.midi - 69) / 12), 0.6, "sine", 0.05), i * 220);
    });
  };

  if (!started) {
    return (
      <div className="play-page accord-room">
        <img className="accord-bg" src="/play-assets/accord-piano-room.jpg" alt="阳光下的钢琴房" />
        <div className="play-top">
          <PlayBack />
        </div>
        <div className="accord-keys">
          {catalog.slice(0, 12).map((note) => (
            <button
              key={note.id}
              type="button"
              aria-label={note.zh}
              onClick={() => playTone(440 * 2 ** ((note.midi - 69) / 12), 0.4, "triangle", 0.06)}
            />
          ))}
        </div>
        <div className="accord-title">
          <strong>闻弦</strong>
          <em>ACCORD</em>
        </div>
        <div className="accord-actions">
          <button type="button" className="accord-guest" onClick={() => setStarted(true)}>
            游客进入
          </button>
          <button type="button" className="accord-start" onClick={() => setStarted(true)}>
            开始调香
          </button>
        </div>
        <p className="accord-credit">
          调香计算与花瓣图复用 Janiecc《闻弦 · ACCORD》开发套件（MIT）。琴房画面为原创插画，未使用正式游戏美术和录音。
        </p>
        <style>{roomCss}</style>
      </div>
    );
  }

  return (
    <div className="play-page accord-studio">
      <img className="accord-studio-bg" src="/play-assets/accord-piano-room.jpg" alt="" />
      <div className="play-top">
        <PlayBack />
      </div>
      <header>
        <div className="brand">
          ACCORD <i /> 闻弦
        </div>
        <small>本地试配</small>
      </header>
      <main>
        <section className="desk">
          <h1>调一瓶香</h1>
          <p>点香料加一滴，点配方减一滴。每调选 1–3 种。</p>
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
            <div className="bottle" aria-hidden="true">
              <i style={{ height: `${Math.min(100, Math.max(8, mix.fraction * 100))}%`, background: `linear-gradient(180deg, rgba(255,255,255,.35), ${mix.color})` }} />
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
      <footer>香料、示例曲目与匹配方法来自 MIT 套件。播放为本地合成音，不是原版录音。</footer>
      {gift && (
        <div className="gift">
          <div>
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
                    if (note) window.setTimeout(() => playTone(440 * 2 ** ((note.midi - 69) / 12), 0.5, "sine", 0.05), i * 180);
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
.accord-room{min-height:100vh;background:#efe2cc;color:#3b2a22;overflow:hidden;position:relative;font-family:Georgia,"Songti SC",serif}
.accord-bg{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.accord-keys{position:absolute;left:46%;width:28%;top:62%;height:5.4%;display:flex;gap:2px;z-index:2}
.accord-keys button{flex:1;border:0;background:transparent;border-radius:0 0 4px 4px}
.accord-title{position:absolute;right:8%;top:28%;display:flex;flex-direction:column;align-items:flex-end;color:#fff;text-shadow:0 2px 18px rgba(80,40,20,.55),0 0 28px rgba(255,244,220,.7);z-index:2}
.accord-title strong{font-size:clamp(48px,7vw,84px);font-weight:500;letter-spacing:.18em}
.accord-title em{font-style:italic;font-size:clamp(18px,2.4vw,28px);letter-spacing:.28em;margin-top:6px}
.accord-actions{position:absolute;left:0;right:0;bottom:9%;display:flex;justify-content:center;gap:12px;z-index:2}
.accord-guest,.accord-start{border:1px solid rgba(255,248,236,.7);background:rgba(255,248,236,.28);color:#fff;border-radius:999px;padding:11px 20px;backdrop-filter:blur(8px);text-shadow:0 1px 8px rgba(40,20,10,.35)}
.accord-start{background:rgba(58,34,24,.72);border-color:transparent}
.accord-credit{position:absolute;left:0;right:0;bottom:10px;text-align:center;font-size:12px;padding:0 16px;color:#fff;text-shadow:0 1px 8px rgba(40,20,10,.55);z-index:2}
@media(max-width:700px){.accord-keys{left:18%;width:64%;top:58%}.accord-title{right:6%;top:16%}}
`;

const studioCss = `
.accord-studio{min-height:100vh;background:#f3e6d2;color:#352422;font-family:Georgia,"Songti SC",serif;padding:58px 4% 24px;position:relative}
.accord-studio-bg{position:fixed;inset:0;width:100%;height:100%;object-fit:cover;filter:blur(16px) saturate(.9);transform:scale(1.06);z-index:0}
.accord-studio header,.accord-studio main,.accord-studio footer,.accord-studio .play-top{position:relative;z-index:1}
.accord-studio main,.accord-studio header,.accord-studio footer{background:rgba(250,244,232,.78);backdrop-filter:blur(14px);border:1px solid rgba(255,248,236,.7);border-radius:18px;padding-left:18px;padding-right:18px}
.accord-studio .bottle{width:54px;height:92px;margin:8px auto 0;border:2px solid rgba(255,241,212,.55);border-radius:10px 10px 18px 18px;position:relative;overflow:hidden;background:rgba(255,255,255,.12)}
.accord-studio .bottle i{position:absolute;left:0;right:0;bottom:0}
.accord-studio header,.accord-studio .row,.accord-studio nav,.accord-studio .brand,.accord-studio .color,.accord-studio .line{display:flex;align-items:center}
.accord-studio header,.accord-studio .row{justify-content:space-between}
.accord-studio header{padding:8px 0 18px;border-bottom:1px solid #ded4c6}
.accord-studio .brand{font-size:22px;letter-spacing:.18em;gap:14px;color:#7e2c36}
.accord-studio .brand i,.accord-studio .color i{width:7px;height:7px;transform:rotate(45deg);background:currentColor}
.accord-studio main{display:grid;grid-template-columns:minmax(0,1.42fr) minmax(0,1fr);gap:5%;margin:32px 0}
.accord-studio h1{font-size:clamp(34px,3.25vw,46px);font-weight:400;letter-spacing:.1em;margin:0}
.accord-studio nav{margin-top:25px;gap:36px;border-bottom:1px solid #ded4c6}
.accord-studio nav button{font-size:19px;display:flex;align-items:baseline;gap:10px;padding-bottom:10px;color:#795f56;background:none;border:0}
.accord-studio nav button[aria-pressed=true]{color:#7e2c36;box-shadow:0 2px #7e2c36}
.accord-studio .notes{margin-top:20px;display:grid;gap:9px;grid-template-columns:repeat(3,minmax(0,1fr))}
.accord-studio .notes button{display:flex;align-items:center;gap:10px;border:1px solid rgba(222,212,198,.9);min-height:56px;text-align:left;padding:7px 10px;border-radius:12px;background:rgba(255,250,242,.78);font:inherit;backdrop-filter:blur(8px)}
.accord-studio .notes button[aria-pressed=true]{border-color:#7e2c36;background:#f5eae1}
.accord-studio .notes i{display:block;border-radius:50%;width:23px;height:23px;flex:none}
.accord-studio .recipe{margin-top:34px}
.accord-studio .recipe h2{font-size:24px;font-weight:400;margin:0}
.accord-studio .recipe .row{border-bottom:1px solid #ded4c6;padding-bottom:10px}
.accord-studio .recipe button{background:none;border:0;color:#7e2c36;font:inherit}
.accord-studio .line{border-bottom:1px solid #ded4c6;gap:9px;min-height:48px;padding:6px 0;flex-wrap:wrap}
.accord-studio .line>span{width:72px;font-size:15px;color:#795f56}
.accord-studio .drop{border:0;border-radius:3px;padding:5px 9px;background:#eee5d9;color:#563f38}
.accord-studio .card{background:radial-gradient(ellipse at 47% 38%,#973f42 0%,#702833 48%,#441624 100%);padding:12px;color:#fff1d4;border-radius:5px;display:flex}
.accord-studio .border{flex:1;border:1px solid #eed49875;text-align:center;display:flex;align-items:center;justify-content:space-between;flex-direction:column;padding:23px 10px 28px;min-width:0}
.accord-studio .color{gap:10px;color:#fae1be;font:12px/1.6 system-ui,sans-serif;letter-spacing:.12em}
.accord-studio canvas{width:min(100%,390px);height:auto}
.accord-studio .match small{display:block;color:#edd1a9;letter-spacing:.24em}
.accord-studio .match h2{font-size:clamp(24px,2.3vw,32px);margin:7px 0;font-weight:400}
.accord-studio .card button{font-size:15px;min-width:64%;padding:10px 20px;border:1px solid #f1c79c9c;border-radius:2px;background:transparent;color:#fff1d4}
.accord-studio .card input{display:block;width:80%;margin:8px auto;padding:8px;border:1px solid #f1c79c9c;background:transparent;color:#fff1d4}
.accord-studio footer{border-top:1px solid #ded4c6;padding:16px 0 28px;color:#795f56;font-size:13px}
.gift{position:fixed;inset:0;background:rgba(40,24,16,.4);display:grid;place-items:center;padding:16px;z-index:8}
.gift>div{background:linear-gradient(#fff8ee,#f3e0c4);border-radius:8px 8px 18px 18px;padding:28px 20px 20px;width:min(360px,100%);text-align:center;box-shadow:0 18px 40px rgba(40,20,10,.28);border-top:18px solid #7e2c36}
@media(max-width:800px){.accord-studio main{grid-template-columns:1fr}.accord-studio .notes{grid-template-columns:repeat(2,minmax(0,1fr))}}
`;

export default AccordPage;
