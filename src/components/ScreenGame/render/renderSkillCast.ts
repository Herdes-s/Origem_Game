import type { Position } from "../../../types/game";
import type { SkillCast } from "../../../entities/skills/skillCast";
import { getSkillDefinition } from "../../../entities/skills/skillRegistry";
import { TILE_SIZE } from "../../../data/map";

// Aviso visual da preparação de habilidade do PLAYER (v0.6) — espelho do
// renderEnemySkillTelegraph.ts, mas CRESCENDO (o anel enche até fechar =
// a habilidade sai). Além do anel de progresso em volta do player, mostra
// ONDE ela vai pegar: curto alcance = círculo do alcance; longo alcance =
// linha até onde o projétil chega. Lido direto do ref a cada frame, sem
// React state. Desenhado dentro do ctx.scale(ZOOM), em coordenadas de
// mundo (mesmo espaço dos outros avisos).
export function renderSkillCast(
  ctx: CanvasRenderingContext2D,
  cast: SkillCast | null,
  playerPos: Position,
  camX: number,
  camY: number,
) {
  if (!cast) return;
  const def = getSkillDefinition(cast.skillId);
  if (!def) return;

  const progress = Math.max(0, Math.min(1, cast.elapsedMs / cast.totalMs));
  const x = playerPos.x - camX;
  const y = playerPos.y - camY - 10;
  const rangePx = def.rangeDistance * TILE_SIZE;

  ctx.save();
  ctx.strokeStyle = def.color;
  ctx.fillStyle = def.color;

  // Onde vai pegar (fica mais forte conforme enche).
  ctx.globalAlpha = 0.2 + progress * 0.25;
  ctx.lineWidth = 2;
  ctx.setLineDash([6, 5]);
  if (def.range === "curto") {
    ctx.beginPath();
    ctx.arc(x, y, rangePx, 0, Math.PI * 2);
    ctx.stroke();
  } else if (cast.aimAt) {
    const dx = cast.aimAt.x - playerPos.x;
    const dy = cast.aimAt.y - playerPos.y;
    const dist = Math.hypot(dx, dy) || 1;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + (dx / dist) * rangePx, y + (dy / dist) * rangePx);
    ctx.stroke();
  }
  ctx.setLineDash([]);

  // Anel de progresso em volta do player.
  const ringRadius = 20;
  ctx.globalAlpha = 0.3;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(x, y, ringRadius, 0, Math.PI * 2);
  ctx.stroke();

  ctx.globalAlpha = 0.9;
  ctx.beginPath();
  ctx.arc(x, y, ringRadius, -Math.PI / 2, -Math.PI / 2 + progress * Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}
