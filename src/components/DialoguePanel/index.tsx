import { useState } from "react";
import type { DialogueScript } from "../../entities/dialogue/dialogueTypes";
import styles from "./DialoguePanel.module.scss";

type Props = {
  script: DialogueScript | null;
  onFinish: () => void;
};

// Toca um DialogueScript linha a linha — clique (ou tecla, via
// tabIndex/onKeyDown) avança pra próxima fala. Chegar na última linha
// e clicar de novo chama onFinish (fecha o painel e, do lado de fora
// em GamePage, é isso que decide o que abrir a seguir — ver comentário
// lá). Sem ramificação: quem fala já vem fixo no roteiro (ver
// dialogueTypes.ts), então esse componente só sabe "avançar".
function DialoguePanel({ script, onFinish }: Props) {
  const [lineIndex, setLineIndex] = useState(0);

  if (!script) return null;

  const line = script.lines[lineIndex];
  const isLast = lineIndex >= script.lines.length - 1;

  const handleAdvance = () => {
    if (isLast) {
      onFinish();
      setLineIndex(0); // reseta pra próxima vez que esse painel abrir com outro script
      return;
    }
    setLineIndex((i) => i + 1);
  };

  const speakerName = line.speaker === "npc" ? script.npcDisplayName : "Você";

  return (
    <div className={styles.backdrop} onClick={handleAdvance}>
      <div
        className={`${styles.box} ${line.speaker === "player" ? styles.box_player : styles.box_npc}`}
        onClick={(e) => e.stopPropagation()}
      >
        <p className={styles.speaker}>{speakerName}</p>
        <p className={styles.text}>{line.text}</p>
        <button className={styles.advance_button} onClick={handleAdvance} type="button">
          {isLast ? "Encerrar ▸" : "Continuar ▸"}
        </button>
      </div>
    </div>
  );
}

export default DialoguePanel;
