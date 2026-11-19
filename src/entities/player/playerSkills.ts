import { getSkillDefinition } from "../skills/skillRegistry";
import {
  ADVENTURER_XP_MULTIPLIER,
  SKILL_XP_BASE,
  SKILL_XP_GROWTH_PER_LEVEL,
  getMaxSkillLevel,
} from "../skills/skillProgression";

// Slots de habilidade (v0.6, parte 5) — "aprendida" (pool sem limite,
// ver skillRegistry.ts) é diferente de "equipada" (limitada aos slots
// abaixo), mesma separação que equipamento já tem entre inventário e
// slot equipado.
export const ACTIVE_SKILL_SLOT_COUNT = 6;
export const PASSIVE_SKILL_SLOT_COUNT = 3;

export type PlayerSkills = {
  active: (string | null)[]; // tamanho fixo ACTIVE_SKILL_SLOT_COUNT
  passive: (string | null)[]; // tamanho fixo PASSIVE_SKILL_SLOT_COUNT
  // Habilidades já APRENDIDAS (v0.6, parte 6) — id → progresso próprio
  // dela. Só uma habilidade aqui dentro pode ser arrastada pro slot (ver
  // SkillBookPanel.tsx); estar no registro (skillRegistry.ts) não é mais
  // suficiente sozinho, precisa ter sido aprendida gastando ponto.
  learned: Record<string, SkillProgress>;
  // Habilidades DESCOBERTAS lendo o livro delas (v0.6) — só estas (mais as
  // já aprendidas) aparecem no Livro de Habilidades; o resto fica
  // invisível até alguém ler o livro certo (ver definitions/livros.ts).
  // Estar aqui só mostra a habilidade: aprender continua custando ponto,
  // nível e classe, como antes. Saves antigos não têm o campo e caem no
  // default [] (as já aprendidas aparecem do mesmo jeito, via `learned`).
  discovered: string[];
};

export type SkillProgress = {
  level: number;
  xp: number; // xp acumulado no level atual — pode passar do requisito e
  // ficar "esperando" até o player gastar 1 ponto de habilidade pra
  // evoluir de verdade (ver levelUpSkill abaixo)
};

