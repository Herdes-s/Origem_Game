import type { Enemy } from "../enemies/enemyTypes";
import type { MapDefinition } from "../../data/maps/types";
import type { HudState, Position } from "../../types/game";
import { TILE_SIZE } from "../../data/map";
import { isTileSolid } from "../../data/tiles";
import { createItemPickup, type ItemPickup } from "../items/world/itemPickup";
import { playAnimalCall, type AnimalCall } from "../audio/soundEngine";
import { createFaunaEnemy } from "./faunaFactory";
import { propagatePackAlert } from "./faunaAI";
import { getFaunaHour, isInWindow } from "./faunaClock";
import { getSpecies } from "./faunaSpecies";
import type { FaunaSpawnConfig, FaunaSpecies } from "./faunaTypes";

// ── EVENTOS PRO BESTIÁRIO ──────────────────────────────────────────────────
// A fauna não conhece React: o loop esvazia essas filas uma vez por frame e
// repassa pro estado do bestiário (entities/fauna/bestiary.ts).
const killQueue: string[] = [];
const sightQueue = new Set<string>();

export function drainFaunaKills(): string[] {
  return killQueue.splice(0, killQueue.length);
}

export function drainFaunaSightings(): string[] {
  const out = [...sightQueue];
  sightQueue.clear();
  return out;
}

// Morte de animal: drops da espécie, pontuação e fila do bestiário. O XP vem
// do próprio enemy.xpReward (valor mínimo definido na espécie).
export function resolveFaunaKill(enemy: Enemy, hud: HudState, pickups: ItemPickup[]): boolean {
  const species = enemy.fauna ? getSpecies(enemy.fauna.speciesId) : undefined;
  hud.score += enemy.scoreReward;
  if (!species) return true;
  killQueue.push(species.id);
  species.drops.forEach((drop, i) => {
    if (Math.random() >= drop.chance) return;
    const quantity = Math.round(drop.min + Math.random() * (drop.max - drop.min));
    // pequeno deslocamento pra drops do mesmo animal não ficarem empilhados
    const pos: Position = { x: enemy.x + (i % 2 === 0 ? -12 : 12), y: enemy.y + (i < 2 ? 0 : 10) };
    pickups.push(createItemPickup(drop.itemId, quantity, pos));
  });
  return true;
}

// ── SPAWN ──────────────────────────────────────────────────────────────────
function isOpenTile(map: MapDefinition, tx: number, ty: number): boolean {
  const row = map.tiles[ty];
  return !!row && tx >= 0 && tx < row.length && !isTileSolid(row[tx]);
}

// Tile livre com 1 tile de folga ao redor (animal não nasce colado na parede).
function isRoomyTile(map: MapDefinition, tx: number, ty: number): boolean {
  for (let dy = -1; dy <= 1; dy++) {
    for (let dx = -1; dx <= 1; dx++) {
      if (!isOpenTile(map, tx + dx, ty + dy)) return false;
    }
  }
  return true;
}

function candidateTiles(map: MapDefinition, area?: [number, number, number, number]) {
  const h = map.tiles.length;
  const w = map.tiles[0]?.length ?? 0;
  const [x0, y0, x1, y1] = area ?? [0, 0, w - 1, h - 1];
  const out: Position[] = [];
  for (let ty = Math.max(0, y0); ty <= Math.min(h - 1, y1); ty++) {
    for (let tx = Math.max(0, x0); tx <= Math.min(w - 1, x1); tx++) {
      if (isRoomyTile(map, tx, ty)) {
        out.push({ x: tx * TILE_SIZE + TILE_SIZE / 2, y: ty * TILE_SIZE + TILE_SIZE / 2 });
      }
    }
  }
  return out;
}

function pick<T>(list: T[]): T | undefined {
  return list[Math.floor(Math.random() * list.length)];
}

function exitPixel(cfg: FaunaSpawnConfig): { exitX?: number; exitY?: number } {
  if (!cfg.exitTile) return {};
  return {
    exitX: cfg.exitTile[0] * TILE_SIZE + TILE_SIZE / 2,
    exitY: cfg.exitTile[1] * TILE_SIZE + TILE_SIZE / 2,
  };
}

let nextPackId = 1;

