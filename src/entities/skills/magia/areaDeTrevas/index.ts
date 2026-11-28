import type { SkillDefinition } from "../../skillTypes";

// ÁREA DE TREVAS (v0.6, parte 8) — habilidade RARA de TIPO mágico, elemento
// TREVAS (fixo): em vez de projétil, abre uma ZONA no chão que castiga quem
// estiver dentro por 8 s e deixa os inimigos dela "cegos" (visão reduzida,
// perdem o player de vista mais fácil). Doc "Sistema de Combate": 35% POR
// SEGUNDO de (dano do jogador + dano da arma) por 8 s (280% no total), 45 de
// mana, recarga de 16 s, +25 no medidor de Trevas, aplica Sombra (roubo de
// vida de 5% do dano causado, por 4 s). O dano total (280% contra os 160% da
// Bola de Luz) está na lista de pendências do doc: ele revisa depois.
//
// damagePercent aqui é POR TICK (1 tick por segundo, ver `zone`), não do
// total. Os ticks NÃO critam (decisão de Claude, pendência do doc) e cada um
// desconta a defesa do inimigo — por isso 1 tick por segundo e não vários
// menores, senão a defesa comeria o dano.
export const AREA_DE_TREVAS: SkillDefinition = {
  id: "area_de_trevas",
  name: "Área de Trevas",
  category: "magia",
  description: "Abre uma zona de escuridão que fere e cega os inimigos dentro dela por 8 segundos.",
  damage: 0, // só o MONSTRO usa dano fixo; o player usa damagePercent
  damagePercent: 35,
  cooldownMs: 16000,
  requiredLevel: 1,
  color: "#6d28d9",
  spriteKey: "fx_explosao_trevas", // clarão ao ABRIR a zona (a zona em si é desenhada à mão)
  iconSrc: "/assets/skills/icons/area_de_trevas.png",
  range: "longo",
  rangeDistance: 6, // até onde a zona pode ser aberta
  zone: {
    radius: 2, // tiles, provisório
    durationMs: 8000,
    tickMs: 1000,
    visionMultiplier: 0.4, // a visão dos inimigos na área cai a 40%, provisório
    orbSpriteKey: "fx_magia_trevas", // a escuridão é LANÇADA: um orbe voa até o ponto e só então a zona abre
    orbSpeed: 0.55, // px por ms (6 tiles de alcance = ~0,7 s de voo)
  },
  element: "trevas",
  usesLightAxis: true, // parte 17: precisa de 30% de Trevas, dano ×1,0 a ×1,3 e cada uso desloca o eixo 5 pontos pra Trevas
  meterGain: 25, // +25 no medidor de Trevas (tela escura em 100); aplica Sombra
  manaCost: 45,
  telegraphMs: 1000, // preparação de 1 s: é a maior
  rarity: "rara",
  compatibleClasses: ["mago"],
};
