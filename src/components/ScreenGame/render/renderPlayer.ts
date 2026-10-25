import type { AttackState, Position } from "../../../types/game";
import {
  PLAYER_ATTACK_SPRITE,
  PLAYER_ATTACK_SPRITE_BY_TOOL,
  PLAYER_HARVEST_SPRITE_BY_TOOL,
  PLAYER_IDLE_SPRITE,
  PLAYER_SWIM_SPRITE,
  PLAYER_WALK_SPRITE,
} from "../../../entities/player/playerSprite";
import { DIRECTION_ROW } from "../../../entities/combat/directionRow";
import { PLAYER_CONFIG } from "../../../entities/player/player";
import { drawSpriteWithHitFlash } from "../utils/hitFlash";
import { isWaterAt } from "../../../utils/collision";

// Desenha o player: escolhe o ARQUIVO certo (colheita > attack > nado >
// walk > idle — são sheets separadas) conforme o canal de coleta,
// attack.active, se está na água (ver TILE.WATER) e se está se movendo,
// e a LINHA certa dentro dele pela direção. Com flash vermelho ao levar
// dano (ou fallback em quadrado sem sprite).
//
// `equippedToolId` é a ferramenta/arma na mão direita agora (troca a
// sheet de ATAQUE se tiver entrada em PLAYER_ATTACK_SPRITE_BY_TOOL,
// senão cai no soco genérico). `harvestToolId` é o requiredTool do que
// está sendo colhido AGORA (harvestChannelRef.current?.yieldConfig.
// requiredTool, ver ScreenGame/index.tsx) — undefined = não tem canal
// ativo, ou o yield não pede ferramenta (aí não troca de sprite).
export function renderPlayer(
  ctx: CanvasRenderingContext2D,
  pos: Position,
  camX: number,
  camY: number,
  direction: string,
  attack: AttackState,
  moving: boolean,
  frameIndex: number,
  idleFrameIndex: number,
  attackFrameIndex: number,
  harvestFrameIndex: number,
  equippedToolId: string | null,
  harvestToolId: string | undefined,
  sprites: Map<string, HTMLImageElement>,
  flashCanvas: HTMLCanvasElement | null,
  flashCtx: CanvasRenderingContext2D | null,
) {
  const screenX = pos.x - camX;
  const screenY = pos.y - camY;

  const harvestSpriteMeta = harvestToolId ? PLAYER_HARVEST_SPRITE_BY_TOOL[harvestToolId] : undefined;
  const attackSpriteMeta = equippedToolId ? PLAYER_ATTACK_SPRITE_BY_TOOL[equippedToolId] : undefined;

  const isHarvesting = !!harvestSpriteMeta;
  // Ataque normal (attack.active) OU animação de HABILIDADE recém-usada
  // (attack.skillAnimFrames, só visual) — as duas mostram o mesmo golpe da
  // ferramenta equipada (ou o soco). Na água a habilidade não troca o sprite
  // de nado (mesma regra do ataque normal, que nem liga lá).
  const isAttacking = attack.active || ((attack.skillAnimFrames ?? 0) > 0 && !isWaterAt(pos.x, pos.y));
  const isAttackingWithTool = isAttacking && !!attackSpriteMeta;
  const isAttackingBarehanded = isAttacking && !isAttackingWithTool;
  // Ataque já vem bloqueado na água pelo playerMovement.ts (attack.active
  // nunca liga lá dentro estando na água), então isSwimming só concorre
  // de verdade com moving/idle — a ordem de prioridade aqui é só pra
  // deixar explícito, caso isso mude no futuro.
  const isSwimming = !isHarvesting && !isAttacking && isWaterAt(pos.x, pos.y);

  const spriteKey = isHarvesting
    ? `player_harvest_${harvestToolId}`
    : isAttackingWithTool
      ? `player_attack_${equippedToolId}`
      : isAttackingBarehanded
        ? "player_attack"
        : isSwimming
          ? "player_swim"
          : moving
            ? "player_walk"
            : "player_idle";
  const sprite = sprites.get(spriteKey) ?? null;

  if (!sprite) {
    ctx.fillStyle = attack.hitFlash > 0 ? "#ef4444" : "#fde68a";
    ctx.fillRect(Math.round(screenX) - 10, Math.round(screenY) - 10, 20, 20);
    return;
  }

  const spriteMeta = isHarvesting
    ? harvestSpriteMeta!
    : isAttackingWithTool
      ? attackSpriteMeta!
      : isAttackingBarehanded
        ? PLAYER_ATTACK_SPRITE
        : isSwimming
          ? PLAYER_SWIM_SPRITE
          : moving
            ? PLAYER_WALK_SPRITE
            : PLAYER_IDLE_SPRITE;
  // Nado reaproveita o MESMO ciclo de frames de walk/idle (não tem
  // contador próprio) — só troca qual sheet é lida.
  const activeFrameIndex = isHarvesting
    ? harvestFrameIndex % spriteMeta.frameCount
    : isAttacking
      ? attackFrameIndex
      : moving
        ? frameIndex
        : idleFrameIndex;

  const srcX = activeFrameIndex * spriteMeta.frameW;
  const srcY = DIRECTION_ROW[direction as keyof typeof DIRECTION_ROW] * spriteMeta.frameH;

  const destX = Math.round(screenX - spriteMeta.frameW / 2);
  const destY = Math.round(screenY - spriteMeta.frameH / 2);

  if (attack.hitFlash > 0 && flashCanvas && flashCtx) {
    drawSpriteWithHitFlash(
      ctx,
      flashCanvas,
      flashCtx,
      sprite,
      srcX,
      srcY,
      spriteMeta.frameW,
      spriteMeta.frameH,
      destX,
      destY,
      (attack.hitFlash / PLAYER_CONFIG.hitFlashDuration) * 0.9,
    );
  } else {
    ctx.drawImage(
      sprite,
      srcX,
      srcY,
      spriteMeta.frameW,
      spriteMeta.frameH,
      destX,
      destY,
      spriteMeta.frameW,
      spriteMeta.frameH,
    );
  }
}