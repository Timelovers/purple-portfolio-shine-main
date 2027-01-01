import { Link } from "react-router-dom";
import { useEffect } from "react";
import "@/styles/play.css";

const toys = [
  { to: "/play/faraway", title: "远方来信", desc: "给想念的朋友写一封短信，信会折成纸飞机，飞到对方的城市。", art: "/play-assets/faraway-map.jpg" },
  { to: "/play/doodle", title: "亲爱的涂鸦", desc: "新年小街上挂着一张刮刮卡。刮开看看别人留下的画。", art: "/play-assets/deardoodle-street.jpg" },
  { to: "/play/accord", title: "闻弦", desc: "阳光琴房里按琴键调一瓶音乐香水，封瓶后装进礼盒。", art: "/play-assets/accord-piano-room.jpg" },
  { to: "/play/receipt", title: "年度小票", desc: "把这一年做成一张小票，贴上贴纸，保存或打印。", art: "receipt" },
  { to: "/play/pass", title: "新年登机牌", desc: "写下名字、年龄和新年目标，领取一张飞往新一年的登机牌。", art: "/play-assets/flight2027-sky.jpg" },
  { to: "/play/kiri", title: "雪夜明信片", desc: "在雪山木屋小镇里，把照片折成纪念明信片。", art: "/play-assets/kiri-snow-village.jpg" },
  { to: "/play/fireworks", title: "你值得一场烟花", desc: "把涂鸦放进夜空，看它变成一场烟花。", art: "/play-assets/fireworks-skyline.jpg" },
  { to: "/play/bakery", title: "烘焙收益表", desc: "粉白格子桌布上的甜品店菜单，按每小时利润排序。", art: "bakery" },
];

const PlayHubPage = () => {
  useEffect(() => {
    document.title = "新年小站";
  }, []);

  return (
    <div className="play-hub">
      <div className="paper-grain" aria-hidden="true" />
      <div className="play-hub-inner">
        <Link to="/" className="play-back play-back-paper">← 回到首页</Link>
        <h1>新年小站</h1>
        <p className="play-hub-lead">八个小站，封面就是各自的画面。点进去就能玩，内容只留在这台设备上。</p>
        <div className="play-grid">
          {toys.map((toy) => (
            <Link key={toy.to} to={toy.to} className="play-card">
              <div className="play-card-art">
                {toy.art === "receipt" ? (
                  <div className="thumb-receipt">
                    <em>2026</em>
                    <i />
                    <i />
                    <i />
                    <b>YEARLY RECEIPT</b>
                  </div>
                ) : toy.art === "bakery" ? (
                  <div className="thumb-bakery">
                    <span />
                    <b>烘焙与收益</b>
                    <i>🍰 🥐 🍪</i>
                  </div>
                ) : (
                  <img src={toy.art} alt="" />
                )}
              </div>
              <h2>{toy.title}</h2>
              <p>{toy.desc}</p>
              <span>进去玩 →</span>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
};

export default PlayHubPage;
