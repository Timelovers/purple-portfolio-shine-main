function px(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, color: string) {
  ctx.fillStyle = color;
  ctx.fillRect(x, y, w, h);
}

function pine(ctx: CanvasRenderingContext2D, x: number, y: number, night: boolean) {
  const leaf = night ? "#1d4a38" : "#2f6a48";
  const snow = night ? "#d7e4f2" : "#f7fbff";
  const trunk = "#6a4630";
  px(ctx, x + 5, y + 18, 3, 8, trunk);
  px(ctx, x + 2, y + 12, 9, 7, leaf);
  px(ctx, x + 3, y + 7, 7, 6, leaf);
  px(ctx, x + 4, y + 2, 5, 6, leaf);
  px(ctx, x + 3, y + 2, 4, 2, snow);
  px(ctx, x + 2, y + 8, 3, 2, snow);
  px(ctx, x + 7, y + 13, 4, 2, snow);
}

export function paintPixelTown(target: HTMLCanvasElement, night: boolean) {
  const src = document.createElement("canvas");
  src.width = 320;
  src.height = 180;
  const ctx = src.getContext("2d");
  if (!ctx) return;
  ctx.imageSmoothingEnabled = false;

  if (night) {
    px(ctx, 0, 0, 320, 180, "#1a2744");
    for (let i = 0; i < 48; i += 1) px(ctx, (i * 37) % 320, (i * 19) % 78, 1, 1, "#f4efe4");
    px(ctx, 248, 18, 10, 10, "#f4e7b0");
    px(ctx, 252, 18, 6, 4, "#1a2744");
  } else {
    px(ctx, 0, 0, 320, 180, "#f6e7c4");
    px(ctx, 0, 70, 320, 40, "#f3d7b0");
    px(ctx, 214, 28, 28, 28, "#ffe7a0");
    px(ctx, 220, 22, 16, 8, "#fff3c8");
  }

  const far = night ? "#6d7ea8" : "#d7c4e4";
  const mid = night ? "#8ea0c4" : "#efe4f4";
  const near = night ? "#c5d2ea" : "#f7f1fb";
  for (let x = 0; x < 320; x += 2) {
    const y1 = 74 + Math.round(Math.abs(Math.sin(x / 22)) * 18 + Math.abs(Math.sin(x / 9)) * 6);
    const y2 = 90 + Math.round(Math.abs(Math.sin(x / 16 + 1)) * 16);
    px(ctx, x, y1, 2, 180 - y1, far);
    px(ctx, x, y2, 2, 180 - y2, mid);
    px(ctx, x, y2, 2, 4, near);
  }

  px(ctx, 0, 128, 320, 52, night ? "#d5deee" : "#f4f7fb");
  px(ctx, 0, 128, 320, 4, night ? "#eef3fb" : "#ffffff");

  for (let i = 0; i < 14; i += 1) pine(ctx, 8 + i * 22, 104 + (i % 3) * 3, night);
  pine(ctx, 250, 100, night);
  pine(ctx, 286, 108, night);

  px(ctx, 36, 108, 52, 28, "#8a5a38");
  px(ctx, 32, 96, 60, 16, "#c4453c");
  px(ctx, 40, 92, 44, 8, "#a33832");
  px(ctx, 54, 86, 8, 10, "#6a4630");
  px(ctx, 44, 116, 10, 10, night ? "#f2c14e" : "#f6e2b8");
  px(ctx, 68, 116, 10, 10, night ? "#f2c14e" : "#f6e2b8");
  px(ctx, 56, 122, 10, 14, "#5a3824");
  px(ctx, 34, 96, 56, 3, "#f7fbff");

  px(ctx, 118, 112, 4, 22, "#6a4630");
  px(ctx, 112, 104, 16, 12, "#f4efe4");
  px(ctx, 116, 107, 8, 6, "#c4453c");
  px(ctx, 114, 102, 12, 3, "#f7fbff");

  const flags = ["#f2c14e", "#e36b6b", "#7eb7d6", "#f0b4c8", "#8dcc74"];
  for (let i = 0; i < 9; i += 1) {
    px(ctx, 96 + i * 12, 88, 8, 6, flags[i % flags.length]);
  }
  px(ctx, 94, 87, 112, 1, "#6a4630");

  if (!night) {
    px(ctx, 268, 132, 10, 6, "#d4783c");
    px(ctx, 276, 128, 6, 6, "#d4783c");
    px(ctx, 280, 126, 2, 2, "#3b2a22");
    px(ctx, 292, 136, 8, 6, "#c9b08a");
    px(ctx, 298, 132, 4, 5, "#c9b08a");
  } else {
    for (let i = 0; i < 30; i += 1) px(ctx, (i * 29) % 320, 90 + ((i * 17) % 80), 1, 1, "#ffffff");
  }

  const out = target.getContext("2d");
  if (!out) return;
  target.width = target.clientWidth * 2 || 1280;
  target.height = target.clientHeight * 2 || 720;
  out.imageSmoothingEnabled = false;
  out.drawImage(src, 0, 0, target.width, target.height);
}

