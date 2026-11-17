// Lista de missões mostrada no QuestTracker (canto esquerdo) — função pura,
// montada a partir do estado do jogo.
import {
  getMissionHint,
  getMissionTarget,
  getClassChangeMission,
  hasClaimedClassReward,
  isClassMissionComplete,
  type ClassMissionState,
} from "../../entities/quests/classChangeMission";
import type {
  ActiveQuest,
  TrackedQuestView,
} from "../../entities/quests/questTypes";
import {
  isVerifiedAdventurer,
  MAIN_QUEST_2_TARGET_ANDAR,
  QUESTS_REQUIRED_FOR_RANK_F,
  type PlayerIdentity,
} from "../../entities/player/playerIdentity";
import { LABIRINTO_FLOORS } from "../../data/maps/labirinto";
import { type LabirintoProgress } from "../../entities/labirinto/labirintoProgress";
import {
  hasSeenDialogue,
  type DialoguesSeen,
} from "../../entities/dialogue/dialogueState";

export function buildTrackedQuests({
  activeQuest,
  classMission,
  classRewardsClaimed,
  dialoguesSeen,
  identity,
  labirintoProgress,
}: {
  activeQuest: ActiveQuest | null;
  classMission: ClassMissionState | null;
  classRewardsClaimed: string[];
  dialoguesSeen: DialoguesSeen;
  identity: PlayerIdentity;
  labirintoProgress: LabirintoProgress;
}): TrackedQuestView[] {
  const trackedQuests: TrackedQuestView[] = [];
  if (activeQuest) {
    trackedQuests.push({
      id: activeQuest.questId,
      title: activeQuest.title,
      description: activeQuest.description,
      difficulty: activeQuest.difficulty,
      progress: activeQuest.progress,
      target: activeQuest.targetCount,
      rewardLabel: `${activeQuest.reward} moedas`,
      turnInHint: `Fale com ${activeQuest.issuerNpcName} pra entregar`,
    });
  }
  // Missão de troca de classe em andamento (v0.6).
  if (classMission) {
    const missionDef = getClassChangeMission(classMission.targetClassId);
    if (missionDef) {
      trackedQuests.push({
        id: missionDef.id,
        title: missionDef.title,
        description: missionDef.description,
        progress: classMission.progress,
        target: getMissionTarget(missionDef),
        rewardLabel: !missionDef.rewardSkillId
          ? "Nova classe"
          : hasClaimedClassReward(classRewardsClaimed, missionDef.targetClassId)
            ? "Nova classe (a habilidade só vale na 1ª vez)"
            : "Nova classe e uma habilidade comum",
        turnInHint: isClassMissionComplete(classMission)
          ? "Missão completa — fale com a Recepcionista da guilda para entregar"
          : getMissionHint(missionDef),
      });
    }
  }
  // Só aparece no tracker DEPOIS que o player fala com a Recepcionista
  // pela primeira vez — antes disso a missão "virar aventureiro
  // verificado" nem existe pra ele, não faz sentido já rastrear.
  if (
    hasSeenDialogue(dialoguesSeen, "recepcionista_guilda") &&
    !isVerifiedAdventurer(identity)
  ) {
    trackedQuests.push({
      id: "aventureiro_verificado",
      title: "Aventureiro Verificado",
      description:
        "Entregue missões do mural com a Recepcionista da Guilda até ganhar a confiança dela.",
      progress: identity.questsCompletedTowardRank,
      target: QUESTS_REQUIRED_FOR_RANK_F,
      rewardLabel: "Libera compra e venda em toda a cidade",
      turnInHint: "Fale com a Recepcionista da Guilda ao completar",
    });
  }
  // Missão principal 2 — aparece assim que a Hya dá a missão (ativa),
  // e continua visível mesmo depois do andar limpo (ready_to_report),
  // já que a entrega de verdade ainda depende de falar com ela (roteiro
  // de relatório ainda não escrito, ver data/dialogues/index.ts).
  if (
    identity.mainQuest2Status === "active" ||
    identity.mainQuest2Status === "ready_to_report"
  ) {
    const targetFloor = LABIRINTO_FLOORS.find(
      (f) => f.andar === MAIN_QUEST_2_TARGET_ANDAR,
    );
    const totalRooms = targetFloor?.rooms.length ?? 0;
    const completedCount = targetFloor
      ? targetFloor.rooms.filter((r) =>
          labirintoProgress.completedRooms.includes(r.mapId),
        ).length
      : 0;
    trackedQuests.push({
      id: "ecos_do_primeiro_andar",
      title: "Ecos do Primeiro Andar",
      description:
        "Conclua todas as salas do primeiro andar da Torre e volte pra dar um relatório à Hya.",
      progress: completedCount,
      target: totalRooms,
      rewardLabel: "Avança a missão principal",
      turnInHint:
        identity.mainQuest2Status === "ready_to_report"
          ? "Andar limpo — fale com a Recepcionista da Guilda pra entregar o relatório"
          : "Fale com a Recepcionista da Guilda ao completar todas as salas",
    });
  }
  return trackedQuests;
}
