import { useEffect, useRef } from "react";

// Canvas offscreen reaproveitado pra montar a camada de escuridão + luz
// (ver render/renderLighting.ts) — mesmo princípio de useFlashCanvas
// (reusar um canvas em vez de criar um por frame), só que esse aqui
// precisa acompanhar o tamanho da TELA (SCREEN_W x SCREEN_H), que muda
// com resize de janela — por isso não tem um size fixo no hook, quem
// redimensiona de verdade é o próprio renderLighting a cada frame.
export function useLightCanvas() {
  const lightCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const lightCtxRef = useRef<CanvasRenderingContext2D | null>(null);

  useEffect(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 1;
    canvas.height = 1;
    const ctx = canvas.getContext("2d");
    lightCanvasRef.current = canvas;
    lightCtxRef.current = ctx;
  }, []);

  return { lightCanvasRef, lightCtxRef };
}
