// Mini tutorial de jogo novo: passo atual, detecção da ação pedida (mover,
// atacar, coletar por polling de refs) e avançar/pular.
import { useEffect, useRef, useState, type RefObject } from "react";
import type { GameKeys } from "../../../types/game";
import type { Inventory } from "../../../entities/items/itemTypes";
import { TUTORIAL_STEPS } from "../../../entities/tutorial/tutorialSteps";
import type { SaveData } from "../../../entities/save/saveGame";

export function useTutorial({
  savedGame,
  keysRef,
  inventoryRef,
}: {
  savedGame: SaveData | null;
  keysRef: RefObject<GameKeys>;
  inventoryRef: RefObject<Inventory>;
}) {
  // Mini tutorial — só toca em jogo NOVO. `savedGame` existindo já basta
  // pra pular (mesmo save de antes do tutorial existir, sem o campo
  // `tutorialDone`, também pula — não faz sentido forçar quem já jogava).
  const [tutorialDone, setTutorialDone] = useState<boolean>(() =>
    savedGame ? (savedGame.tutorialDone ?? true) : false,
  );
  const [tutorialStepIndex, setTutorialStepIndex] = useState(0);
  // Fica true assim que a ação pedida pelo passo atual (mover/atacar) é
  // detectada via polling de keysRef (ver useEffect logo abaixo). Reseta
  // a cada avanço de passo.
  const [tutorialActionDetected, setTutorialActionDetected] = useState(false);
  // Quantos itens o inventário tinha quando o passo "collect" começou —
  // comparado contra inventoryRef.current a cada poll pra saber se o
  // player coletou algo novo.
  const tutorialCollectBaselineRef = useRef<number | null>(null);

  const tutorialCurrentStep = tutorialDone
    ? null
    : (TUTORIAL_STEPS[tutorialStepIndex] ?? null);

  useEffect(() => {
    if (tutorialDone || tutorialActionDetected) return;
    const check = tutorialCurrentStep?.check;
    if (check !== "move" && check !== "attack" && check !== "collect") return;

    if (check === "collect" && tutorialCollectBaselineRef.current === null) {
      tutorialCollectBaselineRef.current = inventoryRef.current.filter(
        (s) => s !== null,
      ).length;
    }

    const interval = setInterval(() => {
      if (check === "move") {
        const keys = keysRef.current;
        const moved =
          keys.ArrowUp ||
          keys.ArrowDown ||
          keys.ArrowLeft ||
          keys.ArrowRight ||
          keys.w ||
          keys.a ||
          keys.s ||
          keys.d;
        if (moved) setTutorialActionDetected(true);
      } else if (check === "attack") {
        if (keysRef.current[" "]) setTutorialActionDetected(true);
      } else if (check === "collect") {
        const count = inventoryRef.current.filter((s) => s !== null).length;
        if (
          tutorialCollectBaselineRef.current !== null &&
          count > tutorialCollectBaselineRef.current
        ) {
          setTutorialActionDetected(true);
        }
      }
    }, 200);

    return () => clearInterval(interval);
  }, [
    tutorialDone,
    tutorialActionDetected,
    tutorialCurrentStep,
    keysRef,
    inventoryRef,
  ]);

  const handleTutorialAdvance = () => {
    const isLast = tutorialStepIndex >= TUTORIAL_STEPS.length - 1;
    if (isLast) {
      setTutorialDone(true);
      return;
    }
    setTutorialStepIndex((i) => i + 1);
    setTutorialActionDetected(false);
    tutorialCollectBaselineRef.current = null;
  };

  const handleTutorialSkip = () => {
    setTutorialDone(true);
  };

  return {
    tutorialDone,
    tutorialStepIndex,
    tutorialActionDetected,
    setTutorialActionDetected,
    tutorialCurrentStep,
    handleTutorialAdvance,
    handleTutorialSkip,
  };
}
