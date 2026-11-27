import type { SkillElement } from "../skills/skillTypes";
import type { EquipmentState } from "../items/equipmentTypes";
import { getItemDefinition } from "../items/itemRegistry";
import { isPrimaryElement, type PrimaryElement } from "../affinity/affinity";

// CICLO E CONFLITO DE ELEMENTOS (v0.6, parte 16 — doc "Sistema de Combate:
// Decisões Confirmadas").
//
// CICLO dos 4 primários: água apaga fogo, fogo queima vento, vento seca terra,
// terra bloqueia água. O dano do PLAYER que leva elemento sobe 30% contra o
// elemento que ele vence e cai 30% contra o que o vence. Luz e Trevas ficam
// FORA do ciclo (sem bônus nem penalidade). Só vale pro dano do player por
// enquanto (decisão dele: o monstro não aplica o ciclo contra o player) e só
// nas HABILIDADES com elemento — o ataque básico só muda o sprite (decisão de
// Claude, ele aprovou seguir assim). O elemento do monstro é fixo por raça
// (raceConfigs.ts, getEnemyElement).
//
// CONFLITO: equipamento de um elemento com o elemento que o jogador usa em
// OPOSIÇÃO (Fogo × Água, Terra × Vento — decisão dele: só os opostos) reduz o
// dano da habilidade em 50%. Não empilha (um conflito já basta).
export const CYCLE_BONUS = 0.3;

// Chave VENCE valor (água vence fogo, fogo vence vento, vento vence terra,
// terra vence água).
export const CYCLE_BEATS: Record<PrimaryElement, PrimaryElement> = {
  agua: "fogo",
  fogo: "vento",
  vento: "terra",
  terra: "agua",
};

export function elementCycleMultiplier(
  attacker: SkillElement | undefined,
  defender: SkillElement | undefined,
): number {
  if (!attacker || !defender) return 1;
  if (!isPrimaryElement(attacker) || !isPrimaryElement(defender)) return 1;
  if (CYCLE_BEATS[attacker] === defender) return 1 + CYCLE_BONUS;
  if (CYCLE_BEATS[defender] === attacker) return 1 - CYCLE_BONUS;
  return 1;
}

export const ELEMENT_CONFLICT_MULTIPLIER = 0.5;

const OPPOSITE: Record<PrimaryElement, PrimaryElement> = {
  fogo: "agua",
  agua: "fogo",
  terra: "vento",
  vento: "terra",
};

export function isElementConflict(
  a: PrimaryElement,
  b: PrimaryElement,
): boolean {
  return OPPOSITE[a] === b;
}

// O elemento de algum equipamento que entra em conflito com `playerElement`, ou
// null se não há conflito. Olha todos os slots equipados (arma na mão, mão
// esquerda, núcleo e, quando existirem, armaduras): é só o item declarar
// `element` na definição (ItemDefinition.element).
export function getEquipmentConflict(
  playerElement: PrimaryElement,
  equipment: EquipmentState,
): PrimaryElement | null {
  for (const slot of Object.values(equipment)) {
    if (!slot) continue;
    const itemElement = getItemDefinition(slot.itemId)?.element;
    if (itemElement && isElementConflict(playerElement, itemElement))
      return itemElement;
  }
  return null;
}
