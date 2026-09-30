// Projétil de habilidade de LONGO alcance (v0.6, parte 8) — sprite
// simples (círculo colorido por enquanto) que viaja em linha reta a
// partir de onde foi disparado até `maxDistance` ou até colidir com
// qualquer coisa (ver updateProjectiles.ts).
export type Projectile = {
  id: number;
  skillId: string;
  x: number;
  y: number;
  dirX: number; // vetor unitário
  dirY: number;
  speed: number; // pixels por frame de referência (mesma escala de dt do resto do jogo)
  maxDistance: number; // pixels
  traveledDistance: number; // pixels já percorridos
  damage: number;
  color: string;
};

let nextId = 0;

export function nextProjectileId(): number {
  return nextId++;
}
