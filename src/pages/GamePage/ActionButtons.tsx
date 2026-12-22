import type { ActiveQuest } from "../../entities/quests/questTypes";
import { isClassMissionComplete, type ClassMissionState } from "../../entities/quests/classChangeMission";
import { type ResourceNodeState } from "../../entities/items/world/resourceNode";
import type { NpcConfig, NpcRole } from "../../data/maps";
import type { ChestConfig } from "../../data/maps/types";
import { isVerifiedAdventurer, type PlayerIdentity } from "../../entities/player/playerIdentity";
import type { DialogueScript } from "../../entities/dialogue/dialogueTypes";
import type { ActivePanel } from "./types";
import styles from "./GamePage.module.scss";

// Rótulo do botão de interação DEPOIS do primeiro diálogo (ou pra NPCs
// sem diálogo nenhum, como o mural) — "Falar" deixa de fazer sentido
// nesse ponto, já que o player já conhece o NPC.
const ROLE_ACTION_LABEL: Record<NpcRole, string> = {
  pocoes: "Poções",
  forja: "Forjar",
  guilda: "Vender",
  mural: "Missões",
  guarda: "",
  hospedaria: "Hospedar",
  cama: "Dormir",
  canteiro: "Canteiro",
  fazendeiro: "Falar",
  comerciante: "Comerciar",
};

// Botões de ação perto do player (coletar/cortar/minerar, abrir baú e a ação
// do NPC: Falar, Entregar missão, Mudar de Classe, loja...). Quando mais de um
// vale ao mesmo tempo, aparecem EMPILHADOS — nenhuma ação some atrás da outra.
export function ActionButtons({
  nearbyNpc,
  craftShop,
  activeDialogue,
  activePanel,
  canChatCasually,
  handleTalkCasually,
  classMission,
  handleCompleteClassMission,
  identity,
  onOpenClassChoice,
  handleInteractionButtonClick,
  readyQuestForNearbyNpc,
  seenNearbyNpc,
  pendingDialogueScript,
  isHarvesting,
  nearbyPickupId,
  handleCollectPickup,
  nearbyNode,
  nearbyNodeLabel,
  handleStartHarvest,
  nearbyChest,
  handleOpenChest,
}: {
  nearbyNpc: NpcConfig | null;
  craftShop: NpcRole | null;
  activeDialogue: DialogueScript | null;
  activePanel: ActivePanel | null;
  canChatCasually: boolean;
  handleTalkCasually: () => void;
  classMission: ClassMissionState | null;
  handleCompleteClassMission: () => void;
  identity: PlayerIdentity;
  onOpenClassChoice: () => void;
  handleInteractionButtonClick: () => void;
  readyQuestForNearbyNpc: ActiveQuest | null;
  seenNearbyNpc: boolean;
  pendingDialogueScript: DialogueScript | null;
  isHarvesting: boolean;
  nearbyPickupId: number | null;
  handleCollectPickup: () => void;
  nearbyNode: ResourceNodeState | null;
  nearbyNodeLabel: string | null;
  handleStartHarvest: () => void;
  nearbyChest: ChestConfig | null;
  handleOpenChest: () => void;
}) {
  // Antes: "Coletar/Cortar/Minerar" (perto de pickup/nó) e a ação
  // do NPC (Falar/Craft/Vender/Entregar missão) podiam aparecer
  // JUNTOS, exatamente no mesmo lugar da tela — os dois botões
  // ficavam um em cima do outro. Agora, quando os DOIS são
  // válidos ao mesmo tempo (ex: item caído perto de um NPC), os
  // dois aparecem — só que EMPILHADOS (NPC embaixo, coleta em
  // cima), então nenhuma das duas ações fica escondida/perdida.
  const npcButton =
    nearbyNpc !== null &&
    craftShop === null &&
    activeDialogue === null ? (
      <>
        {canChatCasually && (
          <button
            className={styles.craft_reopen_button}
            onClick={handleTalkCasually}
            type="button"
          >
            Falar
          </button>
        )}
        {nearbyNpc.role === "guilda" &&
          classMission &&
          isClassMissionComplete(classMission) && (
            <button
              className={styles.craft_reopen_button}
              onClick={handleCompleteClassMission}
              type="button"
            >
              Entregar missão de classe
            </button>
          )}
        {nearbyNpc.role === "guilda" &&
          isVerifiedAdventurer(identity) && (
            <button
              className={styles.craft_reopen_button}
              onClick={onOpenClassChoice}
              type="button"
            >
              Mudar de Classe
            </button>
          )}
        <button
          className={styles.craft_reopen_button}
          onClick={handleInteractionButtonClick}
          type="button"
        >
          {readyQuestForNearbyNpc && seenNearbyNpc
            ? "Entregar missão"
            : pendingDialogueScript
              ? "Falar"
              : ROLE_ACTION_LABEL[nearbyNpc.role]}
        </button>
      </>
    ) : null;

  const collectButton = isHarvesting ? null : nearbyPickupId !== null ? (
    <button
      className={styles.collect_button}
      onClick={handleCollectPickup}
      type="button"
    >
      Coletar
    </button>
  ) : nearbyNode !== null && nearbyNodeLabel !== null ? (
    <button
      className={styles.collect_button}
      onClick={handleStartHarvest}
      type="button"
    >
      {nearbyNodeLabel}
    </button>
  ) : null;

  // Baú — mesmo princípio do NPC (não abre por cima de outro
  // painel/diálogo já aberto); entra na MESMA pilha, então um
  // baú perto de um NPC ou de um item no chão mostra os dois
  // botões, não some um pelo outro.
  const chestButton =
    nearbyChest !== null &&
    craftShop === null &&
    activeDialogue === null &&
    activePanel === null ? (
      <button
        className={styles.craft_reopen_button}
        onClick={handleOpenChest}
        type="button"
      >
        Abrir {nearbyChest.name ?? "baú"}
      </button>
    ) : null;

  if (!npcButton && !collectButton && !chestButton) return null;

  return (
    <div className={styles.action_button_stack}>
      {collectButton}
      {chestButton}
      {npcButton}
    </div>
  );
}
