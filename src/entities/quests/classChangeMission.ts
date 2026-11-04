import type { KillWeapon } from "../items/staff";
import type { PlayerSkills } from "../player/playerSkills";
import { equipSkill, isSkillLearned, learnSkill } from "../player/playerSkills";

// MISSÕES DE TROCA DE CLASSE (v0.6, parte 2 do plano) — uma por classe
// destino. Hoje todas saem da recepcionista da guilda; a ideia é cada
// classe ganhar um NPC próprio no futuro, por isso o `issuerNpcId` mora
// aqui nos dados (mesmo formato de quest do mural) e não em código.
//
// Regra de contagem: cada inimigo derrotado conta UM abate se a arma na
// mão no momento da morte bate com `weaponRule`, seja o ataque básico ou
// uma habilidade (o que importa é o que está equipado):
//  - "staff": cajado na mão (arma de categoria "magia")
//  - "not_staff": qualquer outra coisa — machado, picareta, espada ou
//    punho vazio; só o cajado NÃO conta
//
// Aventureiro não está aqui: a missão de voltar a aventureiro é a primeira
// missão da guilda (rank F), que não é de abate — entra na parte 5.
export type ClassChangeMissionDef = {
  id: string;
  targetClassId: string;
  title: string;
  description: string;
  issuerNpcId: string; // "recepcionista_guilda" por enquanto
  killsRequired: number;
  weaponRule: "staff" | "not_staff";
  // Habilidade comum entregue ao completar (já aprendida, sem livro nem
  // ponto) — SÓ na PRIMEIRA vez que o player vira essa classe (ver
  // grantClassRewardSkill e SaveData.classRewardsClaimed). Placeholder: por
  // enquanto são habilidades de teste.
  rewardSkillId?: string;
};

export const CLASS_CHANGE_MISSIONS: Record<string, ClassChangeMissionDef> = {
  mago: {
    id: "troca_classe_mago",
    targetClassId: "mago",
    title: "Caminho do Mago",
    description: "Derrote 20 inimigos com um cajado na mão.",
    issuerNpcId: "recepcionista_guilda",
    killsRequired: 20,
    weaponRule: "staff",
    rewardSkillId: "bola_de_teste",
  },
  guerreiro: {
    id: "troca_classe_guerreiro",
    targetClassId: "guerreiro",
    title: "Caminho do Guerreiro",
    description:
      "Derrote 30 inimigos com machado, picareta, espada ou punhos (o cajado não conta).",
    issuerNpcId: "recepcionista_guilda",
    killsRequired: 30,
    weaponRule: "not_staff",
    rewardSkillId: "golpe_de_teste",
  },
};

export function getClassChangeMission(
  targetClassId: string,
): ClassChangeMissionDef | undefined {
  return CLASS_CHANGE_MISSIONS[targetClassId];
}

// Missão em andamento (vai no save). Só guarda o que muda; o resto vem da
// definição pelo `missionId`.
export type ClassMissionState = {
  missionId: string; // ClassChangeMissionDef.id
  targetClassId: string;
  progress: number;
};

export function startClassMission(
  def: ClassChangeMissionDef,
): ClassMissionState {
  return { missionId: def.id, targetClassId: def.targetClassId, progress: 0 };
}

export function weaponMatchesRule(
  rule: ClassChangeMissionDef["weaponRule"],
  weapon: KillWeapon,
): boolean {
  return rule === "staff" ? weapon === "staff" : weapon === "other";
}

export function isClassMissionComplete(state: ClassMissionState): boolean {
  const def = getClassChangeMission(state.targetClassId);
  return !!def && state.progress >= def.killsRequired;
}

// Soma `count` abates feitos com `weapon` na mão — só os que batem com a
// regra entram, e o progresso para na meta. Devolve o MESMO objeto se
// nada mudou (arma errada, já completa, missão desconhecida).
export function advanceClassMission(
  state: ClassMissionState,
  weapon: KillWeapon,
  count: number,
): ClassMissionState {
  const def = getClassChangeMission(state.targetClassId);
  if (!def || count <= 0 || state.progress >= def.killsRequired) return state;
  if (!weaponMatchesRule(def.weaponRule, weapon)) return state;
  return {
    ...state,
    progress: Math.min(def.killsRequired, state.progress + count),
  };
}

// RECOMPENSA de habilidade da troca de classe (v0.6, parte 4) — chega JÁ
// APRENDIDA (nível 1, sem livro e sem gastar ponto) e, se sobrar um slot
// ativo destravado vazio, já equipada nele. Quem controla o "só na primeira
// vez" é o chamador, com `classRewardsClaimed` (trocar mago ↔ guerreiro de
// ida e volta não pode virar fábrica de habilidades). Se o player JÁ conhecia
// a habilidade (livro, por exemplo), não muda nada nela — a recompensa só
// conta como entregue.
export type ClassRewardResult = {
  skills: PlayerSkills;
  alreadyKnew: boolean; // já tinha a habilidade antes da recompensa
  equippedSlot: number | null; // slot ativo (0-based) onde foi equipada, se coube
};

export function grantClassRewardSkill(
  skills: PlayerSkills,
  skillId: string,
  unlockedActiveSlots: number,
): ClassRewardResult {
  if (isSkillLearned(skills, skillId))
    return { skills, alreadyKnew: true, equippedSlot: null };

  let next = learnSkill(skills, skillId);
  let equippedSlot: number | null = null;
  for (let i = 0; i < unlockedActiveSlots; i++) {
    if (next.active[i] === null) {
      next = equipSkill(next, skillId, "active", i);
      equippedSlot = i;
      break;
    }
  }
  return { skills: next, alreadyKnew: false, equippedSlot };
}

export function hasClaimedClassReward(
  claimed: string[],
  classId: string,
): boolean {
  return claimed.includes(classId);
}
