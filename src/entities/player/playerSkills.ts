// Slots de habilidade (v0.6, parte 5) — "aprendida" (pool sem limite,
// ver skillRegistry.ts) é diferente de "equipada" (limitada aos slots
// abaixo), mesma separação que equipamento já tem entre inventário e
// slot equipado.
export const ACTIVE_SKILL_SLOT_COUNT = 6;
export const PASSIVE_SKILL_SLOT_COUNT = 3;

export type PlayerSkills = {
  active: (string | null)[]; // tamanho fixo ACTIVE_SKILL_SLOT_COUNT
  passive: (string | null)[]; // tamanho fixo PASSIVE_SKILL_SLOT_COUNT
};

export const DEFAULT_PLAYER_SKILLS: PlayerSkills = {
  active: Array(ACTIVE_SKILL_SLOT_COUNT).fill(null),
  passive: Array(PASSIVE_SKILL_SLOT_COUNT).fill(null),
};

// Quantos slots ATIVOS já estão destravados — PLACEHOLDER (v0.6, parte 5)
// até "nível de CLASSE" existir de verdade (parte 10): por enquanto usa
// o nível do PERSONAGEM mesmo, 1 slot a mais por level, até o teto de 6.
// Trocar a fonte (personagem → classe) depois é só mudar essa função,
// nada que chama ela precisa saber a diferença. Passivos não têm
// progressão nenhuma — os 3 já nascem destravados.
export function countUnlockedActiveSlots(level: number): number {
  return Math.max(1, Math.min(ACTIVE_SKILL_SLOT_COUNT, level));
}

export type SkillSlotType = "active" | "passive";

// Equipa `skillId` no slot pedido — se essa habilidade já estava em
// OUTRO slot (ativo ou passivo), some de lá primeiro (não duplica, só
// move). Não valida se o slot está destravado — quem chama decide isso
// antes (ver GamePage/index.tsx → handleEquipSkill), pra essa função
// continuar pura e sem precisar saber de nível/classe.
export function equipSkill(
  skills: PlayerSkills,
  skillId: string,
  slotType: SkillSlotType,
  slotIndex: number,
): PlayerSkills {
  const active = skills.active.map((id) => (id === skillId ? null : id));
  const passive = skills.passive.map((id) => (id === skillId ? null : id));

  if (slotType === "active") {
    if (slotIndex < 0 || slotIndex >= active.length) return skills;
    active[slotIndex] = skillId;
  } else {
    if (slotIndex < 0 || slotIndex >= passive.length) return skills;
    passive[slotIndex] = skillId;
  }

  return { active, passive };
}

export function unequipSkill(
  skills: PlayerSkills,
  slotType: SkillSlotType,
  slotIndex: number,
): PlayerSkills {
  if (slotType === "active") {
    if (slotIndex < 0 || slotIndex >= skills.active.length) return skills;
    const active = [...skills.active];
    active[slotIndex] = null;
    return { ...skills, active };
  }

  if (slotIndex < 0 || slotIndex >= skills.passive.length) return skills;
  const passive = [...skills.passive];
  passive[slotIndex] = null;
  return { ...skills, passive };
}
