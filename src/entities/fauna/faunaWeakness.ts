import type { Enemy } from "../enemies/enemyTypes";
import type { SkillElement } from "../skills/skillTypes";
import { elementCycleMultiplier } from "../combat/elementCycle";
import { getEnemyElement } from "../enemies/raceConfigs";
import { getSpecies } from "./faunaSpecies";

// +50% de dano de habilidade quando o elemento do golpe é fraqueza da espécie
// (mortos-vivos: fogo/luz; aranha: fogo; morcego: som — som ainda não existe
// como elemento de habilidade, então por enquanto só vale pra fogo/luz).
export const FAUNA_WEAKNESS_BONUS = 0.5;

// Multiplicador de elemento contra QUALQUER alvo: ciclo dos 4 primários
// (inimigos comuns) × fraqueza de espécie (fauna). Ponto único usado por
// castSkill, skillZone e updateProjectiles.
export function elementMultiplierAgainst(
  enemy: Enemy,
  attackElement: SkillElement | undefined,
): number {
  const cycle = elementCycleMultiplier(attackElement, getEnemyElement(enemy.race));
  if (!enemy.fauna || !attackElement) return cycle;
  const species = getSpecies(enemy.fauna.speciesId);
  const weak = species?.weaknesses?.includes(attackElement as never);
  return weak ? cycle * (1 + FAUNA_WEAKNESS_BONUS) : cycle;
}
