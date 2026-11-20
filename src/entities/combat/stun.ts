import type { DamageNumber } from "../../types/game";
import type { Enemy } from "../enemies/enemyTypes";
import { nextDamageNumberId } from "./damageNumberId";

// Atordoamento do INIMIGO (v0.6, parte 3 do sistema de combate) — hoje só
// o Impacto aplica (1s no doc "Sistema de Combate"). Enquanto dura, o
// inimigo NÃO anda, NÃO ataca por contato e NÃO usa habilidade (ver
// enemyAI.ts → updateEnemies); o knockback e o flash de dano continuam
// funcionando, e ele ainda pode morrer. Reaplicar renova pro MAIOR tempo
// (não soma) — acertar de novo não deixa o inimigo atordoado pra sempre.

// Atordoa `enemy` por `ms`. Cancela o ataque/preparação em andamento. O
// aviso "Atordoado!" sobe só quando ele ERA livre (não a cada reaplicação).
export function applyStun(
  enemy: Enemy,
  ms: number,
  damageNumbers?: DamageNumber[],
): void {
  if (ms <= 0) return;
  const wasStunned = (enemy.stunMs ?? 0) > 0;
  enemy.stunMs = Math.max(enemy.stunMs ?? 0, ms);

  // Cancela a preparação (telegraph) de habilidade e o golpe de contato
  // em andamento (a animação de ataque é o que dispara o dano de contato) e
  // para a animação de andar.
  enemy.skillTelegraph = undefined;
  enemy.skillCombo = undefined; // golpes em sequência (Combate) também param
  if (enemy.animState !== "death" && enemy.animState !== "idle") {
    enemy.animState = "idle";
    enemy.frameIndex = 0;
    enemy.frameTimer = 0;
  }

  if (!wasStunned && damageNumbers) {
    damageNumbers.push({
      id: nextDamageNumberId(),
      x: enemy.x,
      y: enemy.y - 36,
      value: 0,
      timer: 45,
      maxTimer: 45,
      isCrit: false,
      taken: false,
      text: "Atordoado!",
      color: "#facc15",
    });
  }
}

// 1x por frame por inimigo vivo (enemyAI.ts). Devolve true se o inimigo
// está atordoado NESTE frame (quem chama pula movimento/ataque/habilidade).
export function tickStun(enemy: Enemy, dtMs: number): boolean {
  if (!enemy.stunMs || enemy.stunMs <= 0) return false;
  enemy.stunMs -= dtMs;
  return true;
}
