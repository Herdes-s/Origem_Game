import type { Projectile } from "../../../entities/skills/projectile";

// Projétil de habilidade de longo alcance (v0.6, parte 8) — círculo
// colorido simples (cor da própria habilidade) com um rastro curto atrás
// dele, só pra dar noção de direção. Placeholder até existir sprite
// própria por habilidade. Desenhado dentro do ctx.scale(ZOOM), em
// coordenadas de mundo (mesmo espaço de renderDamageNumbers).
export function renderProjectiles(
  ctx: CanvasRenderingContext2D,
  projectiles: Projectile[],
  camX: number,
  camY: number,
  viewW: number,
  viewH: number,
) {
  for (const p of projectiles) {
    const x = p.x - camX;
    const y = p.y - camY;

    if (x < -40 || x > viewW + 40 || y < -40 || y > viewH + 40) continue;

    ctx.save();

    // Rastro — um traço curto na direção de onde ele veio
    ctx.strokeStyle = p.color;
    ctx.globalAlpha = 0.35;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(x - p.dirX * 14, y - p.dirY * 14);
    ctx.lineTo(x, y);
    ctx.stroke();

    // Corpo do projétil
    ctx.globalAlpha = 1;
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(x, y, 6, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }
}
