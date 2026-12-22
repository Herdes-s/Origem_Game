import type { PlotStage } from "./farm";

// Snapshot só pra DESENHO: o GamePage atualiza (setFarmRenderState) sempre que
// os canteiros mudam e o renderer do mapa lê daqui, sem passar props pelo loop.
export type PlotRender = { stage: PlotStage; watered: boolean; cropId?: string };
let snapshot: Record<string, PlotRender> = {};

export function setFarmRenderState(next: Record<string, PlotRender>): void {
  snapshot = next;
}

export function getFarmRenderState(): Record<string, PlotRender> {
  return snapshot;
}

// Desenha a cultura em cima do canteiro (centro cx,cy; canteiro de 64px).
export function drawPlot(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: PlotRender | undefined): void {
  if (!r) return;
  ctx.save();
  if (r.watered) {
    ctx.fillStyle = "rgba(30, 60, 110, 0.28)"; // terra molhada escurece
    ctx.fillRect(cx - 26, cy - 26, 52, 52);
  }
  if (r.stage === "vazio") {
    ctx.fillStyle = "rgba(90, 130, 60, 0.55)"; // capim: ainda sem arar
    ctx.fillRect(cx - 26, cy - 26, 52, 52);
  }
  const stem = r.stage === "murcho" ? "#7c5a2a" : "#3fa34d";
  const draw = (h: number, leaves: number) => {
    ctx.strokeStyle = stem;
    ctx.fillStyle = stem;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(cx, cy + 14);
    ctx.lineTo(cx, cy + 14 - h);
    ctx.stroke();
    for (let i = 0; i < leaves; i++) {
      const y = cy + 14 - h * ((i + 1) / (leaves + 1));
      ctx.beginPath();
      ctx.ellipse(cx + (i % 2 ? 7 : -7), y, 6, 3, i % 2 ? -0.5 : 0.5, 0, Math.PI * 2);
      ctx.fill();
    }
  };
  switch (r.stage) {
    case "semente":
      ctx.fillStyle = "#c9a066";
      ctx.beginPath();
      ctx.arc(cx, cy + 6, 4, 0, Math.PI * 2);
      ctx.fill();
      break;
    case "broto":
      draw(14, 2);
      break;
    case "maduro":
      draw(24, 4);
      break;
    case "pronto":
      draw(26, 4);
      ctx.fillStyle = r.cropId === "fruto_solar" ? "#ffd23a" : "#e5484d";
      for (const [dx, dy] of [[-9, -10], [8, -4], [-2, -18]]) {
        ctx.beginPath();
        ctx.arc(cx + dx, cy + dy, 5, 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    case "murcho":
      draw(12, 1);
      break;
    default:
      break;
  }
  ctx.restore();
}
