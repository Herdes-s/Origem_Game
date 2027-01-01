import { useState } from "react";
import ListDetailWindow, { type ListDetailItem } from "../ListDetailWindow";
import type { QuestBoard } from "../../entities/quests/questBoard";
import type { ActiveQuest, QuestDifficulty } from "../../entities/quests/questTypes";
import styles from "./QuestBoardPanel.module.scss";

type Props = {
  open: boolean;
  onClose: () => void;
  questBoard: QuestBoard;
  activeQuest: ActiveQuest | null;
  onAcceptQuest: (questId: string) => void;
};

const DIFFICULTY_LABEL: Record<QuestDifficulty, string> = {
  facil: "Fácil",
  medio: "Médio",
  dificil: "Difícil",
};
const DIFFICULTY_COLOR: Record<QuestDifficulty, string> = {
  facil: "#4ade80",
  medio: "#facc15",
  dificil: "#f87171",
};
const RACE_LABEL: Record<string, string> = {
  slime: "Slimes",
  goblin: "Goblins",
  esqueleto: "Esqueletos",
  fauna: "Animais",
};

// Mural de missões (v0.7) — na janela padrão lista + detalhes. Só pode ter 1
// missão ATIVA por vez: com uma ativa, a lista mostra só ela (progresso e onde
// entregar); sem nenhuma, mostra o quadro do dia (até 10 sorteadas — ver
// entities/quests/questBoard.ts) e o detalhe tem o botão "Aceitar missão". A
// entrega NÃO acontece aqui — é sempre com quem emitiu (issuerNpcName), ver
// GamePage → handleInteractionButtonClick.
function QuestBoardPanel({ open, onClose, questBoard, activeQuest, onAcceptQuest }: Props) {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  if (!open) return null;

  const quests = activeQuest ? [] : questBoard.slots;
  const items: ListDetailItem[] = activeQuest
    ? [
        {
          id: activeQuest.questId,
          label: activeQuest.title,
          sublabel: "Em andamento",
          color: DIFFICULTY_COLOR[activeQuest.difficulty],
        },
      ]
    : quests.map((q) => ({
        id: q.id,
        label: q.title,
        sublabel: `${DIFFICULTY_LABEL[q.difficulty]} · ${q.reward} moedas`,
        color: DIFFICULTY_COLOR[q.difficulty],
      }));

  const selectedQuest = quests.find((q) => q.id === selectedId) ?? quests[0];

  return (
    <ListDetailWindow
      open={open}
      onClose={onClose}
      title="Mural de Missões"
      subtitle={activeQuest ? "Você já tem uma missão ativa" : `${quests.length} missão(ões) hoje — escolha uma`}
      items={items}
      selectedId={activeQuest ? activeQuest.questId : (selectedQuest?.id ?? null)}
      onSelect={setSelectedId}
      emptyText="Nenhuma missão disponível hoje."
    >
      {activeQuest ? (
        <div className={styles.detail}>
          <h3 className={styles.quest_title}>{activeQuest.title}</h3>
          <p className={styles.tag} style={{ color: DIFFICULTY_COLOR[activeQuest.difficulty] }}>
            {DIFFICULTY_LABEL[activeQuest.difficulty]}
          </p>
          <p>{activeQuest.description}</p>
          <p>
            Alvo: {activeQuest.targetCount} {RACE_LABEL[activeQuest.targetRace] ?? activeQuest.targetRace}
          </p>
          <div className={styles.progress} role="progressbar">
            <span
              className={styles.progress_fill}
              style={{ width: `${Math.min(100, (activeQuest.progress / activeQuest.targetCount) * 100)}%` }}
            />
          </div>
          <p>
            Progresso: {Math.min(activeQuest.progress, activeQuest.targetCount)} / {activeQuest.targetCount}
          </p>
          <p>Recompensa: {activeQuest.reward} moedas</p>
          <p className={styles.hint}>
            {activeQuest.progress >= activeQuest.targetCount
              ? `Pronta! Fale com ${activeQuest.issuerNpcName} pra entregar.`
              : `Entregue com ${activeQuest.issuerNpcName} quando completar.`}
          </p>
        </div>
      ) : selectedQuest ? (
        <div className={styles.detail}>
          <h3 className={styles.quest_title}>{selectedQuest.title}</h3>
          <p className={styles.tag} style={{ color: DIFFICULTY_COLOR[selectedQuest.difficulty] }}>
            {DIFFICULTY_LABEL[selectedQuest.difficulty]}
          </p>
          <p>{selectedQuest.description}</p>
          <p>
            Alvo: {selectedQuest.targetCount} {RACE_LABEL[selectedQuest.targetRace] ?? selectedQuest.targetRace}
          </p>
          <p>Recompensa: {selectedQuest.reward} moedas</p>
          <p className={styles.hint}>Entregue com {selectedQuest.issuerNpcName}.</p>
          <button type="button" className={styles.action_button} onClick={() => onAcceptQuest(selectedQuest.id)}>
            Aceitar missão
          </button>
        </div>
      ) : null}
    </ListDetailWindow>
  );
}

export default QuestBoardPanel;
