export type Direction = "up" | "down" | "left" | "right";

export type Position = {
  x: number;
  y: number;
};

export type GameKeys = {
  [key: string]: boolean;
};

export type TileType = number;

export type TileMap = TileType[][];

export type HudState = {
  hp: number;
  hpMax: number;
  // Mana (v0.6) — gasta ao usar habilidade (ver activateSkill.ts), regenera
  // no game loop (ver useGameLoop.ts). Máximo vem do atributo MANA.
  mana: number;
  manaMax: number;
  score: number;
  // Moeda do jogo — mostrada no HUD no lugar do score (score fica
  // invisível por enquanto, vai reaparecer em outro lugar futuramente).
  moedas: number;
};

export type AttackState = {
  active: boolean; // hitbox ativa agora?
  cooldown: number; // frames até poder atacar de novo
  duration: number; // frames que a hitbox ainda fica ativa
  direction: Direction; // direção do ataque
  hitFlash: number; // flash vermelho ao receber dano
  hitEnemyIds?: Set<number>;
  // Profundidade (px) da hitbox do golpe em andamento — alcance da arma
  // equipada quando o ataque começou (weaponStats.ts). undefined = padrão
  // (PLAYER_CONFIG.hitboxW).
  reach?: number;
  // Animação de ataque SÓ VISUAL (v0.6) — frames que ainda faltam de uma
  // animação de golpe disparada por uma HABILIDADE (a hitbox/dano do
  // ataque normal fica por conta de `active`, que a habilidade NÃO liga).
  // Mesmo sprite do ataque (ferramenta equipada ou soco), ver
  // usePlayerAnimation.ts + renderPlayer.ts. undefined/0 = sem animação.
  skillAnimFrames?: number;
  // Velocidade residual de knockback RECEBIDO (empurrão do inimigo) —
  // mesmo papel que enemy.knockbackX/Y cumpre pro lado do inimigo.
  knockbackX: number;
  knockbackY: number;
};

export type GameState = "playing" | "dead";

export type DamageNumber = {
  id: number;
  x: number;
  y: number;
  value: number;
  timer: number;
  maxTimer: number;
  isCrit: boolean;
  taken: boolean;
  // Opcionais (v0.6, parte 7): texto livre no lugar do número (ex:
  // "Queimadura 2!") e cor própria — usados pelo nome do efeito subindo.
  text?: string;
  color?: string;
}