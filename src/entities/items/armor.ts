import type { EquipmentSlotKey, EquipmentState } from "./equipmentTypes";
import { getItemDefinition } from "./itemRegistry";

// ARMADURA (v0.6) — 4 peças que o player veste e que aparecem DESENHADAS POR CIMA
// dele no mapa: capacete, peitoral, calça e botas. Cada peça é um item
// (definitions/armaduras.ts) que só entra no slot da própria peça e soma uma
// DEFESA (entra em stats.defense, a mesma que a RES — ver computeBaseStats).
//
// ARTE: pasta public/assets/sprites/player/armadura_<conjunto>/, UMA PASTA POR SHEET
// do player (player_idle, player_walk, player_attack_espada, ...) com um PNG por
// peça (capacete.png, peitoral.png, botas.png, calca.png), do mesmo tamanho da
// sheet (256x256: linhas down/up/left/right, 4 frames de 64 px). Desenhar a peça é
// pintar o mesmo recorte da sheet do player por cima.
//
// POR QUE a camada é gerada a partir do PRÓPRIO CORPO (tools/gerar_armadura_corpo.py):
// uma armadura desenhada à parte (um cavaleiro inteiro) tem outro passo e outra pose,
// então ficava fora de sincronia, com partes do corpo saindo e cobrindo a arma. Aqui
// cada peça é o pixel do corpo recolorido como metal, na mesma posição e no mesmo
// quadro, então anda, para, ataca, colhe e nada IGUAL ao player em qualquer animação.
//
// ARMA POR CIMA: a arma vem desenhada dentro da sheet do corpo, então a armadura a
// cobria. O gerador extrai só os pixels da arma pra arma_por_cima/<sheet>.png e o
// renderPlayer os redesenha DEPOIS das peças (só com armadura vestida).

export type ArmorPiece = "capacete" | "peitoral" | "calca" | "botas";
export type ArmorSetId = "ferro";

// O que um item de armadura declara em ItemDefinition.armor.
export type ItemArmor = {
  set: ArmorSetId; // qual conjunto de arte (ARMOR_SET_FOLDER)
  piece: ArmorPiece; // qual peça (decide o slot e a camada)
  defense: number; // soma na defesa do player enquanto equipada
};

// Cada peça tem o SEU slot de armadura (os 4 que já existiam no inventário,
// de cima pra baixo: capacete, peitoral, calça, botas).
export const ARMOR_SLOT_PIECE: Partial<Record<EquipmentSlotKey, ArmorPiece>> = {
  armor1: "capacete",
  armor2: "peitoral",
  armor3: "calca",
  armor4: "botas",
};

export const ARMOR_PIECE_SLOT: Record<ArmorPiece, EquipmentSlotKey> = {
  capacete: "armor1",
  peitoral: "armor2",
  calca: "armor3",
  botas: "armor4",
};

export const ARMOR_PIECE_LABEL: Record<ArmorPiece, string> = {
  capacete: "Capacete",
  peitoral: "Peitoral",
  calca: "Calça",
  botas: "Botas",
};

// ORDEM DE DESENHO sobre o player, de BAIXO pra CIMA (o que vem depois cobre o
// anterior): calça, botas, peitoral, capacete. É a ordem que ele pediu. Pra
// mudar a sobreposição é só reordenar esta lista (o pacote de arte veio com o
// LEIA-ME sugerindo botas antes da calça).
export const ARMOR_DRAW_ORDER: ArmorPiece[] = ["calca", "botas", "peitoral", "capacete"];

// Pasta de cada conjunto dentro de public/assets/sprites/player/.
export const ARMOR_SET_FOLDER: Record<ArmorSetId, string> = {
  ferro: "armadura_ferro",
};

export type ArmorLayer = { set: ArmorSetId; piece: ArmorPiece };

// Peças vestidas AGORA, já na ordem de desenho (de baixo pra cima).
export function getEquippedArmorLayers(equipment: EquipmentState): ArmorLayer[] {
  const layers: ArmorLayer[] = [];
  for (const piece of ARMOR_DRAW_ORDER) {
    const slot = equipment[ARMOR_PIECE_SLOT[piece]];
    const armor = slot ? getItemDefinition(slot.itemId)?.armor : undefined;
    if (armor && armor.piece === piece) layers.push({ set: armor.set, piece });
  }
  return layers;
}

// Soma da defesa das peças vestidas.
export function getEquippedArmorDefense(equipment: EquipmentState): number {
  let total = 0;
  for (const piece of ARMOR_DRAW_ORDER) {
    const slot = equipment[ARMOR_PIECE_SLOT[piece]];
    const armor = slot ? getItemDefinition(slot.itemId)?.armor : undefined;
    if (armor && armor.piece === piece) total += armor.defense;
  }
  return total;
}

// Sheets do player que têm ARMA desenhada nelas (as de ferramenta): são as que ganham
// o arquivo arma_por_cima/<sheet>.png.
export const WEAPON_OVERLAY_SHEETS = [
  "player_attack_espada",
  "player_attack_machado",
  "player_attack_picareta",
  "player_harvest_machado",
  "player_harvest_picareta",
];

export function weaponOverlayKey(sheetName: string): string {
  return `weapon_overlay_${sheetName}`;
}

export function weaponOverlaySrc(sheetName: string): string {
  return `/assets/sprites/player/arma_por_cima/${sheetName}.png`;
}

// "/assets/sprites/player/player_attack_espada.png" -> "player_attack_espada"
export function armorSheetName(sheetSrc: string): string {
  const file = sheetSrc.split("/").pop() ?? sheetSrc;
  return file.replace(/\.[^.]+$/, "");
}

// Chave da camada no mapa de sprites carregadas (useGameSprites).
export function armorSpriteKey(
  set: ArmorSetId,
  piece: ArmorPiece,
  sheetName: string,
): string {
  return `armor_${set}_${piece}_${sheetName}`;
}

// Caminho do PNG da camada: <pasta do conjunto>/<sheet>/<peça>.png
export function armorLayerSrc(
  set: ArmorSetId,
  piece: ArmorPiece,
  sheetName: string,
): string {
  return `/assets/sprites/player/${ARMOR_SET_FOLDER[set]}/${sheetName}/${piece}.png`;
}
