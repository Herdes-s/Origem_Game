import { TILE_SIZE } from "../../data/map";
import { findTileCoords, isTileSolid, TILE } from "../../data/tiles";
import type { Enemy } from "./enemyTypes";
import { createEnemy } from "./enemyFactory";
import { createSpawnDen, type SpawnDen } from "./spawnDen";
import { getCurrentMap } from "../../data/maps";
import { getTierConfig } from "./raceConfigs";
import { rollLevelInRange } from "./enemyLeveling";
import type { TileMap } from "../../types/game";
import { getEventTime, type WorldEvents } from "../world/worldEvents";
import { spawnFauna } from "../fauna/faunaWorld";

const SPAWN_MARGIN_TILES = 2;
const WEAK_EXCLUDE_RADIUS = 400; // não nasce fraco perto demais de onde o player está

// Posição (pixel) do ponto de partida do mapa ATUAL — usado pra montar o
// player na primeira vez e como origem do raio de exclusão de spawn.
export function getMapStartPixel(): { x: number; y: number } {
  const map = getCurrentMap();
  return {
    x: map.startTx * TILE_SIZE + TILE_SIZE / 2,
    y: map.startTy * TILE_SIZE + TILE_SIZE / 2,
  };
}

export function isSafeSpawnTile(tiles: TileMap, tileX: number, tileY: number): boolean {
  for (let dy = -SPAWN_MARGIN_TILES; dy <= SPAWN_MARGIN_TILES; dy++) {
    for (let dx = -SPAWN_MARGIN_TILES; dx <= SPAWN_MARGIN_TILES; dx++) {
      const row = tiles[tileY + dy];
      if (!row) return false;
      if (isTileSolid(row[tileX + dx])) return false;
    }
  }
  return true;
}

function getSafeTiles(tiles: TileMap): { x: number; y: number }[] {
  const safe: { x: number; y: number }[] = [];

  for (let ty = 0; ty < tiles.length; ty++) {
    for (let tx = 0; tx < tiles[0].length; tx++) {
      if (isSafeSpawnTile(tiles, tx, ty)) {
        safe.push({
          x: tx * TILE_SIZE + TILE_SIZE / 2,
          y: ty * TILE_SIZE + TILE_SIZE / 2,
        });
      }
    }
  }

  return safe;
}

