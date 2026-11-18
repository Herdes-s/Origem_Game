import type { Direction } from "../../types/game";

// Vetor unitário de cada direção (o player só olha pra 4 lados). Usado por
// quem precisa de "pra onde ele está olhando" em conta de geometria:
// habilidade disparada sem mira (activateSkill.ts) e as formas de área
// (arco/linha) do corpo a corpo (castSkill.ts).
export const DIRECTION_VECTORS: Record<Direction, { x: number; y: number }> = {
  up: { x: 0, y: -1 },
  down: { x: 0, y: 1 },
  left: { x: -1, y: 0 },
  right: { x: 1, y: 0 },
};
