import { useEffect, useMemo, useState } from "react";
import PlayBack from "@/components/play/PlayBack";
import { playTone } from "@/lib/playUtils";
import {
  Mixer,
  catalog,
  layerNames,
  layers,
  measure,
  rank,
  type Layer,
} from "@/vendor/accord";
import "@/styles/play.css";

const AccordPage = () => {
  const mixer = useMemo(() => new Mixer(() => undefined), []);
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
        <div className="play-top">
          <PlayBack />
        </div>
        <div className="accord-sun" />
        <div className="accord-window" />
        <div className="accord-piano">
          <div className="accord-keys">
            {catalog.slice(0, 8).map((note) => (
              <button
                key={note.id}
                type="button"
                aria-label={note.zh}
                onClick={() => playTone(440 * 2 ** ((note.midi - 69) / 12), 0.4, "triangle", 0.06)}
              />
            ))}
          </div>
        </div>
        <div className="accord-title">
          <span>闻</span>
          <em>ACCORD</em>
          <span>弦</span>
        </div>
        <p className="accord-links">游客进入 · 开始调香</p>
        <button type="button" className="accord-start" onClick={() => setStarted(true)}>
          开始调香
        </button>
        <p className="accord-credit">
          调香计算复用 Janiecc《闻弦 · ACCORD》开发套件（MIT）。琴房画面为按原作气氛重绘，未使用正式游戏美术和录音。
        </p>
        <style>{roomCss}</style>
      </div>
    );
  }

  return (
    <div className="play-page accord-studio">
      <div className="play-top">
        <PlayBack />
      </div>
      <header>
        <div>
          ACCORD <i /> 闻弦
        </div>
        <small>本地试配</small>
      </header>
      <main>
        <section>
          <h1>调一瓶香</h1>
          <p>点香料加一滴。每调选 1–3 种，每种最多 10 滴。三调齐了才能封瓶。</p>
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
                  <button key={note.id} type="button" onClick={() => add(note.id)} disabled={sealed}>
                    <i style={{ background: note.color }} />
                    {note.zh}
                    {drops ? ` × ${drops}` : ""}
                  </button>
                );
              })}
          </div>
          <div className="formula">
            {layers.map((key) => (
              <div key={key}>
                <b>{layerNames[key]}</b>
                {mixer.formula[key].length === 0 && " —"}
                {mixer.formula[key].map((drop) => {
                  const note = catalog.find((n) => n.id === drop.id);
                  return (
                    <button
                      key={drop.id}
                      type="button"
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
          </div>
          <div className="row">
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
        </section>
        <aside>
          <div className="bottle" style={{ background: mix.color }}>
            <i style={{ height: `${Math.min(100, mix.fraction * 100)}%` }} />
          </div>
          <p>
            {mix.color} / {mix.total} 滴
          </p>
          <small>匹配曲目</small>
          <h2>{matched ? matched.title : "请补齐前、中、后调"}</h2>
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
          <p className="credit">香料、示例曲目与匹配方法来自 MIT 套件，结果可能与正式游戏不同。播放为本地合成音，不是原版录音。</p>
        </aside>
      </main>
      {gift && (
        <div className="gift">
          <div>
            <h2>{bottleName || "未命名的一瓶"}</h2>
            <p>{matched?.title}</p>
            <p>{measure(mixer.formula).color}</p>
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
.accord-sun{position:absolute;inset:0;background:linear-gradient(115deg,rgba(255,244,214,.0) 30%,rgba(255,236,190,.55) 48%,rgba(255,244,214,0) 62%)}
.accord-window{position:absolute;left:7%;top:12%;width:26%;height:56%;background:linear-gradient(#cfe3b8,#f7f1d8);border:12px solid #f7f1e6;box-shadow:inset 0 0 0 3px #e4d3b8}
.accord-piano{position:absolute;left:34%;right:10%;bottom:24%;height:26%;background:linear-gradient(#6a3d28,#3a2218);border-radius:6px}
.accord-keys{position:absolute;left:8%;right:8%;bottom:12%;height:40%;display:flex;gap:3px}
.accord-keys button{flex:1;border:0;background:linear-gradient(#fff,#efe6d4);border-radius:0 0 5px 5px}
.accord-title{position:absolute;right:12%;top:28%;display:flex;flex-direction:column;align-items:center;color:#fff;text-shadow:0 2px 12px rgba(80,40,20,.35);font-size:clamp(42px,8vw,84px);line-height:.9}
.accord-title em{font-style:italic;font-size:.42em;letter-spacing:.08em}
.accord-links,.accord-credit{position:absolute;left:0;right:0;text-align:center}
.accord-links{bottom:14%}
.accord-start{position:absolute;left:50%;bottom:8%;transform:translateX(-50%);border:0;background:#3a2218;color:#fff;border-radius:999px;padding:12px 22px}
.accord-credit{bottom:10px;font-size:12px;padding:0 16px;color:#6a5346}
@media(max-width:700px){.accord-window{opacity:.5}.accord-piano{left:8%;right:8%;bottom:30%}.accord-title{right:8%;top:18%}}
`;

const studioCss = `
.accord-studio{min-height:100vh;background:#faf7ef;color:#352422;font-family:Georgia,"Songti SC",serif;padding:58px 16px 24px}
.accord-studio header,.accord-studio .row,.accord-studio nav{display:flex;justify-content:space-between;align-items:center;gap:8px}
.accord-studio header i{display:inline-block;width:6px;height:6px;border-radius:50%;background:#7e2c36;margin:0 8px}
.accord-studio main{display:grid;grid-template-columns:1.2fr .8fr;gap:24px;max-width:1040px;margin:18px auto}
.accord-studio nav button,.accord-studio .notes button,.accord-studio .formula button,.accord-studio .row button,.accord-studio aside button{border:1px solid #ded4c6;background:#fff;border-radius:999px;padding:8px 12px;margin:4px 4px 0 0}
.accord-studio nav button[aria-pressed=true]{background:#7e2c36;color:#fff}
.accord-studio .notes i{display:inline-block;width:10px;height:10px;border-radius:50%;margin-right:6px}
.accord-studio .formula{margin-top:16px}
.accord-studio .bottle{width:120px;height:180px;border:3px solid #ded4c6;border-radius:16px 16px 28px 28px;position:relative;overflow:hidden;background:#fff}
.accord-studio .bottle i{position:absolute;left:0;right:0;bottom:0;background:rgba(255,255,255,.28)}
.accord-studio aside input{display:block;width:100%;margin:8px 0;padding:8px;border:1px solid #ded4c6;border-radius:8px}
.accord-studio .credit{font-size:12px;color:#795f56}
.gift{position:fixed;inset:0;background:rgba(40,24,16,.4);display:grid;place-items:center;padding:16px}
.gift>div{background:#fff8ee;border-radius:16px;padding:20px;width:min(360px,100%);text-align:center}
@media(max-width:800px){.accord-studio main{grid-template-columns:1fr}}
`;

export default AccordPage;
