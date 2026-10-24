import { useCallback, useEffect, useState } from "react";
import { tryLockLandscape } from "./useLandscapeLock";

const isTouch = () => window.matchMedia("(pointer: coarse)").matches;

// Tela cheia do jogo (Fullscreen API). Suporte: Chrome/Android e desktop
// sim; iPhone/Safari NÃO deixa pôr uma página em tela cheia
// (document.fullscreenEnabled vem falso) — lá `supported` é false e o item
// do menu nem aparece (o jeito no iPhone é "Adicionar à Tela de Início").
//
// Entra sozinha no PRIMEIRO toque do jogador (o navegador só aceita
// tela cheia vinda de um gesto; usamos pointerup porque no toque o
// pointerdown não conta como gesto). Se o jogador sair pelo gesto do
// sistema, não puxamos de volta — o menu tem o botão pra voltar. Ao entrar
// já tenta travar paisagem (no navegador comum o lock só funciona assim).
export function useFullscreen() {
  const supported = typeof document !== "undefined" && document.fullscreenEnabled === true;
  const [isFullscreen, setIsFullscreen] = useState(() => !!document.fullscreenElement);

  const enter = useCallback(() => {
    if (!supported || document.fullscreenElement) return;
    document.documentElement
      .requestFullscreen({ navigationUI: "hide" })
      .then(() => tryLockLandscape())
      .catch(() => {
        // Negado (sem gesto, política do navegador): segue jogando normal.
      });
  }, [supported]);

  const exit = useCallback(() => {
    if (!document.fullscreenElement) return;
    document.exitFullscreen().catch(() => {});
  }, []);

  const toggle = useCallback(() => {
    if (document.fullscreenElement) exit();
    else enter();
  }, [enter, exit]);

  useEffect(() => {
    const sync = () => setIsFullscreen(!!document.fullscreenElement);
    document.addEventListener("fullscreenchange", sync);
    return () => document.removeEventListener("fullscreenchange", sync);
  }, []);

  // Auto-entrada no primeiro toque (só tela de toque; no desktop o jogador
  // decide pelo menu).
  useEffect(() => {
    if (!supported || !isTouch()) return;
    const onFirstTouch = (e: PointerEvent) => {
      if (e.pointerType !== "touch") return;
      window.removeEventListener("pointerup", onFirstTouch);
      enter();
    };
    window.addEventListener("pointerup", onFirstTouch);
    return () => window.removeEventListener("pointerup", onFirstTouch);
  }, [supported, enter]);

  // Saindo da tela do jogo (Home, etc.) sai da tela cheia também.
  useEffect(() => {
    return () => {
      if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    };
  }, []);

  return { supported, isFullscreen, toggle };
}
