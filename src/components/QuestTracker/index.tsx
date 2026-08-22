import { useState } from "react";
import type { ActiveQuest } from "../../entities/quests/questTypes";
import styles from "./QuestTracker.module.scss";

type Props = {
  quest: ActiveQuest | null;
  onOpenDetail: () => void;
};

// Fica embaixo do PlayerHud, canto esquerdo — só existe enquanto tem 1
// missão ativa (o jogo só permite 1 por vez, ver handleAcceptQuest no
// GamePage). Botão "Esconder/Mostrar" some só a etiqueta com o nome,
// não o botão em si — assim o jogador sempre acha ele de novo pra
// reabrir. Clicar na etiqueta abre o QuestDetailPanel (título,
// dificuldade, recompensa, descrição).
function QuestTracker({ quest, onOpenDetail }: Props) {
  const [visible, setVisible] = useState(true);

  if (!quest) return null;

  return (
    <div className={styles.wrapper}>
      <button
        className={styles.toggle_button}
        onClick={() => setVisible((v) => !v)}
        type="button"
      >
        {visible ? "▾ Esconder missão" : "▸ Mostrar missão"}
      </button>

      {visible && (
        <button className={styles.quest_chip} onClick={onOpenDetail} type="button">
          📜 {quest.title}
        </button>
      )}
    </div>
  );
}

export default QuestTracker;
