// Salvamento: monta o snapshot lendo os refs mais recentes, salva na hora
// quando algo raro muda (nível, inventário, moedas, missão...) e faz autosave
// periódico + um último save ao fechar a aba (posição/HP mudam a cada frame
// dentro de refs, por isso o intervalo).
import { useCallback, useEffect, type RefObject } from "react";
import { type ClassMissionState } from "../../../entities/quests/classChangeMission";
import type { HudState } from "../../../types/game";
import { type PlayerAttributes } from "../../../entities/player/playerAttributes";
import { type PlayerSkills } from "../../../entities/player/playerSkills";
import type { Meters } from "../../../entities/effects/elementMeter";
import type { ElementAffinity, PrimaryElement } from "../../../entities/affinity/affinity";
import type { BowCycle } from "../../../entities/items/bow";
import type { ActiveEffect } from "../../../entities/effects/effectTypes";
import { type PlayerProgress } from "../../../entities/player/playerProgress";
import { type ClassProgress } from "../../../entities/player/classProgress";
import { getCurrentMapId } from "../../../data/maps";
import { saveGame } from "../../../entities/save/saveGame";
import type { Inventory } from "../../../entities/items/itemTypes";
import type { EquipmentState } from "../../../entities/items/equipmentTypes";
import { type DiscoveryState } from "../../../entities/discoveries/discoveries";
import type { BestiaryState } from "../../../entities/fauna/bestiary";
import type { InnState } from "../../../entities/inn/inn";
import type { FarmState } from "../../../entities/farm/farm";
import { type ItemPickup } from "../../../entities/items/world/itemPickup";
import { type WorldEvents } from "../../../entities/world/worldEvents";
import { type QuestBoard } from "../../../entities/quests/questBoard";
import type { ActiveQuest } from "../../../entities/quests/questTypes";
import { type CraftOrder } from "../../../entities/items/crafting/craftQueue";
import { type PlayerIdentity } from "../../../entities/player/playerIdentity";
import { type LabirintoProgress } from "../../../entities/labirinto/labirintoProgress";
import { type DialoguesSeen } from "../../../entities/dialogue/dialogueState";

const AUTOSAVE_INTERVAL_MS = 5000;

