import { Link } from "react-router-dom";
import { useEffect } from "react";
import "@/styles/play.css";

const toys = [
  {
    to: "/play/faraway",
    title: "远方来信",
    desc: "给想念的朋友写一封短信，信会折成纸飞机，按缩短后的飞行时间飞到对方的城市。",
    art: "linear-gradient(160deg,#7ec8e3,#f3e0b5 55%,#d98b5f)",
  },
  {
    to: "/play/doodle",
    title: "亲爱的涂鸦",
    desc: "新年小街上挂着一张刮刮卡。刮开看看别人留下的画，也可以自己画一张放进信箱。",
    art: "linear-gradient(180deg,#2a1848,#6b3a78 60%,#f2c14e)",
  },
  {
    to: "/play/accord",
    title: "闻弦",
    desc: "在洒满阳光的琴房里按琴键，每一滴音符都是一滴香料。封瓶之后，把它装进礼盒。",
    art: "linear-gradient(135deg,#f6e2c4,#c9a36a 50%,#6b3f2a)",
  },
  {
    to: "/play/receipt",
    title: "年度小票",
    desc: "把这一年写成一张像素购物小票，贴上贴纸，打印或下载带走。",
    art: "linear-gradient(180deg,#d7ecff,#ffffff 40%,#9ec9f5)",
  },
  {
    to: "/play/pass",
    title: "新年登机牌",
    desc: "写下名字、年龄和新年目标，领取一张飞往新一年的插画登机牌。",
    art: "linear-gradient(180deg,#7ec8f0,#f6d27a 48%,#2f4d6e)",
  },
  {
    to: "/play/kiri",
    title: "雪夜明信片",
    desc: "在像素雪镇里，把一张照片折成纪念明信片，可切换照片、拍立得和像素工艺。",
    art: "linear-gradient(180deg,#f3d7a1,#c9d7ef 45%,#2f5d45)",
  },
  {
    to: "/play/fireworks",
    title: "你值得一场烟花",
    desc: "把涂鸦或照片放进夜空，看它变成一场配乐烟花，最后把愿望写在天上。",
    art: "linear-gradient(180deg,#0b1020,#1c2744 55%,#f0b35a)",
  },
  {
    to: "/play/bakery",
    title: "烘焙收益表",
    desc: "粉白格子桌布上的甜品店菜单。调整烤箱和案台等级，看看每小时谁最赚钱。",
    art: "repeating-linear-gradient(90deg,#f7c6d4 0 16px,#fff6f8 16px 32px)",
  },
];

const PlayHubPage = () => {
  useEffect(() => {
    document.title = "新年小站";
  }, []);

  return (
    <div className="play-hub">
      <div className="play-hub-inner">
        <Link to="/" className="play-back">
          ← 回到首页
        </Link>
        <h1>新年小站</h1>
        <p className="play-hub-lead">
          八个可以动手玩的小作品：写信、刮卡、调香、打小票、领登机牌、做明信片、放烟花、算甜品账。都在这台设备上完成，不会上传你的内容。闻弦的调香计算来自公开的 MIT 套件，其余作品按原作的结构和互动重新做了一遍。
        </p>
        <div className="play-grid">
          {toys.map((toy) => (
            <Link key={toy.to} to={toy.to} className="play-card">
              <div className="play-card-art" style={{ background: toy.art }} />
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
