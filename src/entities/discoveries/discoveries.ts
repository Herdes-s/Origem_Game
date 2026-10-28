import type { ItemCategory } from "../items/itemTypes";
import { ITEM_DEFINITIONS } from "../items/itemRegistry";
import { RACE_TIERS } from "../enemies/raceConfigs";

// O que o player já descobriu — chave por id (item) ou tier (monstro,
// não raça: slime/slimeHeroi/bossSlime contam como 3 descobertas
// separadas, decidido em conversa). `true` é só um marcador de presença
// (Set não serializa bem em JSON, Record<string, true> serializa igual
// a um objeto comum — mesmo padrão de dialoguesSeen/nucleoBonusGranted).
export type DiscoveryState = {
  items: Record<string, true>;
  monsters: Record<string, true>; // chave = tier (ver EnemyTierConfig.tier)
};

export function createEmptyDiscoveryState(): DiscoveryState {
  return { items: {}, monsters: {} };
}

// Chamar depois de QUALQUER addItem() bem-sucedido (pickup, colheita,
// craft pronto...) — não faz nada (devolve o MESMO objeto) se o item já
// tinha sido descoberto antes, pra não gerar um novo objeto (e um
// re-render) à toa a cada coleta de item repetido.
export function registerItemDiscovery(state: DiscoveryState, itemId: string): DiscoveryState {
  if (state.items[itemId]) return state;
  return { ...state, items: { ...state.items, [itemId]: true } };
}

// Chamar quando um TIER de monstro morre pela 1ª vez (ver
// entities/player/playerMovement.ts, killedTiers). Mesmo princípio de
// registerItemDiscovery: não-op se já tinha sido descoberto.
export function registerMonsterDiscovery(state: DiscoveryState, tier: string): DiscoveryState {
  if (state.monsters[tier]) return state;
  return { ...state, monsters: { ...state.monsters, [tier]: true } };
}

export type BookEntry = {
  id: string; // itemId ou tier
  name: string;
  iconSrc?: string;
  color: string;
  description: string;
};

export type BookSection = {
  key: string;
  label: string;
  entries: BookEntry[];
};

// Categorias técnicas de item que já existem no jogo (ver itemTypes.ts)
// — o livro usa ESSAS categorias diretamente, sem uma organização
// temática própria (decidido em conversa: uma maçã fica em "Plantas",
// não em "Comestíveis", porque é essa a categoria dela no código).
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

// Monta as seções do livro a partir do que já foi descoberto — só
// entram itens/monstros JÁ descobertos (nada de "???"), e uma seção
// inteira some se ninguém dela foi descoberto ainda (ver decisão em
// conversa: não descoberto = nem aparece).
export function buildBookSections(discoveries: DiscoveryState): BookSection[] {
  const sections: BookSection[] = [];

  for (const [category, label] of Object.entries(CATEGORY_LABELS) as [ItemCategory, string][]) {
    const entries: BookEntry[] = Object.values(ITEM_DEFINITIONS)
      .filter((def) => def.category === category && discoveries.items[def.id])
      .map((def) => ({
        id: def.id,
        name: def.name,
        iconSrc: def.iconSrc,
        color: def.color,
        description: def.description ?? "",
      }))
      .sort((a, b) => a.name.localeCompare(b.name, "pt-BR"));

    if (entries.length > 0) sections.push({ key: category, label, entries });
  }

  const monsterEntries: BookEntry[] = Object.values(RACE_TIERS)
    .flatMap((tiers) => Object.values(tiers))
    .filter((tier) => discoveries.monsters[tier.tier])
    .map((tier) => ({
      id: tier.tier,
      name: tier.label,
      color: tier.color,
      description: tier.description ?? "",
    }))
    .sort((a, b) => a.name.localeCompare(b.name, "pt-BR"));

  if (monsterEntries.length > 0) sections.push({ key: "monstro", label: "Monstros", entries: monsterEntries });

  return sections;
}
