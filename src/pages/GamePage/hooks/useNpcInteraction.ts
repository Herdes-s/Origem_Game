// Interação com o NPC mais próximo: qual diálogo está pendente, bate-papo
// ambiental, entrega de missão pelo emissor e o que o botão de interação faz
// (diálogo, entregar, recusar sem rank ou abrir a loja).
import { type Dispatch, type SetStateAction } from "react";
import type { NpcConfig, NpcRole } from "../../../data/maps";
import { ROLES_REQUIRING_RANK } from "../../../data/maps";
import type { ActiveQuest } from "../../../entities/quests/questTypes";
import { isVerifiedAdventurer, type PlayerIdentity } from "../../../entities/player/playerIdentity";
import { getDialogueScript, getIdleDialogue } from "../../../data/dialogues";
import { npcLine } from "../../../entities/dialogue/dialogueTypes";
import type { DialogueScript } from "../../../entities/dialogue/dialogueTypes";
import { hasSeenDialogue, type DialoguesSeen } from "../../../entities/dialogue/dialogueState";

export function useNpcInteraction({
  nearbyNpc,
  dialoguesSeen,
  identity,
  activeQuest,
  setActiveDialogue,
  setCraftShop,
  handleTurnInQuest,
}: {
  nearbyNpc: NpcConfig | null;
  dialoguesSeen: DialoguesSeen;
  identity: PlayerIdentity;
  activeQuest: ActiveQuest | null;
  setActiveDialogue: Dispatch<SetStateAction<DialogueScript | null>>;
  setCraftShop: Dispatch<SetStateAction<NpcRole | null>>;
  handleTurnInQuest: () => void;
}) {
  // Diálogo (se algum) a mostrar ao interagir com o NPC mais próximo
  // agora — primeiro encontro, cena de rank up da Hya, fala de
  // acompanhamento, ou null (nenhum pendente, botão mostra a ação
  // normal do papel do NPC). Ver data/dialogues/index.ts pra regra
  // completa. `seenNearbyNpc` fica separado porque a entrega de missão
  // (logo abaixo) precisa saber se é ou não o primeiro encontro.
  const seenNearbyNpc = nearbyNpc
    ? hasSeenDialogue(dialoguesSeen, nearbyNpc.id)
    : false;
  // Só importa pro Arly/Bely (fala de "depois do rank F", ver
  // data/dialogues/index.ts) — chave sintética separada da de
  // seenFirstMeeting, mesmo DialoguesSeen (é só Record<string, boolean>).
  const seenPosRankF = nearbyNpc
    ? hasSeenDialogue(dialoguesSeen, `${nearbyNpc.id}_pos_rank_f`)
    : false;
  const pendingDialogueScript = nearbyNpc
    ? getDialogueScript(nearbyNpc.id, seenNearbyNpc, identity, seenPosRankF)
    : null;

  // Bate-papo puramente ambiental (ver data/dialogues/index.ts →
  // getIdleDialogue) — só existe pros papéis bloqueados por rank
  // (forja/poções/guilda). É recalculado a cada render (sorteia entre
  // algumas falas fixas), mas só é DE FATO usado quando o player clica
  // no botão "Falar" abaixo — não precisa ser estável entre renders.
  const nearbyNpcIdleDialogue = nearbyNpc
    ? getIdleDialogue(nearbyNpc.id)
    : null;

  // A missão ativa só pode ser ENTREGUE falando com quem a emitiu
  // (activeQuest.issuerNpcId) — nunca no mural, nunca pelo próprio
  // QuestDetailPanel. Isso decide se o NPC ao lado do player agora é
  // esse alguém, com a missão já pronta pra entregar.
  const readyQuestForNearbyNpc =
    nearbyNpc &&
    activeQuest &&
    activeQuest.issuerNpcId === nearbyNpc.id &&
    activeQuest.progress >= activeQuest.targetCount
      ? activeQuest
      : null;

  // Só oferece o botão extra de "Falar" quando NENHUM diálogo
  // obrigatório está pendente (rank up, acompanhamento, missão
  // principal 2 etc. já cobrem a interação sozinhos — ver
  // pendingDialogueScript acima) e não tem missão pronta pra entregar
  // com esse NPC (entrega continua tendo prioridade, como sempre teve).
  // Sem essa opção, o player era jogado direto pro painel funcional
  // assim que virava aventureiro verificado, sem chance de só
  // conversar.
  const canChatCasually =
    nearbyNpcIdleDialogue !== null &&
    !pendingDialogueScript &&
    !(readyQuestForNearbyNpc && seenNearbyNpc);

  const handleTalkCasually = () => {
    if (nearbyNpcIdleDialogue) setActiveDialogue(nearbyNpcIdleDialogue);
  };

  const handleInteractionButtonClick = () => {
    if (!nearbyNpc) return;

    // Entrega da missão ativa — prioridade sobre QUALQUER fala de
    // acompanhamento (ex: a Hya perguntando quantas missões faltam) e
    // sobre a ação normal do papel do NPC (ex: a Recepcionista abriria
    // o SellPanel por padrão). A ÚNICA coisa que ainda vem na frente é
    // o primeiro encontro (!seenNearbyNpc) — ele só acontece uma vez na
    // vida do save, então não faz sentido pular ele por causa de uma
    // missão.
    if (readyQuestForNearbyNpc && seenNearbyNpc) {
      handleTurnInQuest();
      setActiveDialogue({
        npcId: nearbyNpc.id,
        npcDisplayName: nearbyNpc.name,
        lines: [
          npcLine(
            `Missão entregue! Recompensa: ${readyQuestForNearbyNpc.reward} moedas.`,
          ),
        ],
      });
      return;
    }

    if (pendingDialogueScript) {
      setActiveDialogue(pendingDialogueScript);
      return;
    }

    // Craft/venda ficam bloqueados até virar aventureiro verificado
    // (rank F) — ver playerIdentity.ts. Mostra uma fala curta de
    // recusa em vez de abrir o painel.
    if (
      ROLES_REQUIRING_RANK.includes(nearbyNpc.role) &&
      !isVerifiedAdventurer(identity)
    ) {
      setActiveDialogue({
        npcId: nearbyNpc.id,
        npcDisplayName: nearbyNpc.name,
        lines: [
          npcLine(
            "Não posso aceitar seu pedido, vire um aventureiro verificado primeiro.",
          ),
        ],
      });
      return;
    }

    setCraftShop(nearbyNpc.role);
  };

  return {
    seenNearbyNpc,
    pendingDialogueScript,
    readyQuestForNearbyNpc,
    canChatCasually,
    handleTalkCasually,
    handleInteractionButtonClick,
  };
}
