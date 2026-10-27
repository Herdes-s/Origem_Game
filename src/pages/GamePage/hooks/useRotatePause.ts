import { useEffect, useRef } from "react";
import type { GameKeys } from "../../../types/game";

// MESMA condição do RotateDeviceOverlay (tela de toque em retrato) — o
// aviso "gire o aparelho" é CSS puro, então o JS repete a regra aqui pra
// saber quando ele está na tela. Se mudar uma, muda a outra.
const ROTATE_PROMPT_QUERY = "(pointer: coarse) and (orientation: portrait)";

// Pausa o jogo enquanto o aviso "gire o aparelho" está na tela (v0.6).
// Devolve uma ref booleana que o game loop lê todo frame (true = pausado,
// não avança nada: movimento, inimigos, efeitos, mana, preparação de
// habilidade, tempo do mundo...). O loop continua rodando o relógio, então
// ao voltar não existe "salto" de tempo.
//
// Ao PAUSAR solta as teclas seguradas (senão o personagem sairia andando
// sozinho ao voltar) e ao RETOMAR chama `onResume(pausedMs)` — usado pra
// empurrar pra frente os cooldowns de habilidade, que contam por relógio
// real (performance.now) e não pelo loop, e por isso "venceriam" durante
// a pausa.
export function useRotatePause(keysRef: React.RefObject<GameKeys>, onResume: (pausedMs: number) => void) {
  const pausedRef = useRef(false);
  const pausedAtRef = useRef(0);
  const onResumeRef = useRef(onResume);

  useEffect(() => {
    onResumeRef.current = onResume;
  });

  useEffect(() => {
    const query = window.matchMedia(ROTATE_PROMPT_QUERY);

    const apply = (shouldPause: boolean) => {
      if (shouldPause === pausedRef.current) return;
      pausedRef.current = shouldPause;
      if (shouldPause) {
        pausedAtRef.current = performance.now();
        for (const key of Object.keys(keysRef.current)) keysRef.current[key] = false;
      } else {
        onResumeRef.current(performance.now() - pausedAtRef.current);
      }
    };

    apply(query.matches); // já abriu o jogo em retrato
    const onChange = (e: MediaQueryListEvent) => apply(e.matches);
    query.addEventListener("change", onChange);
    return () => query.removeEventListener("change", onChange);
  }, [keysRef]);

  return pausedRef;
}
