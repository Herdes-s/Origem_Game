import { TILE_SIZE } from "../data/map";
import { getCurrentMap } from "../data/maps";
import { isTileSolid, isTileWater } from "../data/tiles";
import type { TileMap } from "../types/game"

export function pixelToTile(pixel: number): number {
  return Math.floor(pixel / TILE_SIZE);
}

export function isSolid(
  tileX: number,
  tileY: number,
  map?: TileMap,
): boolean {
  const activeMap = map ?? getCurrentMap().tiles;
  const row = activeMap[tileY];
  const tile = row?.[tileX];
  return isTileSolid(tile);
}

// Fração da velocidade normal (player e inimigo) dentro da água — 10%,
// então "nadar" é bem mais lento que andar, mas não trava totalmente.
export const WATER_SPEED_MULTIPLIER = 0.1;

// Confere o tile num PONTO (x,y em pixels do mundo) — usado pra saber
// se o player/inimigo está "na água" agora, tanto pra aplicar
// WATER_SPEED_MULTIPLIER quanto pra trocar a sprite (ver
// playerMovement.ts, enemyAI.ts, renderPlayer.ts, renderEnemies.ts).
// Só olha o tile do PONTO em si (não os 4 cantos como wouldCollide) —
// suficiente pra esse efeito, não precisa ser tão rigoroso quanto
// colisão de verdade.
export function isWaterAt(x: number, y: number, map?: TileMap): boolean {
  const activeMap = map ?? getCurrentMap().tiles;
  const row = activeMap[pixelToTile(y)];
  const tile = row?.[pixelToTile(x)];
  return isTileWater(tile);
}

const MARGIN = 24;

export function wouldCollide(nextX: number, nextY: number): boolean {
  const left = pixelToTile(nextX - MARGIN);
  const right = pixelToTile(nextX + MARGIN);
  const top = pixelToTile(nextY - MARGIN);
  const bottom = pixelToTile(nextY + MARGIN);

  return (
    isSolid(left, top) ||
    isSolid(right, top) ||
    isSolid(left, bottom) ||
    isSolid(right, bottom)
  );
}
