import type { Position } from "../../types/game";
import type { SkillDefinition } from "./skillTypes";
import { REFERENCE_FRAME_MS } from "../combat/deltaTime";

// Preparação (telegraph) da habilidade do PRÓPRIO player (v0.6) — o
// espelho do que o monstro já faz (enemySkillAI.ts): em vez de sair na
// hora, a habilidade com `telegraphMs` "carrega" por esse tempo, com o
// aviso desenhado no canvas (ver renderSkillCast.ts), e só então sai de
// verdade (GamePage → fireSkill, que revalida tudo na hora de sair).
//
// Mesmas regras do canal de coleta (harvestChannel.ts): exige foco — se o
// player sair do lugar (inclui ser empurrado por knockback) a preparação
// CANCELA, sem gastar mana nem cooldown (eles só são gastos quando a
// habilidade realmente sai). Tomar dano sem ser empurrado NÃO cancela.
export type SkillCast = {
  skillId: string;
  // null = curto alcance (dispara na direção atual); ponto do mundo =
  // longo alcance, já mirado antes de começar a preparar.
  aimAt: Position | null;
  startPos: Position;
  elapsedMs: number;
  totalMs: number;
};

// Tempo de preparação quando é o PLAYER usando. Sem `telegraphMs` na
// definição = instantâneo (diferente do monstro, que cai num padrão de
// 600ms — o player só espera nas habilidades que pedem isso).
export function getPlayerTelegraphMs(def: SkillDefinition): number {
  return def.telegraphMs ?? 0;
}

export function startSkillCast(skillId: string, aimAt: Position | null, pos: Position, totalMs: number): SkillCast {
  return { skillId, aimAt, startPos: { x: pos.x, y: pos.y }, elapsedMs: 0, totalMs };
}

export type SkillCastTickResult = "progress" | "complete" | "cancelled";

// 1x por frame enquanto existir uma preparação. `dt` é o fator de escala
// do game loop (1.0 = 1/60s) — mesma conversão do canal de coleta. Muta
// `cast.elapsedMs`; quem chama decide o que fazer com o resultado.
export function updateSkillCast(cast: SkillCast, currentPos: Position, dt: number): SkillCastTickResult {
  if (currentPos.x !== cast.startPos.x || currentPos.y !== cast.startPos.y) return "cancelled";
  cast.elapsedMs += dt * REFERENCE_FRAME_MS;
  return cast.elapsedMs >= cast.totalMs ? "complete" : "progress";
}
