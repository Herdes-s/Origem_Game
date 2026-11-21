import type { DamageNumber } from "../../types/game";
import type { Enemy } from "./enemyTypes";
import { cloneEnemyForSplit } from "./enemyFactory";
import {
  SLIME_REGEN_PCT_PER_SECOND,
  regenAmount,
} from "../combat/regeneration";
import { nextDamageNumberId } from "../combat/damageNumberId";

// PASSIVAS DE MONSTRO (v0.6, parte 9 do sistema de combate — doc "Sistema de
// Combate", seção "Monstros"). Cada tier lista as que tem em
// EnemyTierConfig.passives; updateEnemies chama updateEnemyPassives 1x por
// frame por inimigo vivo. Hoje só o Slime (Regeneração e Divisão); Goblin e
// Esqueleto entram nas próximas partes.
export type EnemyPassiveId =
  | "regeneracao"
  | "divisao"
  | "astucia"
  | "reconstrucao";

// ── REGENERAÇÃO (Slime) ──────────────────────────────────────────────────
// Cura 2% da vida máxima por segundo (a MESMA regra do Núcleo de Slime, ver
// combat/regeneration.ts). Uma queimadura ou um golpe de Impacto PAUSA a cura
// por 3 s. Hoje só o Impacto pausa (SkillDefinition.pausesRegenMs); a
// queimadura no inimigo ainda não existe (não há habilidade de fogo), mas a
// função abaixo já é o gancho: quem aplicar fogo num inimigo chama
// pauseEnemyRegen(enemy, REGEN_PAUSE_MS).
export const REGEN_PAUSE_MS = 3000;

export function pauseEnemyRegen(enemy: Enemy, ms: number): void {
  enemy.regenPausedMs = Math.max(enemy.regenPausedMs ?? 0, ms);
}

// ── ASTÚCIA (Goblin, parte 9b) ───────────────────────────────────────────
// 15% de chance de ESQUIVAR de golpes FÍSICOS DIRETOS do player (cortante,
// penetrante e impacto: o ataque normal e as habilidades dessas categorias).
// NÃO vale contra magia nem dano em área (projétil, explosão, zona). Esquivou
// = nenhum dano, atordoamento ou efeito daquele golpe, e não conta como
// acerto pro XP da habilidade. Quem aplica o golpe físico chama tryDodge ANTES
// de causar o dano (castSkill.ts e playerMovement.ts).
export const ASTUCIA_DODGE_CHANCE = 0.15;

export function tryDodge(enemy: Enemy, damageNumbers: DamageNumber[]): boolean {
  if (!enemy.passives?.includes("astucia")) return false;
  if (Math.random() >= ASTUCIA_DODGE_CHANCE) return false;
  damageNumbers.push({
    id: nextDamageNumberId(),
    x: enemy.x,
    y: enemy.y - 24,
    value: 0,
    timer: 40,
    maxTimer: 40,
    isCrit: false,
    taken: false,
    text: "Desviou!",
    color: "#e2e8f0",
  });
  return true;
}

// ── ASTÚCIA DO PLAYER (parte 10) ─────────────────────────────────────────
// A passiva Astúcia do PLAYER esquiva de golpe físico direto de inimigo (o
// toque e as habilidades de corpo a corpo dele). `dodge` vem do loop (chance e
// o aviso pro XP da passiva); undefined = o player não tem a passiva. Devolve
// true se esquivou (quem chama NÃO dá o dano nem aplica efeitos).
export type PlayerDodge = { chance: number; onDodge: () => void };

export function tryPlayerDodge(
  dodge: PlayerDodge | undefined,
  player: { x: number; y: number },
  damageNumbers: DamageNumber[],
): boolean {
  if (!dodge || Math.random() >= dodge.chance) return false;
  dodge.onDodge();
  damageNumbers.push({
    id: nextDamageNumberId(),
    x: player.x,
    y: player.y - 30,
    value: 0,
    timer: 40,
    maxTimer: 40,
    isCrit: false,
    taken: true,
    text: "Desviou!",
    color: "#93c5fd",
  });
  return true;
}

// ── RECONSTRUÇÃO (Esqueleto, parte 9c) ───────────────────────────────────
// Ao MORRER, revive UMA ÚNICA VEZ com 25% da vida máxima depois de 3 s. A
// primeira "morte" não conta como abate: sem XP, pontuação, drop nem missão de
// caça — tudo isso só na morte de verdade (ver combat/resolveEnemyKill.ts, que
// devolve false nesse caso). Enquanto espera o corpo fica no chão (hp 0, o
// player não o acerta, nenhuma habilidade o pega) e o covil/slot de spawn
// seguem apontando pra ele. Quem levanta é updateEnemies → reviveEnemy.
export const RECONSTRUCTION_DELAY_MS = 3000;
export const RECONSTRUCTION_HP_FRACTION = 0.25;

