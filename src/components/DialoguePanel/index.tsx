import { useState } from "react";
import type { DialogueScript, DialogueStep } from "../../entities/dialogue/dialogueTypes";
import type { PlayerIdentity } from "../../entities/player/playerIdentity";
import { getPortraitSrc } from "../../data/dialogues/portraits";
import styles from "./DialoguePanel.module.scss";

type Props = {
  script: DialogueScript | null;
  identity: PlayerIdentity;
  onSaveIdentity: (identity: PlayerIdentity) => void;
  onFinish: () => void;
};

const MAX_NOME_LENGTH = 18;
const MAX_IDADE_LENGTH = 3;

// Toca um DialogueScript passo a passo. Dois tipos de passo (ver
// dialogueTypes.ts):
// - "line": clique/toque em qualquer lugar (backdrop ou botão) avança.
// - "character_creation": só usado no roteiro da Hya — pausa o avanço
//   automático e mostra Nome/Idade digitáveis; só avança depois de
//   "Confirmar" (precisa de nome preenchido).
// Chegar no último passo e avançar chama onFinish (fecha o painel — o
// que abre a seguir é decisão de GamePage, não daqui).
function DialoguePanel({ script, identity, onSaveIdentity, onFinish }: Props) {
  const [lineIndex, setLineIndex] = useState(0);
  const [draftNome, setDraftNome] = useState("");
  const [draftIdade, setDraftIdade] = useState("");

  if (!script) return null;

  const step: DialogueStep = script.lines[lineIndex];
  const isLast = lineIndex >= script.lines.length - 1;

  const advanceStep = () => {
    if (isLast) {
      onFinish();
      setLineIndex(0); // reseta pra próxima vez que esse painel abrir com outro script
      return;
    }
    setLineIndex((i) => i + 1);
  };

  if (step.kind === "character_creation") {
    const canConfirm = draftNome.trim().length > 0;

    const handleConfirm = () => {
      if (!canConfirm) return;
      onSaveIdentity({
        ...identity,
        nome: draftNome.trim(),
        idade: draftIdade.trim() || identity.idade,
      });
      setDraftNome("");
      setDraftIdade("");
      advanceStep();
    };

    const ccPortraitSrc = getPortraitSrc(script.npcId, "npc");

    return (
      <div className={styles.backdrop}>
        <div className={styles.stage}>
          {ccPortraitSrc && (
            <img
              className={`${styles.portrait} ${styles.portrait_npc}`}
              src={ccPortraitSrc}
              alt=""
              aria-hidden="true"
            />
          )}
          <div className={`${styles.box} panel-frame`} onClick={(e) => e.stopPropagation()}>
            <p className={styles.speaker}>{script.npcDisplayName}</p>
            <p className={styles.text}>*a bola pede seu nome e sua idade pra terminar a ficha*</p>

            <div className={styles.form_row}>
              <input
                className={styles.form_input}
                value={draftNome}
                onChange={(e) => setDraftNome(e.target.value.slice(0, MAX_NOME_LENGTH))}
                placeholder="Seu nome"
                autoFocus
              />
              <input
                className={styles.form_input}
                value={draftIdade}
                onChange={(e) => setDraftIdade(e.target.value.replace(/\D/g, "").slice(0, MAX_IDADE_LENGTH))}
                placeholder="Idade"
                inputMode="numeric"
              />
            </div>

            <button
              className={styles.advance_button}
              onClick={handleConfirm}
              type="button"
              disabled={!canConfirm}
            >
              Confirmar ▸
            </button>
          </div>
        </div>
      </div>
    );
  }

  const speakerName = step.speaker === "npc" ? script.npcDisplayName : "Você";
  const portraitSrc = getPortraitSrc(script.npcId, step.speaker);

  return (
    <div className={styles.backdrop} onClick={advanceStep}>
      <div className={styles.stage}>
        {portraitSrc && (
          // key força trocar o elemento (não só o src) a cada fala, pra
          // não herdar nenhum estado visual de transição no futuro.
          <img
            key={`${step.speaker}-${script.npcId}`}
            className={`${styles.portrait} ${step.speaker === "player" ? styles.portrait_player : styles.portrait_npc}`}
            src={portraitSrc}
            alt=""
            aria-hidden="true"
          />
        )}
        <div
          className={`${styles.box} panel-frame ${step.speaker === "player" ? styles.box_player : styles.box_npc}`}
          onClick={(e) => e.stopPropagation()}
        >
          <p className={styles.speaker}>{speakerName}</p>
          <p className={styles.text}>{step.text}</p>
          <button className={styles.advance_button} onClick={advanceStep} type="button">
            {isLast ? "Encerrar ▸" : "Continuar ▸"}
          </button>
        </div>
      </div>
    </div>
  );
}

export default DialoguePanel;
