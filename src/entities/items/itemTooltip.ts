import type { ItemCategory, ItemDefinition } from "./itemTypes";
import { getItemDefinition } from "./itemRegistry";
import { ARMOR_PIECE_LABEL } from "./armor";
import { GUILD_SELL_LIST } from "./trading/sell";
import { animalsDroppingItem } from "../fauna/bestiary";

// TOOLTIP PADRONIZADO (v0.7): sempre na ordem
//   nome → tipo → efeito principal → efeitos secundários → descrição → valor
// Inventário, baú, livro e qualquer janela de item usam esta mesma função,
// então um item novo só precisa da definição pra aparecer certo em todo lugar.
const TYPE_LABEL: Record<ItemCategory, string> = {
  arma: "Arma",
  armadura: "Armadura",
  acessorio: "Acessório",
  ingrediente: "Ingrediente",
  material: "Material",
  minerio: "Minério",
  planta: "Planta",
  pocao: "Poção",
  ferramenta: "Ferramenta",
  livro: "Livro",
};

// Diferença contra o que já está equipado (inventário: verde = melhor,
// vermelho = pior). `better` é do ponto de vista do jogador.
export type StatDelta = { label: string; delta: number; better: boolean };

export type ItemTooltip = {
  name: string;
  type: string;
  main: string | null;
  secondary: string[];
  description: string | null;
  value: string | null;
  // "Vem de": animais que soltam o item (liga item ↔ bestiário)
  sources: string[];
  deltas: StatDelta[];
};

function mainEffect(def: ItemDefinition): string | null {
  if (def.effect?.type === "heal") return `Recupera ${def.effect.amount} de vida`;
  if (def.effect?.type === "mana") return `Recupera ${def.effect.amount} de mana`;
  if (def.armor) return `Defesa +${def.armor.defense}`;
  if (def.teachesSkillId) return "Ensina uma habilidade ao ser lido";
  if (def.lightSource) return `Ilumina um raio de ${def.lightSource.radius} tiles`;
  return null;
}

function secondaryEffects(def: ItemDefinition): string[] {
  const out: string[] = [];
  if (def.armor) out.push(`Peça: ${ARMOR_PIECE_LABEL[def.armor.piece]}`);
  if (def.element) out.push(`Elemento: ${def.element}`);
  if (def.nucleo) out.push("Núcleo de chefão: dá bônus permanente ao quebrar");
  out.push(`Peso: ${def.weight}`);
  if (def.maxStack > 1) out.push(`Empilha até ${def.maxStack}`);
  return out;
}

export function compareArmor(def: ItemDefinition, equippedDef: ItemDefinition | undefined): StatDelta[] {
  if (!def.armor || !equippedDef?.armor || equippedDef.armor.piece !== def.armor.piece) return [];
  const deltas: StatDelta[] = [];
  const defense = def.armor.defense - equippedDef.armor.defense;
  if (defense !== 0) deltas.push({ label: "Defesa", delta: defense, better: defense > 0 });
  const weight = Math.round((def.weight - equippedDef.weight) * 10) / 10;
  if (weight !== 0) deltas.push({ label: "Peso", delta: weight, better: weight < 0 });
  return deltas;
}

export function buildItemTooltip(itemId: string, equippedItemId?: string | null): ItemTooltip | null {
  const def = getItemDefinition(itemId);
  if (!def) return null;
  const price = GUILD_SELL_LIST.find((s) => s.itemId === itemId)?.price;
  const equipped = equippedItemId ? getItemDefinition(equippedItemId) : undefined;
  return {
    name: def.name,
    type: TYPE_LABEL[def.category],
    main: mainEffect(def),
    secondary: secondaryEffects(def),
    description: def.description ?? null,
    value: price !== undefined ? `${price} moedas (guilda)` : null,
    sources: animalsDroppingItem(itemId).map((s) => s.label),
    deltas: compareArmor(def, equipped),
  };
}
