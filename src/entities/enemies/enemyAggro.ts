import type { Enemy } from "./enemyTypes";

// ALERTA POR DANO (v0.6, parte 11) — acertar um inimigo (ataque normal ou
// habilidade, de longe ou de perto) faz ele DESCOBRIR onde o player está e ir
// atrás dele, mesmo que o player esteja fora do raio de visão (visionRadius).
// Sem isso dava pra matar monstro de uma distância segura sem ele reagir.
// Cada novo acerto renova o tempo; passado ALERT_ON_HIT_MS sem levar dano e
// com o player fora da visão normal, o inimigo volta ao comportamento de
// origem (patrulhar, vagar). Enquanto o player está dentro da visão ele
// persegue do mesmo jeito de sempre.
//
// Exceções:
//  - CEGO (blindedMs > 0, Área de Trevas e Osso Arremessado do player): não
//    consegue localizar o player pelo acerto — a cegueira vence o alerta;
//  - dano contínuo (sangramento) e ticks de zona NÃO alertam: só golpes diretos.
export const ALERT_ON_HIT_MS = 8000;

export function alertEnemyToPlayer(enemy: Enemy, ms: number = ALERT_ON_HIT_MS): void {
  if (enemy.hp <= 0) return;
  if (enemy.blindedMs && enemy.blindedMs > 0) return;
  enemy.alertedMs = Math.max(enemy.alertedMs ?? 0, ms);
}
