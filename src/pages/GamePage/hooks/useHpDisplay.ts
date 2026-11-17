// Espelho em React state do hp/mana que vivem em hudRef (polling leve, sem
// re-renderizar a árvore a cada frame) pro PlayerHud em DOM.
import { useEffect, useState, type RefObject } from "react";
import type { HudState } from "../../../types/game";
import type { SaveData } from "../../../entities/save/saveGame";

export function useHpDisplay({
  savedGame,
  hudRef,
  startingHpMax,
  startingManaMax,
}: {
  savedGame: SaveData | null;
  hudRef: RefObject<HudState>;
  startingHpMax: number;
  startingManaMax: number;
}) {
  // hp/hpMax vivem só em hudRef (atualizados a 60fps dentro do game
  // loop, sem passar por React state — ver useGameLoop) porque o canvas
  // lia direto do ref. O PlayerHud (DOM, canto sup. esquerdo) precisa de
  // state pra re-renderizar, mas não em 60fps — um polling leve (mesmo
  // espírito do useGameClock) já deixa a barra visualmente responsiva
  // sem re-renderizar a árvore inteira a cada frame do jogo.
  const [hpDisplay, setHpDisplay] = useState({
    hp: savedGame?.hp ?? startingHpMax,
    hpMax: startingHpMax,
    mana: savedGame?.mana ?? startingManaMax,
    manaMax: startingManaMax,
  });

  useEffect(() => {
    const interval = setInterval(() => {
      setHpDisplay((prev) => {
        const { hp, hpMax, mana, manaMax } = hudRef.current;
        // mana arredondada: regenera em fração a cada frame, a barra não precisa re-renderizar por isso
        const manaShown = Math.floor(mana);
        if (
          prev.hp === hp &&
          prev.hpMax === hpMax &&
          prev.mana === manaShown &&
          prev.manaMax === manaMax
        )
          return prev;
        return { hp, hpMax, mana: manaShown, manaMax };
      });
    }, 150);
    return () => clearInterval(interval);
  }, [hudRef]);

  return {
    hpDisplay,
  };
}