export function paintPixelThumb(canvas: HTMLCanvasElement, kind: string, night = false) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  canvas.width = 128;
  canvas.height = 88;
  ctx.imageSmoothingEnabled = false;
  const sky = night ? "#243656" : "#d7e6f4";
  px(ctx, 0, 0, 128, 88, sky);

  if (kind === "alps") {
    px(ctx, 0, 0, 128, 88, "#f4cbb4");
    px(ctx, 0, 22, 128, 18, "#f8dcc8");
    px(ctx, 96, 10, 14, 14, "#ffe7a0");
    for (let x = 0; x < 128; x += 1) {
      const peak = 28 + Math.round(Math.abs(Math.sin(x / 11)) * 16 + Math.abs(Math.sin(x / 5)) * 6);
      px(ctx, x, peak, 1, 60, x < 64 ? "#7f96b8" : "#6d86aa");
      px(ctx, x, peak, 1, 7, "#f7fbff");
    }
    px(ctx, 0, 66, 128, 22, "#eef4fb");
    px(ctx, 48, 58, 18, 12, "#8a5a38");
    px(ctx, 44, 52, 26, 8, "#c4453c");
    px(ctx, 54, 62, 5, 5, "#f2c14e");
    pine(ctx, 12, 50, false);
    pine(ctx, 100, 48, false);
  } else if (kind === "fuji") {
    px(ctx, 0, 0, 128, 88, "#f8d4c6");
    px(ctx, 92, 10, 18, 18, "#f2c14e");
    px(ctx, 96, 14, 10, 10, "#ffe7a0");
    for (let x = 16; x < 112; x += 1) {
      const y = 68 - Math.round((1 - Math.abs(x - 64) / 48) * 48);
      px(ctx, x, y, 1, 70 - y, "#6f82a6");
      if (y < 38) px(ctx, x, y, 1, 10, "#f7fbff");
    }
    px(ctx, 0, 68, 128, 20, "#c5d8ea");
    px(ctx, 0, 68, 128, 3, "#eaf3fb");
    px(ctx, 18, 74, 16, 3, "#8aa0b8");
  } else if (kind === "kyoto") {
    px(ctx, 0, 0, 128, 88, "#f7d8c4");
    px(ctx, 0, 60, 128, 28, "#c9a27a");
    px(ctx, 86, 18, 8, 42, "#6a4630");
    px(ctx, 78, 28, 24, 5, "#c4453c");
    px(ctx, 80, 38, 20, 4, "#a33832");
    px(ctx, 82, 48, 16, 4, "#c4453c");
    px(ctx, 28, 36, 5, 26, "#6a4630");
    px(ctx, 52, 36, 5, 26, "#6a4630");
    px(ctx, 22, 30, 42, 6, "#c4453c");
    px(ctx, 18, 24, 50, 6, "#8d2f2a");
    px(ctx, 10, 40, 14, 14, "#d4653a");
    px(ctx, 8, 50, 10, 10, "#e08a3a");
    px(ctx, 108, 42, 12, 12, "#c4453c");
    px(ctx, 112, 52, 8, 8, "#e08a3a");
  } else if (kind === "paris") {
    px(ctx, 0, 0, 128, 88, "#1a2444");
    for (let i = 0; i < 22; i += 1) px(ctx, (i * 19) % 128, (i * 13) % 42, 1, 1, "#f4efe4");
    px(ctx, 62, 8, 3, 8, "#f2c14e");
    px(ctx, 60, 16, 7, 10, "#e8d2a4");
    px(ctx, 56, 26, 15, 4, "#d9c7a2");
    px(ctx, 52, 36, 23, 4, "#d9c7a2");
    px(ctx, 48, 48, 31, 4, "#c4b08a");
    px(ctx, 44, 60, 40, 6, "#b89a72");
    px(ctx, 58, 30, 3, 30, "#c4b08a");
    px(ctx, 66, 30, 3, 30, "#c4b08a");
    px(ctx, 0, 68, 128, 20, "#243656");
    px(ctx, 12, 46, 18, 22, "#2a3a62");
    px(ctx, 16, 52, 4, 5, "#f2c14e");
    px(ctx, 24, 52, 4, 5, "#f2c14e");
    px(ctx, 98, 42, 18, 26, "#2a3a62");
    px(ctx, 102, 48, 4, 5, "#f2c14e");
    px(ctx, 110, 48, 4, 5, "#e8b15a");
  } else if (kind === "hokkaido") {
    px(ctx, 0, 0, 128, 88, "#d5e4f4");
    px(ctx, 0, 46, 128, 42, "#f4f7fb");
    px(ctx, 0, 46, 128, 4, "#ffffff");
    for (let i = 0; i < 8; i += 1) px(ctx, 8 + i * 15, 40 + (i % 2), 10, 2, "#ffffff");
    pine(ctx, 10, 24, false);
    pine(ctx, 30, 20, false);
    pine(ctx, 96, 26, false);
    px(ctx, 58, 38, 26, 18, "#8a5a38");
    px(ctx, 54, 28, 34, 12, "#c4453c");
    px(ctx, 52, 26, 38, 4, "#f7fbff");
    px(ctx, 68, 46, 7, 7, "#f2c14e");
    px(ctx, 62, 50, 6, 6, "#5a3824");
  } else if (kind === "santorini") {
    px(ctx, 0, 0, 128, 88, "#7ec4ea");
    px(ctx, 0, 58, 128, 30, "#2f6e9e");
    px(ctx, 0, 54, 128, 6, "#f4efe4");
    px(ctx, 12, 36, 28, 22, "#f7fbff");
    px(ctx, 16, 22, 20, 16, "#2f6eae");
    px(ctx, 22, 14, 10, 10, "#2f6eae");
    px(ctx, 18, 42, 5, 8, "#8ec8ea");
    px(ctx, 48, 40, 26, 18, "#fffdf8");
    px(ctx, 52, 26, 18, 16, "#3d7ec4");
    px(ctx, 56, 18, 10, 10, "#3d7ec4");
    px(ctx, 84, 34, 30, 24, "#f7fbff");
    px(ctx, 90, 18, 18, 18, "#2f6eae");
    px(ctx, 94, 10, 10, 10, "#2f6eae");
    px(ctx, 100, 42, 5, 8, "#8ec8ea");
  } else if (kind === "venice") {
    px(ctx, 0, 0, 128, 88, "#f4cba6");
    px(ctx, 0, 56, 128, 32, "#3a6a86");
    px(ctx, 8, 24, 22, 34, "#d4896a");
    px(ctx, 14, 30, 5, 7, "#f2c14e");
    px(ctx, 34, 16, 18, 42, "#e8c48a");
    px(ctx, 40, 22, 5, 7, "#f2c14e");
    px(ctx, 58, 10, 8, 48, "#c4b08a");
    px(ctx, 56, 6, 12, 6, "#8d2f2a");
    px(ctx, 72, 26, 24, 32, "#c46b4a");
    px(ctx, 78, 32, 5, 7, "#f2c14e");
    px(ctx, 100, 22, 20, 36, "#f0d2a8");
    px(ctx, 28, 66, 48, 6, "#2a221c");
    px(ctx, 36, 62, 8, 5, "#3b2a22");
    px(ctx, 70, 58, 3, 10, "#6a4630");
  } else {
    px(ctx, 0, 0, 128, 88, "#1c2c4a");
    px(ctx, 0, 18, 128, 8, "#3d8a78");
    px(ctx, 0, 26, 128, 6, "#6ec4a8");
    px(ctx, 0, 32, 128, 5, "#8ad4c0");
    for (let x = 0; x < 128; x += 1) {
      const y = 40 + Math.round(Math.abs(Math.sin(x / 13)) * 12);
      px(ctx, x, y, 1, 48, "#7f93b0");
      px(ctx, x, y, 1, 5, "#f7fbff");
    }
    px(ctx, 0, 66, 128, 22, "#e8eef6");
    px(ctx, 22, 54, 16, 14, "#8a5a38");
    px(ctx, 18, 48, 24, 8, "#c4453c");
    px(ctx, 28, 58, 5, 5, "#f2c14e");
    px(ctx, 96, 12, 8, 8, "#f4e7b0");
  }
}
