import type { TutorialStep } from "../../entities/tutorial/tutorialSteps";
import styles from "./TutorialOverlay.module.scss";

type Props = {
  step: TutorialStep;
  stepNumber: number;
  totalSteps: number;
  completed: boolean;
  onAdvance: () => void;
  onSkip: () => void;
};

// Banner fixo embaixo (não é um backdrop que bloqueia a tela, tipo
// DialoguePanel) — o player precisa continuar vendo e controlando o
// jogo pra de fato mover/atacar/coletar enquanto o tutorial explica.
// "Continuar" só habilita quando `completed` vira true (ver GamePage,
// que decide isso olhando keysRef/inventory/activePanel conforme o
// `check` do passo atual).
function TutorialOverlay({ step, stepNumber, totalSteps, completed, onAdvance, onSkip }: Props) {
  const canAdvance = step.check === null || completed;

  return (
    <div className={styles.wrapper}>
      <div className={`${styles.box} panel-frame`}>
        <div className={styles.header}>
          <span className={styles.progress}>Tutorial {stepNumber}/{totalSteps}</span>
          <button className={styles.skip_button} onClick={onSkip} type="button">
            Pular tutorial
          </button>
        </div>

        <p className={styles.text}>{step.text}</p>

        <button
          className={styles.advance_button}
          onClick={onAdvance}
          type="button"
          disabled={!canAdvance}
        >
          {canAdvance ? "Continuar ▸" : "Aguardando..."}
        </button>
      </div>
    </div>
  );
}

export default TutorialOverlay;
