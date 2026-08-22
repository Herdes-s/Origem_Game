import type { ActiveQuest, QuestDifficulty } from "../../entities/quests/questTypes";
import styles from "./QuestDetailPanel.module.scss";

type Props = {
  open: boolean;
  onClose: () => void;
  quest: ActiveQuest | null;
  onTurnInQuest: () => void;
};

const DIFFICULTY_LABEL: Record<QuestDifficulty, string> = {
  facil: "🟢 Fácil",
  medio: "🟡 Médio",
  dificil: "🔴 Difícil",
};

// Aberto ao clicar na etiqueta do QuestTracker (canto esquerdo) — mostra
// tudo que o chip não mostra: descrição, dificuldade, recompensa e o
// progresso atual. Mesmo botão de entrega que já existe no mural
// (QuestBoardPanel), pra não precisar voltar lá só pra isso.
function QuestDetailPanel({ open, onClose, quest, onTurnInQuest }: Props) {
  if (!open || !quest) return null;

  const ready = quest.progress >= quest.targetCount;

  return (
    <div className={styles.backdrop} onClick={onClose}>
      <div className={styles.panel} onClick={(e) => e.stopPropagation()}>
        <button className={styles.close_button} onClick={onClose} type="button" aria-label="Fechar">
          ✕
        </button>

        <h2 className={styles.title}>{quest.title}</h2>
        <p className={styles.difficulty}>{DIFFICULTY_LABEL[quest.difficulty]}</p>

        <p className={styles.description}>{quest.description}</p>

        <div className={styles.stat_row}>
          <span className={styles.label}>Progresso</span>
          <strong>{Math.min(quest.progress, quest.targetCount)} / {quest.targetCount}</strong>
        </div>

        <div className={styles.stat_row}>
          <span className={styles.label}>Recompensa</span>
          <strong>💰 {quest.reward} moedas</strong>
        </div>

        <button
          className={styles.action_button}
          disabled={!ready}
          onClick={onTurnInQuest}
          type="button"
        >
          {ready ? "✅ Entregar missão" : "Em andamento..."}
        </button>
      </div>
    </div>
  );
}

export default QuestDetailPanel;
