// Hospedaria e sono (v0.7): ver entities/inn/inn.ts pras regras. Aqui só
// liga o resultado ao jogo — moedas, vida/mana, efeitos e relógio.
import { useCallback, useEffect, useRef, useState, type Dispatch, type RefObject, type SetStateAction } from "react";
import { buyInnPackage, createEmptyInn, sleep, type InnPackageId, type InnState } from "../../../entities/inn/inn";
import { getEffectDefinition } from "../../../entities/effects/effectRegistry";
import type { ActiveEffect } from "../../../entities/effects/effectTypes";
import type { HudState } from "../../../types/game";
import type { SaveData } from "../../../entities/save/saveGame";

type Args = {
  savedGame: SaveData | null;
  totalPlayedMsRef: RefObject<number>;
  advanceClock: (ms: number) => void;
  hudRef: RefObject<HudState>;
  setMoedas: Dispatch<SetStateAction<number>>;
  effectsRef: RefObject<ActiveEffect[]>;
  setEffects: Dispatch<SetStateAction<ActiveEffect[]>>;
  onClosePanel: () => void;
  // Chamado depois de dormir, com o relógio de antes e de depois (a fazenda
  // conta o tempo seco pela metade nesse intervalo).
  onSlept?: (beforeMs: number, afterMs: number) => void;
};

export function useInn({ savedGame, totalPlayedMsRef, advanceClock, hudRef, setMoedas, effectsRef, setEffects, onClosePanel, onSlept }: Args) {
  const [inn, setInn] = useState<InnState>(savedGame?.inn ?? createEmptyInn());
  const innRef = useRef(inn);

  useEffect(() => {
    innRef.current = inn;
  }, [inn]);

  const handleBuyPackage = useCallback(
    (packageId: InnPackageId) => {
      const result = buyInnPackage(innRef.current, packageId, totalPlayedMsRef.current, hudRef.current.moedas);
      if (!result) return;
      innRef.current = result.state;
      setInn(result.state);
      setMoedas((prev) => prev - result.cost);
    },
    [totalPlayedMsRef, hudRef, setMoedas],
  );

  const handleSleep = useCallback(
    (hours: number) => {
      const result = sleep(innRef.current, totalPlayedMsRef.current, hours);
      if (!result) return;

      // vida e mana: devolve a fração do máximo
      const hud = hudRef.current;
      hud.hp = Math.min(hud.hpMax, hud.hp + hud.hpMax * result.restoreFraction);
      hud.mana = Math.min(hud.manaMax, hud.mana + hud.manaMax * result.restoreFraction);

      if (result.clearsNegativeEffects) {
        const kept = effectsRef.current.filter((e) => getEffectDefinition(e.effectId)?.polarity !== "negative");
        effectsRef.current = kept;
        setEffects(kept);
      }

      // o relógio do mundo anda junto: respawn, crescimento, dia e noite
      const before = totalPlayedMsRef.current;
      advanceClock(result.advanceMs);
      onSlept?.(before, before + result.advanceMs);
      innRef.current = result.state;
      setInn(result.state);
      onClosePanel();
    },
    [totalPlayedMsRef, hudRef, effectsRef, setEffects, advanceClock, onClosePanel, onSlept],
  );

  return { inn, innRef, handleBuyPackage, handleSleep };
}
