import { Link } from "react-router-dom";

type PlayBackProps = {
  light?: boolean;
  tone?: "ink" | "stamp" | "serif" | "pixel" | "film" | "doodle" | "paper";
};

const PlayBack = ({ light = false, tone }: PlayBackProps) => {
  return (
    <Link to="/play" className={`play-back ${light ? "play-back-light" : ""} ${tone ? `play-back-${tone}` : ""}`}>
      ← 回到小站列表
    </Link>
  );
};

export default PlayBack;
