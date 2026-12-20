import type { Enemy } from "../enemies/enemyTypes";
import type { Position } from "../../types/game";
import { wouldCollide } from "../../utils/collision";
import { getSpecies, isHostileBehavior } from "./faunaSpecies";
import type { FaunaState } from "./faunaTypes";

// IA da fauna — o comportamento é escolhido por DADO (species.behavior), não
// por código por animal. Unidades iguais às de enemyAI.ts: `dt` em frames de
// referência (1 = 16,67 ms) e `dtMs` em milissegundos.
const WANDER_SPEED_MULT = 0.45;
const LEASH_PX = 190; // quanto o animal se afasta do "lar"
const FLEE_MS = 3500;
const RETREAT_MS_MIN = 4500;
const RETREAT_MS_RANGE = 3000;
const PACK_ALERT_MS = 4000;
const ARRIVE_PX = 40;

function dist(ax: number, ay: number, bx: number, by: number): number {
  return Math.hypot(bx - ax, by - ay);
}

function move(enemy: Enemy, dx: number, dy: number, dt: number, mult: number): boolean {
  const len = Math.hypot(dx, dy);
  if (len === 0) return false;
  const nx = dx / len;
  const ny = dy / len;
  enemy.direction =
    Math.abs(nx) > Math.abs(ny) ? (nx > 0 ? "right" : "left") : ny > 0 ? "down" : "up";
  const step = enemy.speed * mult * dt;
  const tx = enemy.x + nx * step;
  const ty = enemy.y + ny * step;
  let moved = false;
  if (!wouldCollide(tx, enemy.y)) {
    enemy.x = tx;
    moved = true;
  }
  if (!wouldCollide(enemy.x, ty)) {
    enemy.y = ty;
    moved = true;
  }
  return moved;
}

// Foge de um ponto; se a parede bloqueia, tenta deslizar pelos lados.
function moveAway(enemy: Enemy, from: Position, dt: number, mult: number) {
  const dx = enemy.x - from.x;
  const dy = enemy.y - from.y;
  if (move(enemy, dx, dy, dt, mult)) return;
  if (move(enemy, -dy, dx, dt, mult)) return;
  move(enemy, dy, -dx, dt, mult);
}

function setState(enemy: Enemy, state: FaunaState, ms = 0) {
  const f = enemy.fauna;
  if (!f) return;
  f.state = state;
  f.stateTimerMs = ms;
}

function wanderAround(enemy: Enemy, dt: number, dtMs: number) {
  const f = enemy.fauna!;
  f.stateTimerMs -= dtMs;
  const fromHome = dist(enemy.x, enemy.y, f.homeX, f.homeY);

  if (fromHome > LEASH_PX) {
    enemy.animState = "move";
    move(enemy, f.homeX - enemy.x, f.homeY - enemy.y, dt, WANDER_SPEED_MULT);
    return;
  }

  if (f.stateTimerMs <= 0) {
    if (f.state === "wander" && Math.random() < 0.55) {
      f.state = "idle";
      f.stateTimerMs = 800 + Math.random() * 2200;
    } else {
      f.state = "wander";
      const angle = Math.random() * Math.PI * 2;
      f.wanderDx = Math.cos(angle);
      f.wanderDy = Math.sin(angle);
      f.stateTimerMs = 600 + Math.random() * 1800;
    }
  }

  if (f.state === "wander") {
    enemy.animState = "move";
    if (!move(enemy, f.wanderDx ?? 0, f.wanderDy ?? 0, dt, WANDER_SPEED_MULT)) {
      f.stateTimerMs = 0; // bateu na parede: escolhe outra direção
    }
  } else {
    enemy.animState = "idle";
  }
}

export type FaunaTickResult = {
  // true = o animal está hostil agora e pode causar dano por contato (a IA de
  // inimigo reaproveita tryDamagePlayer pra aplicar o dano).
  canHitPlayer: boolean;
};

