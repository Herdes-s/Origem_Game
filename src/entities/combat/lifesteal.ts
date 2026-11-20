import type { HudState } from "../../types/game";

// ROUBO DE VIDA (v0.6, parte 8 do sistema de combate) — efeito Sombra
// (elemento trevas): enquanto ativo, o player recupera vida igual a uma % do
// DANO que causa (5% no doc). Ponto ÚNICO da conta, chamado pelos três
// caminhos de dano do player: ataque normal (playerMovement.ts), habilidade
// (combat/skillHit.ts → hitEnemyWithSkill, vale pra corpo a corpo,
// projétil, explosão e ticks de zona). `dealt` = dano que de fato tirou do
// inimigo (sem o excesso do golpe que matou). Não passa da vida máxima.
export function applyLifesteal(
  hud: HudState,
  dealt: number,
  lifestealPct: number,
): void {
  if (lifestealPct <= 0 || dealt <= 0) return;
  hud.hp = Math.min(hud.hpMax, hud.hp + (dealt * lifestealPct) / 100);
}