export function useAutosave({
  attributesRef,
  progressRef,
  posRef,
  hudRef,
  inventoryRef,
  equipmentRef,
  skillsRef,
  classProgressRef,
  effectsRef,
  elementMetersRef,
  affinityRef,
  selectedElementRef,
  lightAxisRef,
  bowCycleRef,
  nucleoBonusGrantedRef,
  discoveriesRef,
  bestiaryRef,
  innRef,
  farmRef,
  hasAchievementBook,
  totalPlayedMsRef,
  worldEventsRef,
  craftQueueRef,
  questBoardRef,
  activeQuestRef,
  dialoguesSeenRef,
  identity,
  tutorialDone,
  labirintoProgress,
  chestsRef,
  chestLootVersionsRef,
  classMissionRef,
  classRewardsClaimedRef,
  pickupsRef,
  isResettingRef,
  attributes,
  progress,
  inventory,
  craftQueue,
  moedas,
  questBoard,
  activeQuest,
}: {
  attributesRef: RefObject<PlayerAttributes>;
  progressRef: RefObject<PlayerProgress>;
  posRef: RefObject<{ x: number; y: number }>;
  hudRef: RefObject<HudState>;
  inventoryRef: RefObject<Inventory>;
  equipmentRef: RefObject<EquipmentState>;
  skillsRef: RefObject<PlayerSkills>;
  classProgressRef: RefObject<ClassProgress>;
  effectsRef: RefObject<ActiveEffect[]>;
  elementMetersRef: RefObject<Meters>;
  affinityRef: RefObject<ElementAffinity | null>;
  selectedElementRef: RefObject<PrimaryElement | null>;
  lightAxisRef: RefObject<number>;
  bowCycleRef: RefObject<BowCycle>;
  nucleoBonusGrantedRef: RefObject<Record<string, boolean>>;
  discoveriesRef: RefObject<DiscoveryState>;
  bestiaryRef: RefObject<BestiaryState>;
  innRef: RefObject<InnState>;
  farmRef: RefObject<FarmState>;
  hasAchievementBook: boolean;
  totalPlayedMsRef: RefObject<number>;
  worldEventsRef: RefObject<WorldEvents>;
  craftQueueRef: RefObject<CraftOrder[]>;
  questBoardRef: RefObject<QuestBoard>;
  activeQuestRef: RefObject<ActiveQuest | null>;
  dialoguesSeenRef: RefObject<DialoguesSeen>;
  identity: PlayerIdentity;
  tutorialDone: boolean;
  labirintoProgress: LabirintoProgress;
  chestsRef: RefObject<Record<string, Inventory>>;
  chestLootVersionsRef: RefObject<Record<string, number>>;
  classMissionRef: RefObject<ClassMissionState | null>;
  classRewardsClaimedRef: RefObject<string[]>;
  pickupsRef: RefObject<ItemPickup[]>;
  isResettingRef: RefObject<boolean>;
  attributes: PlayerAttributes;
  progress: PlayerProgress;
  inventory: Inventory;
  craftQueue: CraftOrder[];
  moedas: number;
  questBoard: QuestBoard;
  activeQuest: ActiveQuest | null;
}) {
  // Monta o snapshot pra salvar, sempre lendo os refs mais recentes (não
  // captura valor "velho" de closure, mesmo chamado de dentro de um
  // interval configurado uma vez só no mount). useCallback com deps
  // vazias é seguro aqui porque só lê `.current` de refs — nunca captura
  // state direto, então a identidade nunca precisa mudar.
  const buildSnapshot = useCallback(
    () => ({
      attributes: attributesRef.current,
      progress: progressRef.current,
      position: posRef.current,
      hp: hudRef.current.hp,
      mana: hudRef.current.mana,
      score: hudRef.current.score,
      moedas: hudRef.current.moedas,
      mapId: getCurrentMapId(),
      inventory: inventoryRef.current,
      equipment: equipmentRef.current,
      skills: skillsRef.current,
      classProgress: classProgressRef.current,
      effects: effectsRef.current,
      elementMeters: elementMetersRef.current,
      // só entra no save depois do sorteio (Aventureiro ainda sem sorteio = ausente)
      ...(affinityRef.current ? { affinity: affinityRef.current } : {}),
      ...(selectedElementRef.current ? { selectedElement: selectedElementRef.current } : {}),
      // eixo Luz/Trevas (parte 17): só vai pro save fora do padrão 50/50
      ...(lightAxisRef.current !== 50 ? { lightAxis: lightAxisRef.current } : {}),
      // tipo de flecha do arco (parte 19): só vai pro save se não for a física
      ...(bowCycleRef.current.arrowType === "magica" ? { arrowType: "magica" as const } : {}),
      nucleoBonusGranted: nucleoBonusGrantedRef.current,
      discoveries: discoveriesRef.current,
      bestiary: bestiaryRef.current,
      inn: innRef.current,
      farm: farmRef.current,
      hasAchievementBook,
      totalPlayedMs: totalPlayedMsRef.current,
      worldEvents: worldEventsRef.current,
      craftQueue: craftQueueRef.current,
      questBoard: questBoardRef.current,
      activeQuest: activeQuestRef.current,
      dialoguesSeen: dialoguesSeenRef.current,
      identity,
      tutorialDone,
      labirintoProgress,
      chests: chestsRef.current,
      chestLootVersions: chestLootVersionsRef.current,
      classMission: classMissionRef.current,
      classRewardsClaimed: classRewardsClaimedRef.current,
      pickups: pickupsRef.current,
    }),
    [
      totalPlayedMsRef,
      questBoardRef,
      activeQuestRef,
      dialoguesSeenRef,
      identity,
      tutorialDone,
      labirintoProgress,
      hasAchievementBook,
      classMissionRef,
      classProgressRef,
      classRewardsClaimedRef,
      discoveriesRef,
      bestiaryRef,
      innRef,
      farmRef,
      effectsRef,
      elementMetersRef,
      affinityRef,
      selectedElementRef,
      lightAxisRef,
      bowCycleRef,
      skillsRef,
      chestLootVersionsRef,
      chestsRef,
      attributesRef,
      craftQueueRef,
      equipmentRef,
      hudRef,
      inventoryRef,
      nucleoBonusGrantedRef,
      pickupsRef,
      posRef,
      progressRef,
      worldEventsRef,
    ],
  );

  // Salva na hora quando atributos ou progresso mudam (level up, ponto
  // alocado), inventário muda, moedas mudam (vendeu algo), a fila de
  // craft muda (mandar craftar, coletar), ou missão muda (aceitar,
  // progredir, entregar) — essas mudanças são raras, então salvar na
  // hora não pesa.
  useEffect(() => {
    saveGame(buildSnapshot());
  }, [
    attributes,
    progress,
    inventory,
    craftQueue,
    moedas,
    questBoard,
    activeQuest,
    buildSnapshot,
  ]);

  // Posição/HP/score mudam a cada frame dentro de refs (não disparam
  // re-render), então autosave periódico + um último save ao fechar/trocar
  // de aba é o jeito de não perder esse progresso.
  //
  // isResettingRef existe só por causa do "Resetar jogo" (GameMenu): sem
  // ele, o beforeunload dispara bem na hora do window.location.reload()
  // e REGRAVA o save que acabou de ser apagado (clearSave), fazendo o
  // reset parecer que não fez nada — o autosave e o reset brigando pelo
  // mesmo localStorage. Setar essa ref antes do reload silencia os dois
  // autosaves só naquele instante.
  useEffect(() => {
    const interval = setInterval(() => {
      if (!isResettingRef.current) saveGame(buildSnapshot());
    }, AUTOSAVE_INTERVAL_MS);

    const handleBeforeUnload = () => {
      if (!isResettingRef.current) saveGame(buildSnapshot());
    };
    window.addEventListener("beforeunload", handleBeforeUnload);

    return () => {
      clearInterval(interval);
      window.removeEventListener("beforeunload", handleBeforeUnload);
    };
  }, [buildSnapshot, isResettingRef]);

  return {
    buildSnapshot,
  };
}
