import type { EnemyTierConfig } from "./enemyTypes";
import type { AttributeWeights } from "./enemyLeveling";
import type { EnemyRace } from "../../data/maps/types";
import type { SkillElement } from "../skills/skillTypes";
import { SLIME_ATTRIBUTE_WEIGHTS, SLIME_TIERS } from "./slime/slime";
import { GOBLIN_ATTRIBUTE_WEIGHTS, GOBLIN_TIERS } from "./goblin/goblin";
import { ESQUELETO_ATTRIBUTE_WEIGHTS, ESQUELETO_TIERS } from "./esqueleto/esqueleto";

// Lookup central raça → { tier → config }. O spawner (enemySpawner.ts) e o
// covil (spawnDen.ts) usam isso pra resolver o EnemyTierConfig de verdade
// a partir só do par (raça, tier) guardado no MapDefinition — adicionar
// uma raça nova é só adicionar uma entrada aqui.
export const RACE_TIERS: Record<EnemyRace, Record<string, EnemyTierConfig>> = {
  slime: SLIME_TIERS,
  goblin: GOBLIN_TIERS,
  esqueleto: ESQUELETO_TIERS,
  fauna: {}, // animais vivem em entities/fauna, não têm tier
};

// "Personalidade" de atributo de cada raça (ver enemyLeveling.ts) — é
// RAÇA, não tier: um slimeHeroi tem a mesma tendência de um slime comum,
// só que com mais pontos (level mais alto) pra distribuir.
export const RACE_ATTRIBUTE_WEIGHTS: Record<EnemyRace, AttributeWeights> = {
  slime: SLIME_ATTRIBUTE_WEIGHTS,
  goblin: GOBLIN_ATTRIBUTE_WEIGHTS,
  esqueleto: ESQUELETO_ATTRIBUTE_WEIGHTS,
  fauna: { for: 1, des: 1, con: 1, res: 1 }, // não usado: stats fixos por espécie
};

export function getTierConfig(race: EnemyRace, tier: string): EnemyTierConfig | undefined {
  return RACE_TIERS[race]?.[tier];
}

// Elemento FIXO de cada raça (v0.6, parte 13 — doc "Decisões Confirmadas"): é
// o que faz o ciclo de elementos funcionar (parte 16). Vale pra todos os tiers
// da raça (comum, herói e chefão). Trevas fica fora do ciclo dos 4 primários.
// Por enquanto só guarda o dado — ainda não muda dano nem aparece no jogo.
export const RACE_ELEMENTS: Record<EnemyRace, SkillElement> = {
  slime: "agua",
  goblin: "terra",
  esqueleto: "trevas",
  fauna: "trevas", // fora do ciclo dos 4 primários; fraqueza vem de entities/fauna
};

export function getEnemyElement(race: EnemyRace): SkillElement {
  return RACE_ELEMENTS[race];
}
