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
  canvas.width = 96;
  canvas.height = 64;
  ctx.imageSmoothingEnabled = false;
  const sky = night ? "#243656" : "#d7e6f4";
  px(ctx, 0, 0, 96, 64, sky);
  if (kind === "alps" || kind === "fuji" || kind === "kashmir") {
    px(ctx, 0, 36, 96, 28, "#eef4fb");
    for (let x = 0; x < 96; x += 1) {
      const y = 28 + Math.round(Math.abs(Math.sin(x / 10)) * 16);
      px(ctx, x, y, 1, 40, kind === "fuji" ? "#8aa0c4" : "#9bb0c8");
      px(ctx, x, y, 1, 4, "#f7fbff");
    }
  } else if (kind === "konark" || kind === "agra" || kind === "jaipur") {
    px(ctx, 0, 44, 96, 20, "#e8c48a");
    px(ctx, 28, 22, 40, 24, kind === "agra" ? "#f4efe4" : "#d4893a");
    px(ctx, 40, 12, 16, 12, kind === "agra" ? "#f7f1e6" : "#c46b4a");
    px(ctx, 46, 8, 4, 6, "#f2c14e");
  } else if (kind === "mumbai") {
    px(ctx, 0, 40, 96, 24, "#3d6d8a");
    for (let i = 0; i < 8; i += 1) px(ctx, 6 + i * 11, 22 + (i % 3) * 4, 8, 22, "#f2b36d");
  } else if (kind === "kerala") {
    px(ctx, 0, 40, 96, 24, "#2f6b4e");
    px(ctx, 0, 36, 96, 8, "#7eb7a0");
    pine(ctx, 20, 18, false);
    pine(ctx, 50, 16, false);
  } else {
    px(ctx, 0, 42, 96, 22, "#6f8f78");
    px(ctx, 18, 24, 28, 20, "#8a5a38");
    px(ctx, 16, 18, 32, 8, "#c4453c");
  }
}
