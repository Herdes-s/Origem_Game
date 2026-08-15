import { useRef } from "react";
import { NPC_IDLE_SPRITE } from "../../../entities/npc/npcSprite";

// NPC não anda, não muda de estado, não tem direção — todos os NPCs do
// jogo ficam eternamente no ciclo de idle, então UM contador de frame
// compartilhado serve pra todos (diferente de usePlayerAnimation, que
// precisa de estado por entidade). Chame update(dt) uma vez por frame no
// game loop, igual updatePlayerAnimation.
export function useNpcAnimation() {
  const frameIndexRef = useRef(0);
  const frameTimerRef = useRef(0);

  function update(dt: number) {
    frameTimerRef.current += dt;
    if (frameTimerRef.current >= NPC_IDLE_SPRITE.frameSpeed) {
      frameTimerRef.current = 0;
      frameIndexRef.current = (frameIndexRef.current + 1) % NPC_IDLE_SPRITE.frameCount;
    }
  }

  return { frameIndexRef, update };
}