// Cria `count` animais (um bando se a espécie for "bando") perto de um ponto
// livre sorteado; `awayFrom` evita nascer em cima do player.
function spawnGroup(
  map: MapDefinition,
  cfg: FaunaSpawnConfig,
  species: FaunaSpecies,
  count: number,
  awayFrom?: Position,
  minAway = 0,
): Enemy[] {
  const tiles = candidateTiles(map, cfg.area).filter(
    (t) => !awayFrom || Math.hypot(t.x - awayFrom.x, t.y - awayFrom.y) >= minAway,
  );
  const base = pick(tiles) ?? pick(candidateTiles(map, cfg.area));
  if (!base) return [];
  const isPack = species.behavior === "bando";
  const packId = isPack ? nextPackId++ : undefined;
  const ex = exitPixel(cfg);
  const out: Enemy[] = [];
  for (let i = 0; i < count; i++) {
    const spot = isPack ? base : (pick(tiles) ?? base);
    const jitter = isPack ? 36 : 0;
    const x = spot.x + (Math.random() * 2 - 1) * jitter;
    const y = spot.y + (Math.random() * 2 - 1) * jitter;
    out.push(createFaunaEnemy(species, x, y, { packId, ...ex }));
  }
  return out;
}

// ── POPULAÇÃO POR HORÁRIO ─────────────────────────────────────────────────
// Espécies "sempre" (gato, coelho, cavalo, aranha, cão, corvo) nascem ao
// entrar no mapa. Espécies de horário (lobo à noite, morcego ao entardecer)
// entram por updateFaunaPopulation: primeiro o AVISO (uivo/chiado), depois o
// bando aparece; ao fim da janela eles vão embora pela saída.
type WindowState = { pendingMs: number | null; spawnedThisWindow: boolean };
const windowStates = new Map<string, WindowState>();

const WARNING_DELAY_MS: Record<string, number> = { lobo: 5000, morcego: 1800 };
const WARNING_CALL: Record<string, AnimalCall> = { lobo: "uivo", morcego: "chiado" };

// ATENÇÃO: esta função tem efeito colateral (reinicia o aviso e o estado dos
// bandos por horário). Chame só ao entrar no mapa, renascer ou na carga
// inicial — NUNCA a cada render do React (isso fazia o uivo tocar sem parar
// e impedia o bando de aparecer).
export function spawnFauna(map: MapDefinition): Enemy[] {
  windowStates.clear();
  const out: Enemy[] = [];
  for (const cfg of map.faunaSpawns ?? []) {
    const species = getSpecies(cfg.species);
    if (!species || species.window !== "sempre") continue;
    out.push(...spawnGroup(map, cfg, species, cfg.count));
  }
  return out;
}

export function updateFaunaPopulation(
  enemies: Enemy[],
  map: MapDefinition,
  player: Position,
  dtMs: number,
): void {
  const hour = getFaunaHour();

  for (const cfg of map.faunaSpawns ?? []) {
    const species = getSpecies(cfg.species);
    if (!species || species.window === "sempre") continue;

    const key = `${map.id}:${species.id}`;
    const state = windowStates.get(key) ?? { pendingMs: null, spawnedThisWindow: false };
    windowStates.set(key, state);

    const alive = enemies.filter(
      (e) => e.fauna?.speciesId === species.id && e.hp > 0 && !e.fauna.vanishing,
    );

    if (!isInWindow(species.window, hour)) {
      // janela fechou: quem sobrou vai embora pela saída
      state.pendingMs = null;
      state.spawnedThisWindow = false;
      for (const e of enemies) {
        if (e.fauna?.speciesId !== species.id || e.hp <= 0) continue;
        e.fauna.vanishing = true;
        if (e.fauna.exitX === undefined) {
          const ex = exitPixel(cfg);
          e.fauna.exitX = ex.exitX;
          e.fauna.exitY = ex.exitY;
        }
        if (e.fauna.exitX === undefined) {
          e.hp = 0; // sem saída configurada: some
          e.deathAnimDone = true;
        }
      }
      continue;
    }

    if (state.spawnedThisWindow) continue; // já veio nesta janela

    if (state.pendingMs === null) {
      // primeiro frame dentro da janela: toca o aviso e agenda o bando
      state.pendingMs = WARNING_DELAY_MS[species.id] ?? 2000;
      const call = WARNING_CALL[species.id];
      if (call) playAnimalCall(call);
      continue;
    }

    state.pendingMs -= dtMs;
    if (state.pendingMs > 0) continue;

    state.pendingMs = null;
    state.spawnedThisWindow = true;
    enemies.push(...spawnGroup(map, cfg, species, Math.max(0, cfg.count - alive.length), player, 420));
  }

  propagatePackAlert(enemies);
}

// Animais que entraram no campo de visão do player (vira "visto" no
// bestiário). Chamado uma vez por frame; o resultado sai por drainFaunaSightings.
const SIGHT_RADIUS = 340;
export function collectSightings(enemies: Enemy[], player: Position): void {
  for (const e of enemies) {
    const f = e.fauna;
    if (!f || f.seen || e.hp <= 0) continue;
    if (Math.hypot(e.x - player.x, e.y - player.y) <= SIGHT_RADIUS) {
      f.seen = true;
      sightQueue.add(f.speciesId);
    }
  }
}
