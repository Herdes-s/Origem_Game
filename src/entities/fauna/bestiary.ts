import { FAUNA_SPECIES } from "./faunaSpecies";
import type { BestiaryStage, FaunaSpecies } from "./faunaTypes";

// BESTIÁRIO (v0.7) — a entrada de cada animal se preenche com o progresso:
//   ver     → nome e silhueta
//   caçar   → vida, dano e drops
//   estudar → fraquezas, sinal de aviso e hábitos (abates suficientes, ou o
//             gato comentando a espécie na primeira caça)
// Estado guardado no save (opcional: saves antigos viram "nada descoberto").
export type BestiaryState = {
  seen: Record<string, true>;
  kills: Record<string, number>;
  studied: Record<string, true>;
};

// Quantos abates "estudam" a espécie sozinhos.
export const STUDY_KILLS = 3;

export function createEmptyBestiary(): BestiaryState {
  return { seen: {}, kills: {}, studied: {} };
}

export function registerSighting(state: BestiaryState, speciesId: string): BestiaryState {
  if (state.seen[speciesId] || !FAUNA_SPECIES[speciesId]) return state;
  return { ...state, seen: { ...state.seen, [speciesId]: true } };
}

export function registerKill(state: BestiaryState, speciesId: string): BestiaryState {
  const species = FAUNA_SPECIES[speciesId];
  if (!species) return state;
  const kills = (state.kills[speciesId] ?? 0) + 1;
  // O gato só comenta o que já sabe: espécie com fala dele fica estudada na 1ª caça.
  const studiedNow = kills >= STUDY_KILLS || !!species.cat;
  return {
    seen: { ...state.seen, [speciesId]: true },
    kills: { ...state.kills, [speciesId]: kills },
    studied: studiedNow ? { ...state.studied, [speciesId]: true } : state.studied,
  };
}

export function bestiaryStage(state: BestiaryState, speciesId: string): BestiaryStage {
  if (state.studied[speciesId]) return "estudado";
  if ((state.kills[speciesId] ?? 0) > 0) return "cacado";
  if (state.seen[speciesId]) return "visto";
  return "desconhecido";
}

// Fala do gato da guilda por espécie (a entrada nova sempre ganha um comentário).
const CAT_FALLBACK: Record<string, string> = {
  gato: "O gato olha pra você como se já soubesse que você ia procurar por ele.",
  cavalo: "O gato diz que o cavalo é bom de ouvir. Nunca interrompe.",
  coelho: "O gato diz que já tentou pegar um. Prefere não falar sobre isso.",
  lobo: "O gato avisa: quando ouvir o uivo, vá para um lugar iluminado e não fique sozinho.",
  aranha: "O gato odeia teia. Diz que fogo resolve e que veneno some se você aguentar.",
  corvo_espectral: "O gato desvia o olhar. Diz que aquele corvo já foi de alguém.",
};

export function catComment(species: FaunaSpecies): string {
  return species.cat ?? CAT_FALLBACK[species.id] ?? "O gato observa em silêncio.";
}

export type BestiaryEntry = {
  species: FaunaSpecies;
  stage: BestiaryStage;
  kills: number;
};

// Todas as espécies da v0.7, na ordem do documento; as desconhecidas entram
// como silhueta ("???") pra mostrar o que ainda falta descobrir.
export function buildBestiaryEntries(state: BestiaryState): BestiaryEntry[] {
  return Object.values(FAUNA_SPECIES)
    .filter((s) => s.status === "v0.7")
    .map((species) => ({
      species,
      stage: bestiaryStage(state, species.id),
      kills: state.kills[species.id] ?? 0,
    }));
}

// Ligação item ↔ bestiário: de quais animais um drop vem (ficha do item).
export function animalsDroppingItem(itemId: string): FaunaSpecies[] {
  return Object.values(FAUNA_SPECIES).filter((s) => s.drops.some((d) => d.itemId === itemId));
}