// Um passo da IA de UM animal vivo (a morte é tratada em updateEnemies).
export function updateFauna(
  enemy: Enemy,
  player: Position,
  dt: number,
  dtMs: number,
): FaunaTickResult {
  const f = enemy.fauna;
  const species = f ? getSpecies(f.speciesId) : undefined;
  if (!f || !species) return { canHitPlayer: false };

  const d = dist(enemy.x, enemy.y, player.x, player.y);
  const alerted = (enemy.alertedMs ?? 0) > 0;
  if (alerted) enemy.alertedMs = (enemy.alertedMs ?? 0) - dtMs;

  // Fim da janela de horário (amanhecer): vai direto pra saída e some.
  if (f.vanishing && f.exitX !== undefined && f.exitY !== undefined) {
    f.state = "leaving";
    enemy.animState = "move";
    move(enemy, f.exitX - enemy.x, f.exitY - enemy.y, dt, 1);
    if (dist(enemy.x, enemy.y, f.exitX, f.exitY) < ARRIVE_PX) {
      enemy.hp = 0;
      enemy.deathAnimDone = true; // some sem drop, sem XP, sem contar abate
    }
    return { canHitPlayer: false };
  }

  switch (species.behavior) {
    case "decorativo": {
      // Só reage se for atacado: foge um instante, sem nunca revidar.
      if (alerted && d < 220) {
        setState(enemy, "flee", FLEE_MS);
        enemy.animState = "move";
        moveAway(enemy, player, dt, 1);
      } else {
        wanderAround(enemy, dt, dtMs);
      }
      return { canHitPlayer: false };
    }

    case "passivo": {
      if (d < species.visionRadius || alerted) {
        f.state = "flee";
        enemy.animState = "move";
        moveAway(enemy, player, dt, 1);
        // Foge do player mas não pra sempre: se escapou longe, esquece.
        if (d > species.visionRadius * 1.6) enemy.alertedMs = 0;
      } else {
        wanderAround(enemy, dt, dtMs);
      }
      return { canHitPlayer: false };
    }

    default: {
      // hostis: bando, leve, investida
      if (!isHostileBehavior(species)) {
        wanderAround(enemy, dt, dtMs);
        return { canHitPlayer: false };
      }

      // Lobo ferido recua UMA vez e volta depois.
      const frac = species.retreatBelowHpFraction;
      if (frac !== undefined && !f.retreated && enemy.hp / enemy.hpMax < frac) {
        f.retreated = true;
        setState(enemy, "retreat", RETREAT_MS_MIN + Math.random() * RETREAT_MS_RANGE);
      }

      if (f.state === "retreat") {
        f.stateTimerMs -= dtMs;
        enemy.animState = "move";
        moveAway(enemy, player, dt, 1);
        if (f.stateTimerMs <= 0) {
          setState(enemy, "returning");
          enemy.alertedMs = PACK_ALERT_MS; // volta atrás do player
        }
        return { canHitPlayer: false };
      }

      const sees = d <= species.visionRadius || alerted;
      if (sees) {
        f.state = "chase";
        enemy.animState = enemy.animState === "attack" ? "attack" : "move";
        move(enemy, player.x - enemy.x, player.y - enemy.y, dt, 1);
        return { canHitPlayer: true };
      }

      if (f.state === "chase" || f.state === "returning") setState(enemy, "idle", 500);
      wanderAround(enemy, dt, dtMs);
      return { canHitPlayer: false };
    }
  }
}

// Um membro do bando viu o player (ou foi atacado) → o bando inteiro vem.
export function propagatePackAlert(enemies: Enemy[]): void {
  const alertedPacks = new Set<number>();
  for (const e of enemies) {
    const f = e.fauna;
    if (f?.packId !== undefined && e.hp > 0 && (f.state === "chase" || (e.alertedMs ?? 0) > 0)) {
      alertedPacks.add(f.packId);
    }
  }
  if (alertedPacks.size === 0) return;
  for (const e of enemies) {
    const f = e.fauna;
    if (f?.packId === undefined || e.hp <= 0 || !alertedPacks.has(f.packId)) continue;
    if (f.state === "retreat" || f.state === "leaving") continue;
    e.alertedMs = Math.max(e.alertedMs ?? 0, PACK_ALERT_MS);
  }
}
