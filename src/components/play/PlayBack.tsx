import { Link } from "react-router-dom";

type PlayBackProps = {
  light?: boolean;
};

const PlayBack = ({ light = false }: PlayBackProps) => {
  return (
    <Link
      to="/play"
      className={`play-back ${light ? "play-back-light" : ""}`}
    >
      ← 回到小站列表
    </Link>
  );
};

export default PlayBack;