// Hash simples (FNV-1a) — só precisa converter uma string em número pra
// semear o PRNG abaixo, não precisa ser criptográfico.
function hashString(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

// PRNG determinístico (mulberry32) — mesma seed sempre gera a mesma
// sequência. Usado só pra dar posição FIXA a cada slot de wander (ver
// pickWanderSlotTile), não pra nada que precise ser imprevisível.
function mulberry32(seed: number): () => number {
  let a = seed;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Chaves usadas no registro genérico de WorldEvents (ver
// entities/world/worldEvents.ts) — prefixo "enemy:" evita colidir com
// "resource:" (resourceNode.ts). entryIndex é a posição da entrada dentro
// de wanderSpawns/patrolSpawns do mapa (dois patrolSpawns do mesmo
// race/tier, como os slimeHeroi da caverna, precisam de ids diferentes —
// por isso usa o índice, não race/tier). slotIndex é qual dos `count`
// mobs daquela entrada de wanderSpawns.
export function wanderEventId(mapId: string, entryIndex: number, slotIndex: number): string {
  return `enemy:${mapId}:wander:${entryIndex}:${slotIndex}`;
}

export function patrolEventId(mapId: string, entryIndex: number): string {
  return `enemy:${mapId}:patrol:${entryIndex}`;
}

// Posição FIXA de um slot de wander — o slotId sempre cai no mesmo tile
// (determinístico via PRNG semeado pelo próprio id), em vez de sortear de
// novo a cada chamada de spawnEnemies(). É isso que dá identidade
// individual a cada mob de wanderSpawns: antes era "sorteia N posições
// toda vez que entra no mapa", agora é "N pontos fixos, cada um com seu
// próprio tempo de morte".
function pickWanderSlotTile(
  safeTiles: { x: number; y: number }[],
  originX: number,
  originY: number,
  slotId: string,
  excludeRadius = WEAK_EXCLUDE_RADIUS,
): { x: number; y: number } | null {
  const candidates = safeTiles.filter((t) => {
    const dx = t.x - originX;
    const dy = t.y - originY;
    return Math.sqrt(dx * dx + dy * dy) > excludeRadius;
  });

  if (candidates.length === 0) return null;

  const rand = mulberry32(hashString(slotId));
  return candidates[Math.floor(rand() * candidates.length)];
}

// Cria a leva de inimigos do mapa ATUAL, a partir do wanderSpawns/
// patrolSpawns definidos no MapDefinition (data/maps/*.ts) — trocar de
// fase muda automaticamente quem nasce, sem precisar tocar nesse arquivo.
// Cada instância resolve o EnemyTierConfig via (raça, tier) e sorteia o
// próprio level dentro do levelRange daquela entrada do mapa.
//
// worldEvents/currentGameMs decidem QUAIS slots já podem nascer: cada
// slot (wander ou patrol) tem um id fixo (wanderEventId/patrolEventId) —
// se ele morreu há menos tempo que tierConfig.respawnGameMs (em tempo de
// JOGO), esse slot simplesmente não entra na leva dessa vez. Sair e
// voltar do mapa não reseta mais isso — só o tempo configurado por tier.
export function spawnEnemies(worldEvents: WorldEvents, currentGameMs: number): Enemy[] {
  const map = getCurrentMap();
  const enemies: Enemy[] = [];
  const safeTiles = getSafeTiles(map.tiles);
  const origin = getMapStartPixel();

  map.wanderSpawns.forEach(({ race, tier, count, levelRange }, entryIndex) => {
    const tierConfig = getTierConfig(race, tier);
    if (!tierConfig) return; // tier inválido/removido — não quebra o spawn dos outros

    for (let i = 0; i < count; i++) {
      const slotId = wanderEventId(map.id, entryIndex, i);
      const deadAt = getEventTime(worldEvents, slotId);
      if (deadAt !== null && currentGameMs - deadAt < tierConfig.respawnGameMs) {
        continue; // esse slot morreu recentemente — ainda recarregando
      }

      const tile = pickWanderSlotTile(safeTiles, origin.x, origin.y, slotId);
      if (!tile) continue;
      const level = rollLevelInRange(levelRange);
      const enemy = createEnemy(tierConfig, level, tile.x, tile.y);
      enemy.spawnId = slotId;
      enemies.push(enemy);
    }
  });

  map.patrolSpawns.forEach(({ race, tier, patrol, levelRange, behavior }, entryIndex) => {
    const [tx, ty, btx, bty] = patrol;
    if (!isSafeSpawnTile(map.tiles, tx, ty) || !isSafeSpawnTile(map.tiles, btx, bty)) return;

    const tierConfig = getTierConfig(race, tier);
    if (!tierConfig) return;

    const slotId = patrolEventId(map.id, entryIndex);
    const deadAt = getEventTime(worldEvents, slotId);
    if (deadAt !== null && currentGameMs - deadAt < tierConfig.respawnGameMs) {
      return; // esse slot morreu recentemente — ainda recarregando
    }

    const x = tx * TILE_SIZE + TILE_SIZE / 2;
    const y = ty * TILE_SIZE + TILE_SIZE / 2;
    const bx = btx * TILE_SIZE + TILE_SIZE / 2;
    const by = bty * TILE_SIZE + TILE_SIZE / 2;

    const level = rollLevelInRange(levelRange);
    const enemy = createEnemy(tierConfig, level, x, y, { x, y }, { x: bx, y: by }, behavior);
    enemy.spawnId = slotId;
    enemies.push(enemy);
  });

  // Fauna (v0.7): animais do mapa, em módulo próprio (entities/fauna).
  enemies.push(...spawnFauna(map));

  return enemies;
}

// Cria um covil pra cada tile TILE.SPAWN_CAVE encontrado no mapa. Chamado
// uma vez ao montar o GamePage — os covis são fixos no mapa, diferente dos
// inimigos, que vêm e vão. Hoje todo covil nasce sempre slime no tier
// base ("slime") — o level que ele respawna usa o mesmo levelRange do
// wanderSpawns de slime/"slime" já definido pro mapa (fallback 1-3 se o
// mapa não tiver essa entrada). Associar o covil a uma raça/tier
// diferente por tile é um passo futuro (hoje TILE.SPAWN_CAVE não carrega
// essa informação).
export function spawnDensFromMap(): SpawnDen[] {
  const map = getCurrentMap();
  const denSpawnConfig = map.wanderSpawns.find(
    (s) => s.race === "slime" && s.tier === "slime",
  );
  const levelRange = denSpawnConfig?.levelRange ?? { min: 1, max: 3 };

  return findTileCoords(map.tiles, TILE.SPAWN_CAVE).map(({ tx, ty }) =>
    createSpawnDen(
      {
        x: tx * TILE_SIZE + TILE_SIZE / 2,
        y: ty * TILE_SIZE + TILE_SIZE / 2,
      },
      levelRange,
    ),
  );
}