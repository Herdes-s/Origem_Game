// Bestiário (v0.7): animais vistos, abatidos e estudados (ver
// entities/fauna/bestiary.ts). O loop só avisa por onFaunaEvents; o estado fica
// em ref (pra autosave) e em state (pra janela).
import { useCallback, useEffect, useRef, useState } from "react";
import { createEmptyBestiary, registerKill, registerSighting, type BestiaryState } from "../../../entities/fauna/bestiary";
import type { SaveData } from "../../../entities/save/saveGame";

export function useBestiary({ savedGame }: { savedGame: SaveData | null }) {
  const [bestiary, setBestiary] = useState<BestiaryState>(savedGame?.bestiary ?? createEmptyBestiary());
  const bestiaryRef = useRef(bestiary);

  useEffect(() => {
    bestiaryRef.current = bestiary;
  }, [bestiary]);

  const handleFaunaEvents = useCallback((seen: string[], killed: string[]) => {
    setBestiary((prev) => {
      let next = prev;
      for (const id of seen) next = registerSighting(next, id);
      for (const id of killed) next = registerKill(next, id);
      return next;
    });
  }, []);

  return { bestiary, bestiaryRef, handleFaunaEvents };
}
