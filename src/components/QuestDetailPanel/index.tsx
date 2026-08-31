import type { TrackedQuestView } from "../../entities/quests/questTypes";
import styles from "./QuestDetailPanel.module.scss";

type Props = {
  open: boolean;
  onClose: () => void;
  quest: TrackedQuestView | null;
};

const DIFFICULTY_LABEL: Record<string, string> = {
  facil: "Fácil",
  medio: "Médio",
  dificil: "Difícil",
};

// Aberto ao clicar numa etiqueta do QuestTracker (canto esquerdo) —
// mostra tudo que o chip não mostra: descrição, dificuldade (quando
// tiver), recompensa e o progresso atual. NÃO tem botão de entrega — a
// missão só fecha de verdade falando com quem a emitiu (issuerNpcName),
// ver GamePage → handleInteractionButtonClick. Aqui só mostra a dica de
// quem procurar.
function QuestDetailPanel({ open, onClose, quest }: Props) {
  if (!open || !quest) return null;

  // const ready = quest.progress >= quest.target;

  return (
    <div className={styles.backdrop} onClick={onClose}>
      <div className={styles.panel} onClick={(e) => e.stopPropagation()}>
        <button className={styles.close_button} onClick={onClose} type="button" aria-label="Fechar">
          <img src="/assets/icons/fechar.png" alt="" className={styles.close_icon} />
        </button>

        <h2 className={styles.title}>{quest.title}</h2>
        {quest.difficulty && (
          <p className={`${styles.difficulty} ${styles[`difficulty_${quest.difficulty}`]}`}>
            {DIFFICULTY_LABEL[quest.difficulty]}
          </p>
        )}

        <p className={styles.description}>{quest.description}</p>

        <div className={styles.stat_row}>
          <span className={styles.label}>Progresso</span>
          <strong>{Math.min(quest.progress, quest.target)} / {quest.target}</strong>
        </div>

        <div className={styles.stat_row}>
          <span className={styles.label}>Recompensa</span>
          <strong>{quest.rewardLabel}</strong>
        </div>

        <p className={styles.turn_in_hint}>{quest.turnInHint}</p>
      </div>
    </div>
  );
}

export default QuestDetailPanel;
