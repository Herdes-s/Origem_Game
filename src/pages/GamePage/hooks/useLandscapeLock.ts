import { useEffect } from "react";

// A Screen Orientation API não está em todas as versões do lib.dom do
// TypeScript (lock/unlock em especial) e nem em todo navegador — tipo
// local só com o que usamos.
type LockableOrientation = {
  lock?: (orientation: "landscape") => Promise<void>;
  unlock?: () => void;
};

// Tenta travar o aparelho em PAISAGEM enquanto a tela do jogo está aberta
// (só em tela de toque; no desktop não faz nada). É "melhor esforço": o
// Chrome do Android só aceita o lock com o jogo instalado como app (PWA) ou
// em tela cheia, e o iOS/Safari não suporta de jeito nenhum — por isso o
// RotateDeviceOverlay existe como rede de segurança (pede pra girar).
// Destrava ao sair do jogo, pra Home/Apoie/Doar voltarem a girar livre.
export function useLandscapeLock() {
  useEffect(() => {
    if (!window.matchMedia("(pointer: coarse)").matches) return;

    const orientation = screen.orientation as unknown as LockableOrientation | undefined;
    orientation?.lock?.("landscape")?.catch(() => {
      // Sem permissão / não suportado: o overlay cobre esse caso.
    });

    return () => {
      try {
        orientation?.unlock?.();
      } catch {
        // idem — destravar nunca pode quebrar a saída da tela.
      }
    };
  }, []);
}
