// Missão de troca de classe (aceitar, abandonar, entregar) e as classes cuja
// habilidade de recompensa já foi entregue (anti-farm).
import { useEffect, useRef, useState, type RefObject, type Dispatch, type SetStateAction } from "react";
import { getClassChangeMission, grantClassRewardSkill, hasClaimedClassReward, isClassMissionComplete, startClassMission, type ClassMissionState } from "../../../entities/quests/classChangeMission";
import type { DamageNumber } from "../../../types/game";
import { countUnlockedActiveSlots, type PlayerSkills } from "../../../entities/player/playerSkills";
import { getSkillDefinition } from "../../../entities/skills/skillRegistry";
import { nextDamageNumberId } from "../../../entities/combat/damageNumberId";
import { DEFAULT_CLASS_PROGRESS } from "../../../entities/player/classProgress";
import { getClassDefinition } from "../../../entities/classes/classRegistry";
import type { SaveData } from "../../../entities/save/saveGame";

export function useClassMission({
  savedGame,
  applyClassChange,
  damageNumbersRef,
  posRef,
  skillsRef,
  setSkills,
}: {
  savedGame: SaveData | null;
  applyClassChange: (classId: string) => void;
  damageNumbersRef: RefObject<DamageNumber[]>;
  posRef: RefObject<{ x: number; y: number }>;
  skillsRef: RefObject<PlayerSkills>;
  setSkills: Dispatch<SetStateAction<PlayerSkills>>;
}) {
  // Missão de TROCA DE CLASSE em andamento (v0.6, ver
  // entities/quests/classChangeMission.ts) — conta abates conforme a arma
  // na mão. Entra no save. O fluxo é aceitar/abandonar/entregar
  // (handlers abaixo), feito na guilda.
  const [classMission, setClassMission] = useState<ClassMissionState | null>(
    savedGame?.classMission ?? null,
  );
  const classMissionRef = useRef<ClassMissionState | null>(classMission);
  useEffect(() => {
    classMissionRef.current = classMission;
  }, [classMission]);

  // Classes cuja habilidade de recompensa já foi entregue (só vale na
  // PRIMEIRA vez que vira cada classe — anti-farm, ver grantClassRewardSkill).
  const [classRewardsClaimed, setClassRewardsClaimed] = useState<string[]>(
    savedGame?.classRewardsClaimed ?? [],
  );
  const classRewardsClaimedRef = useRef<string[]>(classRewardsClaimed);
  useEffect(() => {
    classRewardsClaimedRef.current = classRewardsClaimed;
  }, [classRewardsClaimed]);

  // Fluxo da troca de classe por missão (v0.6, parte 3 do plano):
  //  - aceitar: começa a missão da classe escolhida (uma por vez); a classe
  //    ATUAL continua valendo
  //  - abandonar: some a missão e o progresso, sem custo, continua na classe
  //  - entregar (com a recepcionista, missão completa): AÍ a classe troca e
  //    o nível da classe reinicia
  const handleAcceptClassMission = (classId: string) => {
    if (classMission) return;
    const def = getClassChangeMission(classId);
    if (def) setClassMission(startClassMission(def));
  };

  const handleAbandonClassMission = () => {
    setClassMission(null);
  };

  const handleCompleteClassMission = () => {
    if (!classMission || !isClassMissionComplete(classMission)) return;
    const classId = classMission.targetClassId;
    const missionDef = getClassChangeMission(classId);
    const targetClass = getClassDefinition(classId);
    applyClassChange(classId);
    setClassMission(null);

    const pushText = (
      text: string,
      color: string,
      yOffset: number,
      timer: number,
    ) => {
      damageNumbersRef.current.push({
        id: nextDamageNumberId(),
        x: posRef.current.x,
        y: posRef.current.y - yOffset,
        value: 0,
        timer,
        maxTimer: timer,
        isCrit: false,
        taken: true,
        text,
        color,
      });
    };
    pushText(
      targetClass
        ? `Agora você é ${targetClass.name}`
        : "Missão de classe concluída",
      "#facc15",
      30,
      120,
    );

    // Habilidade de recompensa — só na PRIMEIRA vez que vira essa classe.
    if (
      missionDef?.rewardSkillId &&
      !hasClaimedClassReward(classRewardsClaimedRef.current, classId)
    ) {
      // A classe acabou de reiniciar: os slots destravados são os do nível inicial.
      const reward = grantClassRewardSkill(
        skillsRef.current,
        missionDef.rewardSkillId,
        countUnlockedActiveSlots(DEFAULT_CLASS_PROGRESS.level),
      );
      setSkills(reward.skills);
      skillsRef.current = reward.skills;
      const next = [...classRewardsClaimedRef.current, classId];
      classRewardsClaimedRef.current = next;
      setClassRewardsClaimed(next);
      const skillName =
        getSkillDefinition(missionDef.rewardSkillId)?.name ?? "habilidade";
      pushText(
        reward.alreadyKnew
          ? `Você já conhecia ${skillName}`
          : `Habilidade aprendida: ${skillName}`,
        "#4ade80",
        52,
        150,
      );
    }
  };

  return {
    classMission,
    setClassMission,
    classRewardsClaimed,
    classMissionRef,
    classRewardsClaimedRef,
    handleAcceptClassMission,
    handleAbandonClassMission,
    handleCompleteClassMission,
  };
}
