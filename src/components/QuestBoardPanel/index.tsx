import type { QuestBoard } from "../../entities/quests/questBoard";
import type { ActiveQuest } from "../../entities/quests/questTypes";
import styles from "./QuestBoardPanel.module.scss";

type Props = {
  open: boolean;
  onClose: () => void;
  questBoard: QuestBoard;
  activeQuest: ActiveQuest | null;
  onAcceptQuest: (questId: string) => void;
};

// Mural de missões — objeto FIXO na parede da guilda, separado do Mestre
// da Guilda (que só vende, ver SellPanel). Só pode ter 1 missão ATIVA
// por vez: enquanto tiver uma, mostra ela e o progresso (some o mural até
// entregar); sem nenhuma ativa, mostra o quadro do dia (até 10 sorteadas
// — ver entities/quests/questBoard.ts) pra escolher uma. A entrega NÃO
// acontece aqui — é sempre com quem emitiu a missão (issuerNpcName), ver
// GamePage → handleInteractionButtonClick.
function QuestBoardPanel({
  open,
  onClose,
  questBoard,
  activeQuest,
  onAcceptQuest,
}: Props) {
  if (!open) return null;

  return (
    <div className={styles.backdrop} onClick={onClose}>
      <div
        className={`${styles.panel} panel-frame`}
        onClick={(e) => e.stopPropagation()}
      >
        <button
          className={styles.close_button}
          onClick={onClose}
          type="button"
          aria-label="Fechar"
        >
          <img
            src="/assets/icons/fechar.png"
            alt=""
            className={styles.close_icon}
          />
        </button>
        <div className="panel-scroll">
          <h2 className={styles.title}>
            <img
              src="/assets/icons/pergaminho.png"
              alt=""
              className={styles.title_icon}
            />
            Mural de Missões
          </h2>

          {activeQuest ? (
            <ul className={styles.quest_list}>
              <li className={styles.quest}>
                <strong>{activeQuest.title}</strong>
                <p className={styles.quest_desc}>
                  Progresso:{" "}
                  {Math.min(activeQuest.progress, activeQuest.targetCount)} /{" "}
                  {activeQuest.targetCount}
                  {" — "}
                  {activeQuest.reward} moedas
                </p>
                <p className={styles.quest_hint}>
                  {activeQuest.progress >= activeQuest.targetCount
                    ? `Pronta! Fale com ${activeQuest.issuerNpcName} pra entregar.`
                    : `Entregue com ${activeQuest.issuerNpcName} quando completar.`}
                </p>
              </li>
            </ul>
          ) : questBoard.slots.length > 0 ? (
            <ul className={styles.quest_list}>
              {questBoard.slots.map((quest) => (
                <li key={quest.id} className={styles.quest}>
                  <strong>{quest.title}</strong>
                  <p className={styles.quest_desc}>
                    {quest.description} — {quest.reward} moedas
                  </p>
                  <button
                    type="button"
                    className={styles.action_button}
                    onClick={() => onAcceptQuest(quest.id)}
                  >
                    Aceitar missão
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <p className={styles.empty}>Nenhuma missão disponível hoje.</p>
          )}
        </div>
      </div>
    </div>
  );
}

export default QuestBoardPanel;
