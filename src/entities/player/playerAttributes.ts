import { PLAYER_CONFIG } from "./player";
import {
  computeDerivedCombatStats,
  type CombatBase,
  type DerivedCombatStats,
  type PrimaryAttributes as SharedPrimaryAttributes,
  type SecondaryAttributes as SharedSecondaryAttributes,
} from "../combat/attributeFormulas";
import { computeCarryCapacity, computeKnockbackMultiplier, computeSpeedMultiplier } from "../items/weight";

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
// Também recebem ponto de level up, igual os primários acima — mas ainda
// não entram na fórmula de combate (attributeFormulas.ts), porque ainda
// não existe nenhuma habilidade que os use. Ficam guardados e visíveis
// desde já pra quando o sistema de habilidade chegar (Mana = custo de
// magia, Espírito/ESP = resistência mental, Inteligência = dano mágico).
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

export type DerivedPlayerStats = DerivedCombatStats;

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
  const stats = computeDerivedCombatStats(
    PLAYER_BASE,
    attributes.primary,
    attributes.secondary,
  );

  const capacity = computeCarryCapacity(attributes.primary.for);
  stats.speed *= computeSpeedMultiplier(attributes.secondary.peso, capacity);
  stats.knockbackForce *= computeKnockbackMultiplier(attributes.secondary.peso, capacity);

  return stats;
}

// Gasta 1 ponto de level up num atributo — primário (FOR/DES/CON/RES) OU
// mágico (Mana/Espírito/INT) — retorna um objeto novo (não muta), pra
// combinar direto com setAttributes(prev => ...).
export type AllocatableAttributeKey = keyof PrimaryAttributes | keyof MagicAttributes;

const MAGIC_KEYS: (keyof MagicAttributes)[] = ["mana", "espirito", "int"];

function isMagicKey(key: AllocatableAttributeKey): key is keyof MagicAttributes {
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

const PRIMARY_KEYS: AllocatableAttributeKey[] = ["for", "des", "con", "res", "mana", "espirito", "int"];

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
