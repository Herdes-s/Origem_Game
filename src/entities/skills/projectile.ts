import type { SkillElement } from "./skillTypes";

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
  // Elemento da habilidade que soltou o projétil (parte 16): na hora do acerto o
  // dano entra no CICLO de elementos contra o elemento do inimigo (ver
  // combat/elementCycle.ts). Ausente = sem elemento (tiro básico do cajado, projétil de monstro).
  element?: SkillElement;
  color: string;
  spriteKey?: string; // v0.6 — ver skillSprites.ts (sem isso desenha círculo colorido)
  impactSpriteKey?: string; // v0.6 — explosão ao acertar (ver SkillDefinition.impactSpriteKey)
  // v0.6, parte 3 — só projétil do PLAYER: raio da explosão em PIXELS ao
  // acertar/bater na parede (ver SkillDefinition.explosionRadius) e o
  // atordoamento em ms aplicado em cada inimigo atingido.
  // Só projétil de MONSTRO (parte 9c): id do efeito de status aplicado no player
  // quando o projétil o ACERTA (escuridão do Osso Arremessado).
  appliesPlayerEffect?: string;
  // Só projétil do PLAYER (parte 10): ms de cegueira aplicados em cada inimigo
  // atingido (Osso Arremessado).
  blindEnemyMs?: number;
  explosionRadiusPx?: number;
  stunMs?: number;
  // Parte 18 — só projétil do PLAYER: empurrão que o acerto dá no inimigo
  // (mesma unidade do enemy.knockbackX/Y e do stats.knockbackForce, FOR). A
  // FLECHA física usa; os demais não empurram.
  knockback?: number;
  isCrit?: boolean; // v0.6 — o disparo foi crítico (dano já multiplicado ao criar o projétil; só muda o número/som do acerto)
  // Quem disparou (v0.6, parte 11) — decide contra quem colide:
  // "player" acerta inimigo (updateProjectiles.ts checa `enemies`),
  // "enemy" acerta o PLAYER (checa a posição dele).
  owner: "player" | "enemy";
};

let nextId = 0;

export function nextProjectileId(): number {
  return nextId++;
}
