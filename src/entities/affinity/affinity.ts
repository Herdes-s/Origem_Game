import type { SkillElement } from "../skills/skillTypes";

// AFINIDADE DE ELEMENTOS (v0.6, parte 13 do sistema de combate — doc "Sistema
// de Combate: Decisões Confirmadas"). Cada jogador tem uma afinidade (0 a 100%)
// com os 4 elementos PRIMÁRIOS; Luz e Trevas ficam de fora (eixo próprio, parte
// 17). Esta parte só guarda e mostra a afinidade: ela ainda NÃO muda dano,
// efeito nem medidor (isso entra a partir da parte 14).
//
// Regras decididas por ele:
// - Aventureiro: 25% em cada elemento, sem sorteio.
// - Na PRIMEIRA vez que vira uma classe de verdade (guerreiro, mago, arqueiro)
//   o jogo sorteia a afinidade, UMA vez só pro jogo todo, e salva. Nunca
//   re-sorteia, nem trocando de classe de novo.
// - Voltar a Aventureiro mostra 25% em cada SEM mexer no sorteio guardado; ao
//   virar classe de verdade outra vez, volta o primeiro sorteio.
// - Qualquer classe pode usar os elementos com MAIS de 10% de afinidade.
//
// Sorteio (interpretação de Claude, ele aprovou os números): 1 elemento
// principal com 50 a 70% e 1 ou 2 secundários dividindo o resto; os demais
// ficam em 0%. Soma sempre 100, valores inteiros.

export type PrimaryElement = "fogo" | "agua" | "terra" | "vento";

export const PRIMARY_ELEMENTS: PrimaryElement[] = [
  "fogo",
  "agua",
  "terra",
  "vento",
];

export type ElementAffinity = Record<PrimaryElement, number>;

export const ADVENTURER_CLASS_ID = "aventureiro";

// Cada secundário fica com pelo menos 11%, e não 10%: a regra de uso é "MAIS de
// 10%", então 10% exatos seriam um elemento sorteado que o jogador não poderia
// usar. (Ajuste de Claude em cima do "mínimo 10%" aprovado.)
export const AFFINITY_USE_THRESHOLD = 10;
const MAIN_MIN = 50;
const MAIN_MAX = 70;
const SECONDARY_MIN = AFFINITY_USE_THRESHOLD + 1;

export const ADVENTURER_AFFINITY: ElementAffinity = {
  fogo: 25,
  agua: 25,
  terra: 25,
  vento: 25,
};

function randomInt(min: number, max: number, random: () => number): number {
  return min + Math.floor(random() * (max - min + 1));
}

function shuffle<T>(items: T[], random: () => number): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

// Sorteio inicial. `random` é injetável só pra testar sem interface.
export function rollAffinity(random: () => number = Math.random): ElementAffinity {
  const [main, ...others] = shuffle(PRIMARY_ELEMENTS, random);
  const affinity: ElementAffinity = { fogo: 0, agua: 0, terra: 0, vento: 0 };

  const mainValue = randomInt(MAIN_MIN, MAIN_MAX, random);
  affinity[main] = mainValue;

  const rest = 100 - mainValue; // 30 a 50
  const secondaryCount = random() < 0.5 ? 1 : 2;

  if (secondaryCount === 1) {
    affinity[others[0]] = rest;
  } else {
    const first = randomInt(SECONDARY_MIN, rest - SECONDARY_MIN, random);
    affinity[others[0]] = first;
    affinity[others[1]] = rest - first;
  }
  return affinity;
}

// Afinidade que VALE agora: Aventureiro = 25% em cada (o sorteio guardado não
// entra), qualquer outra classe = o sorteio guardado. `null` só acontece se
// uma classe de verdade ainda não tem sorteio (não deveria: o jogo sorteia ao
// virar a classe e ao carregar save antigo).
export function getEffectiveAffinity(
  classId: string,
  drawn: ElementAffinity | null,
): ElementAffinity | null {
  if (classId === ADVENTURER_CLASS_ID) return ADVENTURER_AFFINITY;
  return drawn;
}

// Pode usar o elemento? (mais de 10%).
export function canUseElement(
  affinity: ElementAffinity,
  element: PrimaryElement,
): boolean {
  return affinity[element] > AFFINITY_USE_THRESHOLD;
}

export function getUsableElements(affinity: ElementAffinity): PrimaryElement[] {
  return PRIMARY_ELEMENTS.filter((element) => canUseElement(affinity, element));
}

// Elemento principal = o de maior afinidade (empate: o primeiro da lista).
export function getMainElement(affinity: ElementAffinity): PrimaryElement {
  return PRIMARY_ELEMENTS.reduce((best, element) =>
    affinity[element] > affinity[best] ? element : best,
  );
}

// ELEMENTO ATIVO (parte 14): o elemento que o jogador está usando AGORA (Bola
// Elemental, sprite do tiro básico, e nas próximas partes as habilidades do
// Guerreiro e a flecha mágica). `selected` é a escolha dele no seletor (null =
// nunca escolheu, usa o padrão). Só vale elemento com MAIS de 10% de afinidade;
// escolha que ficou inválida (trocou de classe, novo sorteio) cai no padrão:
// elemento PRINCIPAL nas classes de verdade, Água no Aventureiro (25% em cada,
// sem principal — Água porque era o elemento fixo da antiga Bola de Água).
export const DEFAULT_ADVENTURER_ELEMENT: PrimaryElement = "agua";

