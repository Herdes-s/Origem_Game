import type { ItemCategory } from "../items/itemTypes";
import { ITEM_DEFINITIONS } from "../items/itemRegistry";
import { RACE_TIERS } from "../enemies/raceConfigs";
import { FAUNA_SPECIES } from "../fauna/faunaSpecies";
import { bestiaryStage, type BestiaryState } from "../fauna/bestiary";
import type { DiscoveryState } from "./discoveries";

// CATÁLOGO DO LIVRO DE DESCOBERTAS (v0.7) — lista TUDO que existe no jogo
// (itens, monstros, animais), descoberto ou não. O que ainda não foi visto
// aparece como silhueta preta "???" e sem informação; ao descobrir, a ficha
// completa abre (a UI decide o que mostrar por `kind`).
export type BookKind = "item" | "monster" | "animal";

export type CatalogEntry = {
  id: string; // itemId, tier ou speciesId
  kind: BookKind;
  name: string;
  discovered: boolean;
  color: string;
  iconSrc?: string; // itens
  spriteKey?: string; // monstros (a UI resolve o PNG da sheet)
  spriteSrc?: string; // animais (sheet direta)
};

export type CatalogSection = {
  key: string;
  label: string;
  entries: CatalogEntry[];
};

const CATEGORY_LABELS: Record<ItemCategory, string> = {
  arma: "Armas",
  armadura: "Armaduras",
  acessorio: "Acessórios",
  ingrediente: "Ingredientes",
  material: "Materiais",
  minerio: "Minérios",
  planta: "Plantas",
  pocao: "Poções",
  ferramenta: "Ferramentas",
  livro: "Livros",
};

const byName = (a: CatalogEntry, b: CatalogEntry) => a.name.localeCompare(b.name, "pt-BR");

export function buildBookCatalog(discoveries: DiscoveryState, bestiary: BestiaryState): CatalogSection[] {
  const sections: CatalogSection[] = [];

  const monsters: CatalogEntry[] = Object.values(RACE_TIERS)
    .flatMap((tiers) => Object.values(tiers))
    .map((tier) => ({
      id: tier.tier,
      kind: "monster" as const,
      name: tier.label,
      discovered: !!discoveries.monsters[tier.tier],
      color: tier.color,
      spriteKey: tier.spriteKey,
    }))
    .sort(byName);
  if (monsters.length > 0) sections.push({ key: "monstro", label: "Monstros", entries: monsters });

  const animals: CatalogEntry[] = Object.values(FAUNA_SPECIES)
    .filter((s) => s.status === "v0.7")
    .map((s) => ({
      id: s.id,
      kind: "animal" as const,
      name: s.label,
      discovered: bestiaryStage(bestiary, s.id) !== "desconhecido",
      color: s.color,
      spriteSrc: `/assets/sprites/fauna/${s.id}/${s.id}_idle.png`,
    }))
    .sort(byName);
  sections.push({ key: "animal", label: "Animais", entries: animals });

  for (const [category, label] of Object.entries(CATEGORY_LABELS) as [ItemCategory, string][]) {
    const entries: CatalogEntry[] = Object.values(ITEM_DEFINITIONS)
      .filter((def) => def.category === category)
      .map((def) => ({
        id: def.id,
        kind: "item" as const,
        name: def.name,
        discovered: !!discoveries.items[def.id],
        color: def.color,
        iconSrc: def.iconSrc,
      }))
      .sort(byName);
    if (entries.length > 0) sections.push({ key: category, label, entries });
  }

  return sections;
}

export function countDiscovered(sections: CatalogSection[]): { found: number; total: number } {
  let found = 0;
  let total = 0;
  for (const s of sections) {
    total += s.entries.length;
    found += s.entries.filter((e) => e.discovered).length;
  }
  return { found, total };
}
