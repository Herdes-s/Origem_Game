import type { EffectDefinition } from "../effectTypes";

// Exaustão (v0.6, parte 7 do sistema de combate) — efeito NEGATIVO do
// medidor de Exaustão do Guerreiro (ver elementMeter.ts, id "exaustao"):
// habilidade física exige demais do corpo, e ao chegar em 100 o corpo
// cobra — perde atributos TEMPORARIAMENTE enquanto durar (até o medidor
// baixar de 50, como os efeitos de elemento). É diferente do Cansaço do
// vento (que só deixa lento). Números PLACEHOLDER (rascunho de Claude, ele dá
// o veredito no fim): −10% de FOR e −10% de DES.
export const EXAUSTAO: EffectDefinition = {
  id: "exaustao",
  name: "Exaustão",
  description: "Seu corpo passou do limite: força e agilidade caem 10%.",
  iconSrc: "/assets/effects/icons/exaustao.png",
  polarity: "negative",
  color: "#94a3b8",
  levels: [{ durationMs: 0, attributeMultipliers: { for: 0.9, des: 0.9 } }],
};
