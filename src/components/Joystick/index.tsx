import { useEffect, useRef, useState } from "react";
import type { GameKeys } from "../../types/game";
import { clampToRadius, joystickDirections, NO_DIRECTIONS, type JoystickDirections } from "./joystickMath";
import styles from "./Joystick.module.scss";

type Props = {
  keysRef: React.RefObject<GameKeys>;
};

// Tamanhos em PX — têm que bater com o CSS (Joystick.module.scss).
const BASE_SIZE = 152;
const KNOB_SIZE = 64;
const MAX_RADIUS = (BASE_SIZE - KNOB_SIZE) / 2; // até onde o botão se afasta do centro

// Teclas que o movimento do jogo já lê (playerMovement.ts) — o joystick só
// liga/desliga elas, igual a cruz direcional fazia, então nada no
// movimento mudou. (Movimento é por 8 direções, sem velocidade analógica.)
const KEY_BY_DIRECTION: Record<keyof JoystickDirections, string> = {
  up: "ArrowUp",
  down: "ArrowDown",
  left: "ArrowLeft",
  right: "ArrowRight",
};

// Joystick virtual do mobile (v0.6) — substitui a cruz direcional. Fixo no
// canto esquerdo: arrasta o botão do meio e o personagem anda pro lado
// pra onde ele aponta, solta e ele para. Usa pointer capture, então o dedo
// pode sair do círculo sem perder o controle, e outros dedos (ataque,
// habilidades) continuam funcionando ao mesmo tempo, cada um no seu
// elemento. Posição do botão escrita direto no DOM (variáveis CSS) — sem
// re-render a cada movimento do dedo.
function Joystick({ keysRef }: Props) {
  const baseRef = useRef<HTMLDivElement>(null);
  const knobRef = useRef<HTMLDivElement>(null);
  const pointerIdRef = useRef<number | null>(null);
  const centerRef = useRef({ x: 0, y: 0 });
  const heldRef = useRef<JoystickDirections>(NO_DIRECTIONS);
  const [active, setActive] = useState(false);

  // Liga/desliga só as teclas que MUDARAM (não martela keysRef a cada pixel).
  const applyDirections = (next: JoystickDirections) => {
    const held = heldRef.current;
    for (const direction of Object.keys(KEY_BY_DIRECTION) as (keyof JoystickDirections)[]) {
      if (held[direction] !== next[direction]) keysRef.current[KEY_BY_DIRECTION[direction]] = next[direction];
    }
    heldRef.current = next;
  };

  const moveKnob = (x: number, y: number) => {
    const knob = knobRef.current;
    if (!knob) return;
    knob.style.setProperty("--kx", `${x}px`);
    knob.style.setProperty("--ky", `${y}px`);
  };

  const release = () => {
    pointerIdRef.current = null;
    applyDirections(NO_DIRECTIONS);
    moveKnob(0, 0);
    setActive(false);
  };

  const track = (clientX: number, clientY: number) => {
    const dx = clientX - centerRef.current.x;
    const dy = clientY - centerRef.current.y;
    applyDirections(joystickDirections(dx, dy, MAX_RADIUS));
    const clamped = clampToRadius(dx, dy, MAX_RADIUS);
    moveKnob(clamped.x, clamped.y);
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (pointerIdRef.current !== null) return; // já tem um dedo no stick
    const base = baseRef.current;
    if (!base) return;
    const rect = base.getBoundingClientRect();
    centerRef.current = { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
    pointerIdRef.current = e.pointerId;
    base.setPointerCapture(e.pointerId);
    setActive(true);
    track(e.clientX, e.clientY);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerId !== pointerIdRef.current) return;
    track(e.clientX, e.clientY);
  };

  const handlePointerEnd = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerId !== pointerIdRef.current) return;
    release();
  };

  // Saindo da tela (ou a UI sumindo) com o dedo no stick: solta as teclas
  // — senão o personagem ficaria andando sozinho.
  useEffect(() => {
    // O objeto de teclas é o mesmo a vida toda do jogo (só os valores mudam).
    const keys = keysRef.current;
    return () => {
      for (const key of Object.values(KEY_BY_DIRECTION)) keys[key] = false;
    };
  }, [keysRef]);

  return (
    <div
      ref={baseRef}
      className={`${styles.base} ${active ? styles.base_active : ""}`}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerEnd}
      onPointerCancel={handlePointerEnd}
      onLostPointerCapture={handlePointerEnd}
      onContextMenu={(e) => e.preventDefault()}
    >
      <div ref={knobRef} className={styles.knob} />
    </div>
  );
}

export default Joystick;
