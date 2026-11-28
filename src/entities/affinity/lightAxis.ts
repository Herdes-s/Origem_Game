// EIXO LUZ/TREVAS (v0.6, parte 17 — doc "Sistema de Combate: Decisões
// Confirmadas"). Luz e Escuridão são primordiais e formam um eixo de equilíbrio,
// FORA do sorteio dos 4 primários: todo jogador começa com 50% de Luz e 50% de
// Trevas, e a soma é SEMPRE 100% (quando um sobe, o outro desce). Guardamos só a
// Luz (0 a 100); Trevas = 100 − Luz.
//
// - Usar uma habilidade de Luz (Bola de Luz) desloca o eixo 5 pontos pra Luz;
//   uma de Trevas (Área de Trevas) desloca 5 pontos pra Trevas.
// - O dano delas vai de ×1,0 (com 50% de afinidade) até ×1,3 (com 100%), linear;
//   abaixo de 50% fica ×1,0.
// - Só podem ser usadas com pelo MENOS 30% de afinidade com o elemento.
// - Sem decaimento: o eixo não volta sozinho pra 50/50 (o doc não fala de
//   decaimento; decisão confirmada por ele em 27/11).
// - Os medidores de sobrecarga (Cegueira da Luz, Escuridão das Trevas) continuam
//   independentes: o eixo fica POR CIMA deles.
// Só as duas raras do Mago usam o eixo (SkillDefinition.usesLightAxis); o Osso
// Arremessado, que é Trevas mas comum, NÃO desloca o eixo nem depende dele
// (decisão de Claude, a confirmar).
export type AxisElement = "luz" | "trevas";

export const DEFAULT_LIGHT_AXIS = 50;
export const LIGHT_AXIS_STEP = 5;
export const LIGHT_AXIS_MIN_TO_USE = 30;
export const LIGHT_AXIS_MAX_BONUS = 0.3;

export function clampAxis(luz: number): number {
  return Math.min(100, Math.max(0, luz));
}

// Afinidade (0 a 100) com o elemento do eixo, dada a Luz atual.
export function axisAffinity(luz: number, element: AxisElement): number {
  const l = clampAxis(luz);
  return element === "luz" ? l : 100 - l;
}

export function canUseAxisElement(luz: number, element: AxisElement): boolean {
  return axisAffinity(luz, element) >= LIGHT_AXIS_MIN_TO_USE;
}

// ×1,0 até 50%, subindo linear até ×1,3 em 100%.
export function axisDamageMultiplier(affinityPct: number): number {
  const t = Math.min(1, Math.max(0, (affinityPct - 50) / 50));
  return 1 + LIGHT_AXIS_MAX_BONUS * t;
}

// Novo valor da Luz depois de USAR uma habilidade do elemento (±5, entre 0 e 100).
export function shiftAxis(luz: number, used: AxisElement): number {
  return clampAxis(luz + (used === "luz" ? LIGHT_AXIS_STEP : -LIGHT_AXIS_STEP));
}

export function isAxisElement(element: string | undefined): element is AxisElement {
  return element === "luz" || element === "trevas";
}

// Valida a Luz que veio do save (número finito entre 0 e 100); qualquer outra
// coisa volta ao padrão 50/50.
export function sanitizeLightAxis(value: unknown): number {
  return typeof value === "number" && Number.isFinite(value)
    ? clampAxis(value)
    : DEFAULT_LIGHT_AXIS;
}