export const DEFAULT_PLAYER_SKILLS: PlayerSkills = {
  active: Array(ACTIVE_SKILL_SLOT_COUNT).fill(null),
  passive: Array(PASSIVE_SKILL_SLOT_COUNT).fill(null),
  learned: {},
  discovered: [],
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

// ── APRENDIZADO E EVOLUÇÃO (v0.6, parte 6) ─────────────────────────────────
// XP por uso — mesmo valor pra toda habilidade por enquanto (rank/raridade
// mudando isso é a parte 12).
export const SKILL_XP_PER_USE = 5;

// Curva de XP por nível da habilidade (v0.6, parte 6 do sistema de
// combate): a base de skillProgression.ts sobe ~25% por nível (10, 13, 16,
// 20...), e o Aventureiro precisa de 50% a mais (evolui mais devagar). Sem
// `classId` vale como as demais classes.
export function xpRequiredForSkillLevel(
  level: number,
  classId?: string,
): number {
  const base = SKILL_XP_BASE * SKILL_XP_GROWTH_PER_LEVEL ** (level - 1);
  return Math.round(
    classId === "aventureiro" ? base * ADVENTURER_XP_MULTIPLIER : base,
  );
}

// Nível máximo já alcançado? (comum 10, rara 7 — ver skillProgression.ts.)
// Habilidade desconhecida do registro nunca conta como no máximo.
export function isSkillAtMaxLevel(
  skills: PlayerSkills,
  skillId: string,
): boolean {
  const current = skills.learned[skillId];
  const def = getSkillDefinition(skillId);
  return !!current && !!def && current.level >= getMaxSkillLevel(def);
}

// A habilidade aparece no Livro de Habilidades? Já aprendida sempre
// aparece (inclui saves antigos); senão precisa ter sido descoberta lendo
// o livro.
export function isSkillDiscovered(
  skills: PlayerSkills,
  skillId: string,
): boolean {
  return (
    skills.learned[skillId] !== undefined || skills.discovered.includes(skillId)
  );
}

// Registra a habilidade como descoberta (ler o livro). Não faz nada se já
// era conhecida — quem chama decide se consome o livro.
export function discoverSkill(
  skills: PlayerSkills,
  skillId: string,
): PlayerSkills {
  if (isSkillDiscovered(skills, skillId)) return skills;
  return { ...skills, discovered: [...skills.discovered, skillId] };
}

export function isSkillLearned(skills: PlayerSkills, skillId: string): boolean {
  return skills.learned[skillId] !== undefined;
}

// Aprende uma habilidade nova (level 1, xp 0) — não faz nada se já
// estava aprendida (nunca reseta progresso por engano). Não valida
// requisito de nível nem desconta ponto de habilidade — quem chama
// decide isso antes (ver GamePage/index.tsx → handleLearnSkill), essa
// função só aplica o resultado.
export function learnSkill(
  skills: PlayerSkills,
  skillId: string,
): PlayerSkills {
  if (isSkillLearned(skills, skillId)) return skills;
  return {
    ...skills,
    learned: { ...skills.learned, [skillId]: { level: 1, xp: 0 } },
  };
}

// Soma XP a uma habilidade já aprendida (não faz nada se não estiver
// aprendida ainda). Pode ultrapassar o requisito do level atual — fica
// "esperando" até o player gastar 1 ponto pra evoluir de verdade (ver
// levelUpSkill), exatamente como decidido em conversa: XP cheia é só o
// REQUISITO pra poder evoluir, a evolução em si é um gasto deliberado.
export function gainSkillXp(
  skills: PlayerSkills,
  skillId: string,
  amount: number,
): PlayerSkills {
  const current = skills.learned[skillId];
  if (!current) return skills;
  // No nível máximo não há mais pra onde evoluir: o XP para de acumular.
  if (isSkillAtMaxLevel(skills, skillId)) return skills;

  return {
    ...skills,
    learned: {
      ...skills.learned,
      [skillId]: { ...current, xp: current.xp + amount },
    },
  };
}

export function canLevelUpSkill(
  skills: PlayerSkills,
  skillId: string,
  classId?: string,
): boolean {
  const current = skills.learned[skillId];
  if (!current) return false;
  if (isSkillAtMaxLevel(skills, skillId)) return false;
  return current.xp >= xpRequiredForSkillLevel(current.level, classId);
}

// Evolui 1 nível — só faz efeito se a XP já estiver cheia (ver
// canLevelUpSkill); quem chama já checou ponto de habilidade disponível
// antes (mesmo padrão de learnSkill acima). Consome só o XP do
// requisito, o excedente continua acumulado pro próximo nível.
export function levelUpSkill(
  skills: PlayerSkills,
  skillId: string,
  classId?: string,
): PlayerSkills {
  const current = skills.learned[skillId];
  if (!current) return skills;
  if (isSkillAtMaxLevel(skills, skillId)) return skills;
  const required = xpRequiredForSkillLevel(current.level, classId);
  if (current.xp < required) return skills;

  return {
    ...skills,
    learned: {
      ...skills.learned,
      [skillId]: { level: current.level + 1, xp: current.xp - required },
    },
  };
}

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
  // Slot do tipo certo: passiva só em slot passivo, ativa só em slot ativo
  // (passiva num slot ativo viraria um botão que não faz nada).
  const isPassiveSkill = getSkillDefinition(skillId)?.passive !== undefined;
  if (isPassiveSkill !== (slotType === "passive")) return skills;

  const active = skills.active.map((id) => (id === skillId ? null : id));
  const passive = skills.passive.map((id) => (id === skillId ? null : id));

  if (slotType === "active") {
    if (slotIndex < 0 || slotIndex >= active.length) return skills;
    active[slotIndex] = skillId;
  } else {
    if (slotIndex < 0 || slotIndex >= passive.length) return skills;
    passive[slotIndex] = skillId;
  }

  return { ...skills, active, passive };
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
