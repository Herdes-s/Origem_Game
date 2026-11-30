import type { KillWeapon } from "../items/staff";
import type { PlayerSkills } from "../player/playerSkills";
import { equipSkill, isSkillLearned, learnSkill } from "../player/playerSkills";

// MISSÕES DE TROCA DE CLASSE (v0.6) — uma por classe destino. Hoje todas
// saem da recepcionista da guilda; a ideia é cada classe ganhar um NPC
// próprio no futuro, por isso o `issuerNpcId` mora aqui nos dados (mesmo
// formato de quest do mural) e não em código.
//
// Tipos de objetivo:
//  - "kills": cada inimigo derrotado conta UM abate se a arma na mão no
//    momento da morte bate com `weaponRule`, seja o ataque básico ou uma
//    habilidade (o que importa é o que está equipado):
//      "staff": cajado na mão (arma de categoria "magia")
//      "bow": arco na mão (arma de categoria "projetil", parte 20)
//      "not_staff": qualquer outra coisa — machado, picareta, espada ou
//      punho vazio; o cajado e o arco NÃO contam
//  - "board_deliveries": entregar missões do MURAL da guilda. É a versão
//    curta da primeira missão da guilda (rank F) pra quem quer VOLTAR a
//    aventureiro; só contam as entregas feitas DEPOIS de aceitar, e não
//    repete diálogo de rank nem mexe no rank.
export type ClassMissionObjective =
  | { type: "kills"; count: number; weaponRule: "staff" | "bow" | "not_staff" }
  | { type: "board_deliveries"; count: number };

export type ClassChangeMissionDef = {
  id: string;
  targetClassId: string;
  title: string;
  description: string;
  issuerNpcId: string; // "recepcionista_guilda" por enquanto
  objective: ClassMissionObjective;
  // Habilidade comum entregue ao completar (já aprendida, sem livro nem
  // ponto) — SÓ na PRIMEIRA vez que o player vira essa classe (ver
  // grantClassRewardSkill e SaveData.classRewardsClaimed). Hoje: Corte
  // pro Guerreiro e Bola Elemental pro Mago. Sem isso (aventureiro) só troca a classe.
  rewardSkillId?: string;
};

export const CLASS_CHANGE_MISSIONS: Record<string, ClassChangeMissionDef> = {
  mago: {
    id: "troca_classe_mago",
    targetClassId: "mago",
    title: "Caminho do Mago",
    description: "Derrote 20 inimigos com um cajado na mão.",
    issuerNpcId: "recepcionista_guilda",
    objective: { type: "kills", count: 20, weaponRule: "staff" },
    rewardSkillId: "bola_elemental",
  },
  guerreiro: {
    id: "troca_classe_guerreiro",
    targetClassId: "guerreiro",
    title: "Caminho do Guerreiro",
    description:
      "Derrote 30 inimigos com machado, picareta, espada ou punhos (o cajado e o arco não contam).",
    issuerNpcId: "recepcionista_guilda",
    objective: { type: "kills", count: 30, weaponRule: "not_staff" },
    rewardSkillId: "corte",
  },
  // v0.6 parte 20: o Arqueiro — derrotar 25 inimigos com o arco na mão; entrega o
  // Tiro Certeiro (as outras duas habilidades dele ainda não são recompensa).
  arqueiro: {
    id: "troca_classe_arqueiro",
    targetClassId: "arqueiro",
    title: "Caminho do Arqueiro",
    description: "Derrote 25 inimigos com um arco na mão.",
    issuerNpcId: "recepcionista_guilda",
    objective: { type: "kills", count: 25, weaponRule: "bow" },
    rewardSkillId: "tiro_certeiro",
  },
  aventureiro: {
    id: "troca_classe_aventureiro",
    targetClassId: "aventureiro",
    title: "Voltar a ser Aventureiro",
    description: "Entregue 2 missões do mural da guilda à recepcionista.",
    issuerNpcId: "recepcionista_guilda",
    objective: { type: "board_deliveries", count: 2 },
  },
};

export function getClassChangeMission(
  targetClassId: string,
): ClassChangeMissionDef | undefined {
  return CLASS_CHANGE_MISSIONS[targetClassId];
}

// Quanto precisa pra completar (abates ou entregas, conforme o objetivo).
export function getMissionTarget(def: ClassChangeMissionDef): number {
  return def.objective.count;
}

// Missão em andamento (vai no save). Só guarda o que muda; o resto vem da
// definição pelo `targetClassId`.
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
  rule: "staff" | "bow" | "not_staff",
  weapon: KillWeapon,
): boolean {
  if (rule === "staff") return weapon === "staff";
  if (rule === "bow") return weapon === "bow";
  return weapon === "other"; // not_staff: nem cajado nem arco
}

export function isClassMissionComplete(state: ClassMissionState): boolean {
  const def = getClassChangeMission(state.targetClassId);
  return !!def && state.progress >= getMissionTarget(def);
}

// Soma `count` abates feitos com `weapon` na mão — só vale em missão de
// "kills", só os que batem com a regra entram, e o progresso para na meta.
// Devolve o MESMO objeto se nada mudou (outro tipo de missão, arma errada,
// já completa, missão desconhecida).
export function advanceClassMissionKills(
  state: ClassMissionState,
  weapon: KillWeapon,
  count: number,
): ClassMissionState {
  const def = getClassChangeMission(state.targetClassId);
  if (!def || def.objective.type !== "kills" || count <= 0) return state;
  if (state.progress >= def.objective.count) return state;
  if (!weaponMatchesRule(def.objective.weaponRule, weapon)) return state;
  return {
    ...state,
    progress: Math.min(def.objective.count, state.progress + count),
  };
}

// Soma `count` entregas de missão do mural — só vale em missão de
// "board_deliveries". Mesmo contrato do de cima (mesmo objeto se nada mudou).
export function advanceClassMissionDeliveries(
  state: ClassMissionState,
  count: number,
): ClassMissionState {
  const def = getClassChangeMission(state.targetClassId);
  if (!def || def.objective.type !== "board_deliveries" || count <= 0)
    return state;
  if (state.progress >= def.objective.count) return state;
  return {
    ...state,
    progress: Math.min(def.objective.count, state.progress + count),
  };
}

// Texto de ajuda do rastreador, conforme o objetivo.
export function getMissionHint(def: ClassChangeMissionDef): string {
  if (def.objective.type === "board_deliveries") {
    return "Só contam entregas do mural feitas depois de aceitar; entregue à Recepcionista";
  }
  if (def.objective.weaponRule === "staff")
    return "Só contam abates com o cajado na mão";
  if (def.objective.weaponRule === "bow")
    return "Só contam abates com o arco na mão";
  return "Só contam abates com outra arma ou punho (cajado e arco não contam)";
}

// RECOMPENSA de habilidade da troca de classe — chega JÁ APRENDIDA (nível 1,
// sem livro e sem gastar ponto) e, se sobrar um slot ativo destravado vazio,
// já equipada nele. Quem controla o "só na primeira vez" é o chamador, com
// `classRewardsClaimed` (trocar mago ↔ guerreiro de ida e volta não pode
// virar fábrica de habilidades). Se o player JÁ conhecia a habilidade (livro,
// por exemplo), não muda nada nela — a recompensa só conta como entregue.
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
