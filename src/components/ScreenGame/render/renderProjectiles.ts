import type { Projectile } from "../../../entities/skills/projectile";
import { SKILL_SPRITES } from "../../../entities/skills/skillSprites";

// Projétil de habilidade de longo alcance — com sprite (v0.6): o sheet da
// magia em LOOP (frame pelo relógio, independente do projétil) girado na
// direção em que ele voa. Sem sprite (ou imagem ainda não carregada)
// cai no círculo colorido de antes. Desenhado dentro do ctx.scale(ZOOM),
// em coordenadas de mundo (mesmo espaço de renderDamageNumbers).
export function renderProjectiles(
  ctx: CanvasRenderingContext2D,
  projectiles: Projectile[],
  sprites: Map<string, HTMLImageElement>,
  camX: number,
  camY: number,
  viewW: number,
  viewH: number,
) {
  const now = performance.now();

  for (const p of projectiles) {
    const x = p.x - camX;
    const y = p.y - camY;

    if (x < -40 || x > viewW + 40 || y < -40 || y > viewH + 40) continue;

    const cfg = p.spriteKey ? SKILL_SPRITES[p.spriteKey] : undefined;
    const img = p.spriteKey ? sprites.get(p.spriteKey) : undefined;

    ctx.save();

    if (cfg && img) {
      const frame = Math.floor(now / cfg.frameMs) % cfg.frames;
      ctx.imageSmoothingEnabled = false; // pixel art — sem borrar na ampliação
      ctx.translate(x, y);
      if (cfg.rotate) ctx.rotate(Math.atan2(p.dirY, p.dirX));
      ctx.drawImage(
        img,
        frame * cfg.frameSize, 0, cfg.frameSize, cfg.frameSize,
        -cfg.drawSize / 2, -cfg.drawSize / 2, cfg.drawSize, cfg.drawSize,
      );
      ctx.restore();
      continue;
    }

    // Fallback sem sprite — rastro curto + círculo da cor da habilidade
    ctx.strokeStyle = p.color;
    ctx.globalAlpha = 0.35;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(x - p.dirX * 14, y - p.dirY * 14);
    ctx.lineTo(x, y);
    ctx.stroke();

    ctx.globalAlpha = 1;
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(x, y, 6, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }
}
