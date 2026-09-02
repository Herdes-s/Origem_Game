import { useState } from "react";
import type { TrackedQuestView } from "../../entities/quests/questTypes";
import styles from "./QuestTracker.module.scss";

type Props = {
  quests: TrackedQuestView[];
  onOpenDetail: (questId: string) => void;
};

// Fica embaixo do PlayerHud, canto esquerdo — mostra TODAS as missões
// que o player está rastreando agora: a missão do mural (se tiver uma
// ativa) e a "missão principal" da Recepcionista (virar aventureiro
// verificado), enquanto ele ainda não tiver rank — ver GamePage. Botão
// "Esconder/Mostrar" some só as etiquetas, não o botão em si — assim o
// jogador sempre acha ele de novo pra reabrir. Clicar numa etiqueta abre
// o QuestDetailPanel daquela missão específica.
function QuestTracker({ quests, onOpenDetail }: Props) {
  const [visible, setVisible] = useState(true);

  if (quests.length === 0) return null;

  return (
    <div className={styles.wrapper}>
      <button
        className={styles.toggle_button}
        onClick={() => setVisible((v) => !v)}
        type="button"
      >
        {visible ? "▾ Esconder missões" : "▸ Mostrar missões"}
      </button>

      {visible &&
        quests.map((quest) => {
          const ready = quest.progress >= quest.target;
          return (
            <button
              key={quest.id}
              className={
                ready
                  ? `${styles.quest_chip} panel-frame-lite ${styles.quest_chip_ready}`
                  : `${styles.quest_chip} panel-frame-lite`
              }
              onClick={() => onOpenDetail(quest.id)}
              type="button"
            >
              <img src="/assets/icons/pergaminho.png" alt="" className={styles.quest_icon} />
              {quest.title}
            </button>
          );
        })}
    </div>
  );
}

export default QuestTracker;
