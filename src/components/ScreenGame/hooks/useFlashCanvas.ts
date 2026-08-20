import { useEffect, useRef } from "react";

// Canvas offscreen reutilizado pelo player e pelos inimigos para o efeito
// de flash vermelho (evita criar um canvas novo a cada frame).
export function useFlashCanvas(size = 64) {
  const flashCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const flashCtxRef = useRef<CanvasRenderingContext2D | null>(null);

  useEffect(() => {
    const canvas = document.createElement("canvas");
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext("2d");
    // Suavizado LIGADO, igual o canvas principal (ScreenGame/index.tsx)
    // — senão o sprite ficaria nítido só no frame de flash de dano,
    // inconsistente com o resto do desenho.
    if (ctx) ctx.imageSmoothingEnabled = true;
    flashCanvasRef.current = canvas;
    flashCtxRef.current = ctx;
  }, [size]);

  return { flashCanvasRef, flashCtxRef };
}