import {
  computeDerivedCombatStats,
  type CombatBase,
  type DerivedCombatStats,
  type PrimaryAttributes,
  type SecondaryAttributes,
} from "../combat/attributeFormulas";
import {
  rollPrimaryAttributesForLevel,
  type AttributeWeights,
} from "./enemyLeveling";

export type EnemyAttributes = {
  primary: PrimaryAttributes;
  secondary: SecondaryAttributes;
};

// Precisão fica fixa por enquanto (mesmo baseline inicial do player) —
// diferente dos primários, não recebe pontos de level. Fácil de deixar
// escalar por tier futuramente (um `precisaoBonus` no EnemyTierConfig),
// mas não precisou disso ainda pra sentir a diferença entre tiers.
const BASE_PRECISAO = 5;

// Sorteia os atributos de um inimigo pro level dado, com a "personalidade"
// (AttributeWeights) da raça dele — ver enemyLeveling.ts pro sorteio em si.
export function rollEnemyAttributesForLevel(
  weights: AttributeWeights,
  level: number,
): EnemyAttributes {
  return {
    primary: rollPrimaryAttributesForLevel(weights, level),
    secondary: { precisao: BASE_PRECISAO, peso: 0 },
  };
}

// Inimigos não tinham uma "base" fixa como o player (PLAYER_CONFIG) —
// tudo vinha só dos atributos sorteados. O PISO dos atributos primários
// em si (FOR/DES/CON/RES = 5) já é igual ao do player desde sempre (ver
// BASE_PRIMARY em enemyLeveling.ts) — o que faltava era isso aqui: o
// player tem, ALÉM dos atributos, uma base fixa de combate embutida
// (PLAYER_CONFIG: hpMax:100, damage:15), e o inimigo não tinha nenhuma,
// então nascia em desvantagem em HP e principalmente em dano mesmo com
// atributos idênticos aos do player. Valores menores que os do player de
// propósito — o jogo pode ter vários inimigos na tela ao mesmo tempo,
// não é uma luta 1 contra 1.
const ENEMY_BASE: CombatBase = {
  hpMax: 30,
  speed: 0, // a velocidade base vem do TIER (EnemyTierConfig.baseSpeed), ver computeEnemyStats
  damage: 5,
  attackCooldown: 0,
  knockbackForce: 0,
};

export function computeEnemyStats(
  attributes: EnemyAttributes,
  baseSpeed: number,
): DerivedCombatStats {
  return computeDerivedCombatStats(
    { ...ENEMY_BASE, speed: baseSpeed },
    attributes.primary,
    attributes.secondary,
  );
}
