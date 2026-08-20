import type { Position } from "../../../types/game";
import type { HarvestChannel } from "../../../entities/items/world/harvestChannel";
import { roundRect } from "../utils/canvasHelpers";

const BAR_W = 60;
const BAR_H = 8;
const BAR_RADIUS = 3;
const OFFSET_Y = -46; // acima da cabeça do player

// Barra de progresso do canal de coleta — lida DIRETO do ref a cada
// frame (mesmo padrão de renderPlayer/renderEnemies), sem passar por
// React state. Só desenha quando existe um canal ativo.
export function renderHarvestBar(
  ctx: CanvasRenderingContext2D,
  channel: HarvestChannel | null,
  playerPos: Position,
  camX: number,
  camY: number,
) {
  if (!channel) return;

  const percent = Math.max(0, Math.min(1, channel.elapsedMs / channel.yieldConfig.harvestMs));

  const barX = Math.round(playerPos.x - camX - BAR_W / 2);
  const barY = Math.round(playerPos.y - camY + OFFSET_Y);

  ctx.fillStyle = "#1e293b";
  roundRect(ctx, barX, barY, BAR_W, BAR_H, BAR_RADIUS);
  ctx.fill();

  ctx.fillStyle = "#facc15";
  const filledW = Math.max(1, percent * BAR_W);
  roundRect(ctx, barX, barY, filledW, BAR_H, BAR_RADIUS);
  ctx.fill();

  ctx.strokeStyle = "#0f172a";
  ctx.lineWidth = 1.5;
  roundRect(ctx, barX, barY, BAR_W, BAR_H, BAR_RADIUS);
  ctx.stroke();
}