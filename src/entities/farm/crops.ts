// PLANTAS DA FAZENDA (v0.7, Ideia 3). Plantar CONSOME o próprio fruto
// ("frutos encontrados pelo mundo") e a colheita rende mais do que foi
// plantado. Tempos em DIAS DE JOGO (1 dia = 24h de jogo = 6h reais).
//
// NÚMEROS INICIAIS — lista, tempos e rega de cada planta ainda não decididos;
// são placeholders pra ajustar jogando.
export type CropDef = {
  id: string; // = id do item (fruto) que se planta
  label: string;
  growDays: number; // dias regada pra amadurecer
  waterEveryDays: number; // de quantos em quantos dias precisa de rega
  yieldMin: number;
  yieldMax: number;
  legendary?: boolean; // dá fruto SEMPRE; cresce bem mais devagar
  // dica que o fazendeiro ensina (aparece no livro)
  tip: string;
};

export const CROPS: Record<string, CropDef> = {
  erva: {
    id: "erva",
    label: "Erva",
    growDays: 1,
    waterEveryDays: 1,
    yieldMin: 2,
    yieldMax: 3,
    tip: "Cresce rápido, mas bebe água todo dia.",
  },
  morango: {
    id: "morango",
    label: "Morango",
    growDays: 2,
    waterEveryDays: 1,
    yieldMin: 3,
    yieldMax: 5,
    tip: "Frutinha delicada. Água todo dia, sem falta.",
  },
  maca: {
    id: "maca",
    label: "Maçã",
    growDays: 3,
    waterEveryDays: 1,
    yieldMin: 2,
    yieldMax: 4,
    tip: "Leva uns dias, mas rende bem.",
  },
  abobora: {
    id: "abobora",
    label: "Abóbora",
    growDays: 4,
    waterEveryDays: 2,
    yieldMin: 1,
    yieldMax: 2,
    tip: "Aguenta sede: regue a cada dois dias.",
  },
  fruto_solar: {
    id: "fruto_solar",
    label: "Fruto Solar",
    growDays: 10,
    waterEveryDays: 1,
    yieldMin: 1,
    yieldMax: 1,
    legendary: true,
    tip: "Fruto lendário da torre. Demora muito, mas nunca falha.",
  },
};

export function getCrop(id: string): CropDef | undefined {
  return CROPS[id];
}

// Fertilizante: restos de animais e monstros aceleram o crescimento
// (fração do tempo TOTAL de crescimento que pula na hora).
export const FERTILIZERS: Record<string, number> = {
  osso: 0.1,
  presa_de_lobo: 0.15,
  pena_espectral: 0.15,
};
