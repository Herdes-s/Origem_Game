// Matemática do joystick virtual — separada do componente pra poder
// testar sem DOM. Saída: quais das 4 direções do jogo (as mesmas teclas
// de seta que o movimento já lê em keysRef) devem estar "pressionadas".
export type JoystickDirections = { up: boolean; down: boolean; left: boolean; right: boolean };

export const NO_DIRECTIONS: JoystickDirections = { up: false, down: false, left: false, right: false };

// Fração do raio máximo em que o stick ainda conta como "parado" (evita o
// personagem andar por um tremor do dedo).
export const JOYSTICK_DEAD_ZONE = 0.28;

// Movimento do jogo é 8 direções (teclas ligadas/desligadas, com a
// diagonal normalizada em playerMovement.ts), então o ângulo do stick
// vira o OCTANTE mais próximo: 8 fatias de 45° centradas em cada direção.
// Assim "pra direita" tem uma faixa generosa de ±22,5° e a diagonal só
// liga quando o dedo realmente está no meio do caminho.
const OCTANTS: JoystickDirections[] = [
  { up: false, down: false, left: false, right: true }, // 0°   →
  { up: false, down: true, left: false, right: true }, // 45°  ↘
  { up: false, down: true, left: false, right: false }, // 90°  ↓
  { up: false, down: true, left: true, right: false }, // 135° ↙
  { up: false, down: false, left: true, right: false }, // 180° ←
  { up: true, down: false, left: true, right: false }, // 225° ↖
  { up: true, down: false, left: false, right: false }, // 270° ↑
  { up: true, down: false, left: false, right: true }, // 315° ↗
];

// dx/dy = deslocamento do dedo a partir do centro do stick, em px (y pra
// baixo, como na tela); maxRadius = o quanto o botão pode se afastar.
export function joystickDirections(dx: number, dy: number, maxRadius: number): JoystickDirections {
  const distance = Math.hypot(dx, dy);
  if (distance < maxRadius * JOYSTICK_DEAD_ZONE) return NO_DIRECTIONS;
  const degrees = (Math.atan2(dy, dx) * 180) / Math.PI; // -180..180
  const octant = ((Math.round(degrees / 45) % 8) + 8) % 8;
  return OCTANTS[octant];
}

// Posição visual do botão: acompanha o dedo, mas preso dentro do círculo.
export function clampToRadius(dx: number, dy: number, maxRadius: number): { x: number; y: number } {
  const distance = Math.hypot(dx, dy);
  if (distance <= maxRadius || distance === 0) return { x: dx, y: dy };
  const scale = maxRadius / distance;
  return { x: dx * scale, y: dy * scale };
}
