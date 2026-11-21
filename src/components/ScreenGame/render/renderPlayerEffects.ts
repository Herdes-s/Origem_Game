import type { Position } from "../../../types/game";
import {
  EFFECT_SPRITES,
  effectSpriteKey,
} from "../../../entities/effects/effectSprites";

// Efeitos de status por cima do player (v0.6) — queimadura em chamas,
// sangramento pingando, etc. (ver effects/effectSprites.ts). Desenhado logo
// depois do player, no mesmo quadro de 64 px centrado nele, em loop pelo
// relógio (independe da animação do player). `effectIds` = ids dos efeitos
// ATIVOS agora (sem os pausados). Sem imagem carregada ainda, não desenha.
export function renderPlayerEffects(
  ctx: CanvasRenderingContext2D,
  pos: Position,
  camX: number,
  camY: number,
  effectIds: string[],
  sprites: Map<string, HTMLImageElement>,
) {
  if (effectIds.length === 0) return;
  const now = performance.now();
  const screenX = pos.x - camX;
  const screenY = pos.y - camY;

  ctx.save();
  ctx.imageSmoothingEnabled = false; // pixel art
  for (const id of effectIds) {
    const cfg = EFFECT_SPRITES[id];
    const img = cfg ? sprites.get(effectSpriteKey(id)) : undefined;
    if (!cfg || !img) continue;
    const frame = Math.floor(now / cfg.frameMs) % cfg.frames;
    ctx.drawImage(
      img,
      frame * cfg.frameSize, 0, cfg.frameSize, cfg.frameSize,
      Math.round(screenX - cfg.drawSize / 2),
      Math.round(screenY - cfg.drawSize / 2),
      cfg.drawSize, cfg.drawSize,
    );
  }
  ctx.restore();
}