export function reviveEnemy(enemy: Enemy, damageNumbers: DamageNumber[]): void {
  enemy.hp = Math.max(1, Math.round(enemy.hpMax * RECONSTRUCTION_HP_FRACTION));
  enemy.reviveInMs = undefined;
  enemy.deathAnimFrozen = false;
  enemy.animState = "idle";
  enemy.frameIndex = 0;
  enemy.frameTimer = 0;
  enemy.hitFlashTimer = 0;
  damageNumbers.push({
    id: nextDamageNumberId(),
    x: enemy.x,
    y: enemy.y - 36,
    value: 0,
    timer: 50,
    maxTimer: 50,
    isCrit: false,
    taken: false,
    text: "Reconstruído!",
    color: "#e2e8f0",
  });
}

// ── DIVISÃO (Slime) ──────────────────────────────────────────────────────
// Ao chegar em 50% de vida (e ainda vivo), se divide em 2 slimes menores,
// cada um com 25% da vida máxima do ORIGINAL (vida cheia dos menores, não os
// 50% que sobraram) e 60% do dano. Os menores NÃO se dividem. O original vira
// o 1º menor (mesmo id: covil e slot de spawn seguem apontando pra ele) e
// nasce o 2º ao lado. XP e pontuação de cada menor: 25% do original (sugestão
// do doc, ele ainda confirma).
export const SPLIT_HP_THRESHOLD = 0.5;
export const SPLIT_HP_FRACTION = 0.25;
export const SPLIT_DAMAGE_MULTIPLIER = 0.6;
export const SPLIT_REWARD_FRACTION = 0.25;
export const SPLIT_SIZE_MULTIPLIER = 0.7; // visual: o menor é ~70% do tamanho

// Chamado por updateEnemies pra cada inimigo VIVO. `spawned` recebe os
// inimigos novos (ex: o 2º slime da divisão) — updateEnemies os acrescenta à
// lista depois do laço.
export function updateEnemyPassives(
  enemy: Enemy,
  passives: EnemyPassiveId[],
  dtMs: number,
  damageNumbers: DamageNumber[],
  spawned: Enemy[],
): void {
  if (passives.includes("regeneracao")) {
    if (enemy.regenPausedMs && enemy.regenPausedMs > 0) {
      enemy.regenPausedMs -= dtMs;
    } else if (enemy.hp < enemy.hpMax) {
      enemy.hp = Math.min(
        enemy.hpMax,
        enemy.hp + regenAmount(enemy.hpMax, SLIME_REGEN_PCT_PER_SECOND, dtMs),
      );
    }
  }

  if (
    passives.includes("divisao") &&
    !enemy.splitDone &&
    enemy.hp > 0 &&
    enemy.hp <= enemy.hpMax * SPLIT_HP_THRESHOLD
  ) {
    splitEnemy(enemy, damageNumbers, spawned);
  }
}

function splitEnemy(
  enemy: Enemy,
  damageNumbers: DamageNumber[],
  spawned: Enemy[],
): void {
  const childHpMax = Math.max(1, Math.round(enemy.hpMax * SPLIT_HP_FRACTION));
  const family = { alive: 2 }; // compartilhado: o abate só conta quando o último morre

  // O original vira o 1º menor…
  enemy.splitDone = true;
  enemy.splitFamily = family;
  enemy.hpMax = childHpMax;
  enemy.hp = childHpMax;
  enemy.damage = enemy.damage * SPLIT_DAMAGE_MULTIPLIER;
  enemy.sizeScale = enemy.sizeScale * SPLIT_SIZE_MULTIPLIER;
  enemy.xpReward = enemy.xpReward * SPLIT_REWARD_FRACTION;
  enemy.scoreReward = Math.max(1, Math.round(enemy.scoreReward * SPLIT_REWARD_FRACTION));
  enemy.regenPausedMs = 0;

  // …e o 2º nasce ao lado (afastados 16 px em lados opostos).
  const sibling = cloneEnemyForSplit(enemy);
  enemy.x -= 16;
  sibling.x += 16;
  spawned.push(sibling);

  damageNumbers.push({
    id: nextDamageNumberId(),
    x: enemy.x,
    y: enemy.y - 36,
    value: 0,
    timer: 45,
    maxTimer: 45,
    isCrit: false,
    taken: false,
    text: "Dividiu!",
    color: "#86efac",
  });
}
