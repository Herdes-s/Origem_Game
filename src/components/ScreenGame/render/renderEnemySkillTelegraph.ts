import type { Enemy } from "../../../entities/enemies/enemyTypes";
import { getSkillDefinition } from "../../../entities/skills/skillRegistry";

// Aviso visual (v0.6, parte 11) de que um monstro está preparando uma
// habilidade — anel pulsando na cor da própria habilidade, encolhendo
// conforme o tempo de preparação passa (quando o anel sumir, ela sai).
// Dá tempo do player reagir, como decidido. Desenhado dentro do
// ctx.scale(ZOOM), em coordenadas de mundo (mesmo espaço de
// renderProjectiles).
export function renderEnemySkillTelegraph(
  ctx: CanvasRenderingContext2D,
  enemies: Enemy[],
  camX: number,
  camY: number,
  viewW: number,
  viewH: number,
) {
  for (const enemy of enemies) {
    const telegraph = enemy.skillTelegraph;
    if (!telegraph) continue;

    const def = getSkillDefinition(telegraph.skillId);
    if (!def) continue;

    const x = enemy.x - camX;
    const y = enemy.y - camY;
    if (x < -40 || x > viewW + 40 || y < -40 || y > viewH + 40) continue;

    const totalMs = def.telegraphMs ?? 600;
    const progress = Math.max(0, Math.min(1, telegraph.remainingMs / totalMs));
    const radius = 14 + progress * 14; // encolhe conforme o tempo passa

    ctx.save();
    ctx.globalAlpha = 0.75;
    ctx.strokeStyle = def.color;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(x, y - 10, radius, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }
}