export function resolveActiveElement(
  classId: string,
  drawn: ElementAffinity | null,
  selected: PrimaryElement | null,
): PrimaryElement {
  const affinity = getEffectiveAffinity(classId, drawn);
  if (!affinity) return DEFAULT_ADVENTURER_ELEMENT;
  if (selected && canUseElement(affinity, selected)) return selected;
  return classId === ADVENTURER_CLASS_ID
    ? DEFAULT_ADVENTURER_ELEMENT
    : getMainElement(affinity);
}

// FORÇA DO ELEMENTO (parte 14b): o elemento usado vale em proporção à afinidade
// dele em relação ao PRINCIPAL. Principal = força cheia (1,0); secundário, mais
// fraco (25% ÷ 60% = ~0,42). No Aventureiro os 4 empatam (25% cada) e todos têm
// força 1,0. A força escala (1) o efeito positivo do elemento e (2) o dano da
// habilidade — esse com um piso, ver elementDamageMultiplier.
export type ElementPower = { force: number; affinityPct: number };

// Elemento em uso + o quanto ele vale: o que quem dispara a habilidade precisa.
// `conflict` (parte 16): true se algum equipamento tem o elemento OPOSTO (ver
// combat/elementCycle.ts) — quem dispara preenche na hora, com o equipamento de agora.
export type PlayerElement = ElementPower & {
  element: PrimaryElement;
  conflict?: boolean;
};

export function computeElementPower(
  classId: string,
  drawn: ElementAffinity | null,
  element: PrimaryElement,
): ElementPower {
  const affinity = getEffectiveAffinity(classId, drawn);
  if (!affinity) return { force: 1, affinityPct: 0 };
  const main = affinity[getMainElement(affinity)];
  const pct = affinity[element];
  const force = main > 0 ? Math.min(1, Math.max(0, pct / main)) : 1;
  return { force, affinityPct: pct };
}

// Dano da habilidade elementar = dano × (0,5 + 0,5 × força): o elemento mais
// fraco ainda causa pelo menos metade (decisão dele, 26/11).
export const ELEMENT_DAMAGE_FLOOR = 0.5;
export function elementDamageMultiplier(force: number): number {
  return ELEMENT_DAMAGE_FLOOR + (1 - ELEMENT_DAMAGE_FLOOR) * force;
}

// Acúmulo no medidor de excesso = ganho × (1 − afinidade × 0,5), com a afinidade
// ABSOLUTA do elemento (60% → ×0,7; 25% do Aventureiro → ×0,875; 0% → ×1).
export const ELEMENT_METER_REDUCTION_MAX = 0.5;
export function elementMeterMultiplier(affinityPct: number): number {
  const pct = Math.min(100, Math.max(0, affinityPct));
  return 1 - (pct / 100) * ELEMENT_METER_REDUCTION_MAX;
}

// Próximo elemento USÁVEL depois de `current`, na ordem fogo → água → terra →
// vento (dá a volta). Só um usável = devolve o mesmo.
export function nextUsableElement(
  affinity: ElementAffinity,
  current: PrimaryElement,
): PrimaryElement {
  const usable = getUsableElements(affinity);
  if (usable.length === 0) return current;
  const from = PRIMARY_ELEMENTS.indexOf(current);
  for (let step = 1; step <= PRIMARY_ELEMENTS.length; step++) {
    const candidate = PRIMARY_ELEMENTS[(from + step) % PRIMARY_ELEMENTS.length];
    if (usable.includes(candidate)) return candidate;
  }
  return current;
}

// Valida o elemento escolhido que veio do save.
export function sanitizeSelectedElement(value: unknown): PrimaryElement | null {
  return typeof value === "string" &&
    (PRIMARY_ELEMENTS as string[]).includes(value)
    ? (value as PrimaryElement)
    : null;
}

// Decide o sorteio ao trocar de classe: já tem um guardado → mantém; virou
// Aventureiro → não sorteia; virou classe de verdade sem sorteio → sorteia.
export function resolveDrawnAffinity(
  newClassId: string,
  drawn: ElementAffinity | null,
  random: () => number = Math.random,
): ElementAffinity | null {
  if (drawn) return drawn;
  if (newClassId === ADVENTURER_CLASS_ID) return null;
  return rollAffinity(random);
}

// Valida o que veio do save (tem que ter os 4 números). Qualquer coisa fora
// disso vira null e é tratada como "ainda sem sorteio".
export function sanitizeAffinity(value: unknown): ElementAffinity | null {
  if (!value || typeof value !== "object") return null;
  const raw = value as Record<string, unknown>;
  const result = { fogo: 0, agua: 0, terra: 0, vento: 0 } as ElementAffinity;
  for (const element of PRIMARY_ELEMENTS) {
    const n = raw[element];
    if (typeof n !== "number" || !Number.isFinite(n) || n < 0) return null;
    result[element] = n;
  }
  return result;
}

export const AFFINITY_LABEL: Record<PrimaryElement, string> = {
  fogo: "Fogo",
  agua: "Água",
  terra: "Terra",
  vento: "Vento",
};

// Mesmo tipo usado em skillTypes.ts, só pra quem precisa converter.
export function isPrimaryElement(element: SkillElement): element is PrimaryElement {
  return (PRIMARY_ELEMENTS as SkillElement[]).includes(element);
}
