import { useRef } from "react";
import type { AttackState, GameKeys, GameState } from "../../../types/game";
import {
  PLAYER_ATTACK_FRAME_SPEED,
  PLAYER_ATTACK_SPRITE,
  PLAYER_HARVEST_FRAME_SPEED,
  PLAYER_IDLE_SPRITE,
  PLAYER_WALK_SPRITE,
} from "../../../entities/player/playerSprite";

// Estado de animação do player (walk + idle + punch) e leitura de direção
// pelas teclas pressionadas. Tudo em refs — não deve causar re-render a
// 60fps.
export function usePlayerAnimation() {
  const frameIndexRef = useRef(0);
  const frameTimerRef = useRef(0);

  // Frame de IDLE — contador PRÓPRIO, separado do de walk acima. Antes,
  // "parado" era só o frame 0 da sheet de walk congelado (não animava de
  // verdade); agora ele cicla os próprios frames enquanto não anda.
  const idleFrameIndexRef = useRef(0);
  const idleFrameTimerRef = useRef(0);

  const attackFrameIndexRef = useRef(0);
  const attackFrameTimerRef = useRef(0);
  const isAttackingRef = useRef(false);

  // Frame do balanço de colheita — ciclo PRÓPRIO, em loop contínuo
  // enquanto `harvesting` for true (não reseta a cada golpe como o
  // ataque; a barra de progresso em si é quem controla quando termina).
  const harvestFrameIndexRef = useRef(0);
  const harvestFrameTimerRef = useRef(0);

  // Chamado uma vez por frame do game loop. Atualiza directionRef.current
  // conforme as teclas e avança os frames de walk/punch/colheita.
  // `harvesting` vem de harvestChannelRef.current !== null (ver
  // ScreenGame/index.tsx) — true do início ao fim do canal de coleta.
  function update(
    keys: GameKeys,
    attack: AttackState,
    gameState: GameState,
    directionRef: React.RefObject<string>,
    dt: number,
    harvesting: boolean,
  ) {
    let moving = false;

    if (keys["ArrowDown"] || keys["s"]) {
      directionRef.current = "down";
      moving = true;
    }
    if (keys["ArrowUp"] || keys["w"]) {
      directionRef.current = "up";
      moving = true;
    }
    if (keys["ArrowLeft"] || keys["a"]) {
      directionRef.current = "left";
      moving = true;
    }
    if (keys["ArrowRight"] || keys["d"]) {
      directionRef.current = "right";
      moving = true;
    }

    // Animação de ataque (punch) — ligada pelo ataque normal (attack.active)
    // OU por uma habilidade que acabou de sair (attack.skillAnimFrames, só
    // visual: não liga a hitbox do ataque normal). O contador da animação
    // da habilidade é consumido aqui, 1x por frame.
    const skillAnimating = (attack.skillAnimFrames ?? 0) > 0;
    if (skillAnimating && gameState === "playing") {
      attack.skillAnimFrames = (attack.skillAnimFrames ?? 0) - dt;
    }
    if ((attack.active || skillAnimating) && gameState === "playing") {
      isAttackingRef.current = true;
      attackFrameTimerRef.current += dt;
      if (attackFrameTimerRef.current >= PLAYER_ATTACK_FRAME_SPEED) {
        attackFrameTimerRef.current = 0;
        attackFrameIndexRef.current =
          (attackFrameIndexRef.current + 1) % PLAYER_ATTACK_SPRITE.frameCount;
      }
    } else if (isAttackingRef.current) {
      attackFrameIndexRef.current = 0;
      attackFrameTimerRef.current = 0;
      isAttackingRef.current = false;
    }

    // Animação de colheita (cortar/minerar) — mesmo princípio do ataque,
    // mas em loop livre (sem frameCount fixo aqui: renderPlayer sabe o
    // frameCount certo da sheet da FERRAMENTA em uso e faz o módulo lá).
    if (harvesting && gameState === "playing") {
      harvestFrameTimerRef.current += dt;
      if (harvestFrameTimerRef.current >= PLAYER_HARVEST_FRAME_SPEED) {
        harvestFrameTimerRef.current = 0;
        harvestFrameIndexRef.current += 1;
      }
    } else {
      harvestFrameIndexRef.current = 0;
      harvestFrameTimerRef.current = 0;
    }

    // Animação de caminhada (walk) — e, quando parado, animação de idle
    // (ciclo próprio, não é mais frame 0 congelado)
    if (moving && gameState === "playing") {
      frameTimerRef.current += dt;
      if (frameTimerRef.current >= PLAYER_WALK_SPRITE.frameSpeed) {
        frameTimerRef.current = 0;
        frameIndexRef.current =
          (frameIndexRef.current + 1) % PLAYER_WALK_SPRITE.frameCount;
      }
    } else {
      frameIndexRef.current = 0;
      frameTimerRef.current = 0;

      if (gameState === "playing") {
        idleFrameTimerRef.current += dt;
        if (idleFrameTimerRef.current >= PLAYER_IDLE_SPRITE.frameSpeed) {
          idleFrameTimerRef.current = 0;
          idleFrameIndexRef.current =
            (idleFrameIndexRef.current + 1) % PLAYER_IDLE_SPRITE.frameCount;
        }
      }
    }

    return moving;
  }

  return { frameIndexRef, idleFrameIndexRef, attackFrameIndexRef, harvestFrameIndexRef, update };
}