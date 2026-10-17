import { SKILL_SPRITES } from "../../../entities/skills/skillSprites";
import type { SkillEffectInstance } from "../../../entities/skills/skillEffects";

// Efeitos de habilidade corpo a corpo (v0.6) — corte, impacto, estocada:
// toca o sheet UMA vez (um frame a cada `frameMs`) centrado no alvo,
// girado na direção do golpe quando o sprite pede (`rotate`). Desenhado
// dentro do ctx.scale(ZOOM), em coordenadas de mundo. Sem a imagem
// carregada ainda, simplesmente não desenha (o dano já aconteceu).
export function renderSkillEffects(
  ctx: CanvasRenderingContext2D,
  effects: SkillEffectInstance[],
  sprites: Map<string, HTMLImageElement>,
  camX: number,
  camY: number,
  viewW: number,
  viewH: number,
) {
  for (const effect of effects) {
    const cfg = SKILL_SPRITES[effect.spriteKey];
    const img = sprites.get(effect.spriteKey);
    if (!cfg || !img) continue;

    const x = effect.x - camX;
    const y = effect.y - camY;
    if (x < -cfg.drawSize || x > viewW + cfg.drawSize || y < -cfg.drawSize || y > viewH + cfg.drawSize) continue;

    const frame = Math.min(cfg.frames - 1, Math.floor(effect.elapsedMs / cfg.frameMs));

    ctx.save();
    ctx.imageSmoothingEnabled = false; // pixel art — sem borrar na ampliação
    ctx.translate(x, y);
    if (cfg.rotate) ctx.rotate(effect.angle);
    ctx.drawImage(
      img,
      frame * cfg.frameSize, 0, cfg.frameSize, cfg.frameSize,
      -cfg.drawSize / 2, -cfg.drawSize / 2, cfg.drawSize, cfg.drawSize,
    );
    ctx.restore();
  }
}
