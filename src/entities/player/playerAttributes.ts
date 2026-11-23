import { PLAYER_CONFIG } from "./player";
import {
  computeDerivedCombatStats,
  type CombatBase,
  type DerivedCombatStats,
  type PrimaryAttributes as SharedPrimaryAttributes,
  type SecondaryAttributes as SharedSecondaryAttributes,
} from "../combat/attributeFormulas";
import {
  computeCarryCapacity,
  computeKnockbackMultiplier,
  computeSpeedMultiplier,
} from "../items/weight";
import {
  computeEffectDamageReduction,
  computeEffectMultiplier,
  computeMagicDamage,
  computeManaMax,
  computeManaRegen,
} from "../combat/magicFormulas";

// ── ATRIBUTOS PRIMÁRIOS ──────────────────────────────────────────────────
// Recebem pontos de distribuição (level up). A fórmula que converte
// atributo em stat vive em entities/combat/attributeFormulas.ts — é a
// MESMA usada pelos inimigos (entities/enemies/enemyAttributes.ts).
export type PrimaryAttributes = SharedPrimaryAttributes;

// ── ATRIBUTOS SECUNDÁRIOS ────────────────────────────────────────────────
// Ficam numa aba separada na UI. Por enquanto só Precisão existe, e não
// recebe pontos de level up diretamente — mas já funciona no jogo (crítico)
// e é armazenada normalmente junto do resto dos atributos.
export type SecondaryAttributes = SharedSecondaryAttributes;

// ── ATRIBUTOS MÁGICOS (v0.6) ─────────────────────────────────────────────
// Também recebem ponto de level up, igual os primários acima. Entram em
// jogo via combat/magicFormulas.ts: MANA = barra de mana (custo das
// habilidades), INT = dano das habilidades de magia, Espírito/ESP =
// redução do dano dos efeitos negativos.
export type MagicAttributes = {
  mana: number;
  espirito: number;
  int: number;
};

export type PlayerAttributes = {
  primary: PrimaryAttributes;
  magic: MagicAttributes;
  secondary: SecondaryAttributes;
};

export const DEFAULT_ATTRIBUTES: PlayerAttributes = {
  primary: { for: 5, des: 5, con: 5, res: 5 },
  magic: { mana: 5, espirito: 5, int: 5 },
  secondary: { precisao: 5, peso: 0 },
};

// Stats de combate compartilhados + os derivados dos atributos mágicos
// (v0.6): mana máxima (MANA), dano mágico (INT × 1,5) e
// redução de dano de efeito negativo (ESP) — ver combat/magicFormulas.ts.
export type DerivedPlayerStats = DerivedCombatStats & {
  manaMax: number;
  manaRegenPerSecond: number; // regeneração de mana por segundo (MANA)
  magicDamage: number; // DANO MÁGICO do jogador (INT × 1,5), contador separado do dano físico (damage, de FOR)
  effectDamageReduction: number; // "% a menos" de dano e duração dos efeitos negativos (ESP) — só pra exibir
  effectMultiplier: number; // o quanto sobra do dano/duração dos efeitos negativos (1 / (1 + 0.05 × ESP)) — é este que o jogo aplica
};

const PLAYER_BASE: CombatBase = {
  hpMax: PLAYER_CONFIG.hpMax,
  speed: PLAYER_CONFIG.speed,
  damage: PLAYER_CONFIG.damage,
  attackCooldown: PLAYER_CONFIG.attackCooldown,
  knockbackForce: PLAYER_CONFIG.knockbackForce,
};

// Combina a base fixa (player.ts) com os bônus dos atributos atuais.
export function computeDerivedStats(
  attributes: PlayerAttributes,
): DerivedPlayerStats {
  const stats: DerivedPlayerStats = {
    ...computeDerivedCombatStats(
      PLAYER_BASE,
      attributes.primary,
      attributes.secondary,
    ),
    manaMax: computeManaMax(attributes.magic.mana),
    manaRegenPerSecond: computeManaRegen(attributes.magic.mana),
    magicDamage: computeMagicDamage(attributes.magic.int),
    effectDamageReduction: computeEffectDamageReduction(
      attributes.magic.espirito,
    ),
    effectMultiplier: computeEffectMultiplier(attributes.magic.espirito),
  };

  const capacity = computeCarryCapacity(attributes.primary.for);
  stats.speed *= computeSpeedMultiplier(attributes.secondary.peso, capacity);
  stats.knockbackForce *= computeKnockbackMultiplier(
    attributes.secondary.peso,
    capacity,
  );

  return stats;
}

// Gasta 1 ponto de level up num atributo — primário (FOR/DES/CON/RES) OU
// mágico (Mana/Espírito/INT) — retorna um objeto novo (não muta), pra
// combinar direto com setAttributes(prev => ...).
export type AllocatableAttributeKey =
  | keyof PrimaryAttributes
  | keyof MagicAttributes;

const MAGIC_KEYS: (keyof MagicAttributes)[] = ["mana", "espirito", "int"];

function isMagicKey(
  key: AllocatableAttributeKey,
): key is keyof MagicAttributes {
  return (MAGIC_KEYS as string[]).includes(key);
}

export function allocatePoint(
  attributes: PlayerAttributes,
  key: AllocatableAttributeKey,
): PlayerAttributes {
  if (isMagicKey(key)) {
    return {
      ...attributes,
      magic: {
        ...attributes.magic,
        [key]: attributes.magic[key] + 1,
      },
    };
  }

  return {
    ...attributes,
    primary: {
      ...attributes.primary,
      [key]: attributes.primary[key] + 1,
    },
  };
}

const PRIMARY_KEYS: AllocatableAttributeKey[] = [
  "for",
  "des",
  "con",
  "res",
  "mana",
  "espirito",
  "int",
];

// Penalidade de morte com regressão de level: remove `count` pontos de
// atributos escolhidos aleatoriamente entre TODOS os principais (os 4 de
// combate + os 3 mágicos, já que os mágicos também são "atributo
// principal", só que numa aba separada) — com piso 0 — nunca fica
// negativo. Cada chamada sorteia 1 dos 7, então pode tirar mais de um do
// mesmo ou 1 de vários diferentes.
export function removeRandomAttributePoints(
  attributes: PlayerAttributes,
  count: number,
): PlayerAttributes {
  let result = attributes;

  for (let i = 0; i < count; i++) {
    const key = PRIMARY_KEYS[Math.floor(Math.random() * PRIMARY_KEYS.length)];

    if (isMagicKey(key)) {
      result = {
        ...result,
        magic: {
          ...result.magic,
          [key]: Math.max(0, result.magic[key] - 1),
        },
      };
    } else {
      result = {
        ...result,
        primary: {
          ...result.primary,
          [key]: Math.max(0, result.primary[key] - 1),
        },
      };
    }
  }

  return result;
}
