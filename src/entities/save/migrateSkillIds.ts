import type { InventorySlot, Inventory } from "../items/itemTypes";
import type { PlayerSkills, SkillProgress } from "../player/playerSkills";
import type { SaveData } from "./saveGame";

// Migração de ids de habilidade nos saves (v0.6, parte 4 do sistema de
// combate): as habilidades de TESTE viraram as reais, com outro id. Save
// antigo que aprendeu/equipou/descobriu uma delas, ou guardou o livro dela,
// continua válido — o progresso (nível e XP) passa pra nova. Roda em TODO
// loadGame e é idempotente (depois de migrado, nada mais bate com o mapa).
//
// A Rajada de Teste (rara, luz) virou a Bola de Luz na parte 8 do sistema de
// combate, junto com o livro dela (livro_rajada_de_teste → livro_bola_de_luz).
//
// A Bola de Água virou a Bola Elemental na parte 14 (o elemento agora muda
// conforme o escolhido pelo jogador): o progresso (nível, XP), o slot e o livro
// (livro_bola_de_agua → livro_bola_elemental) passam pra nova.
export const SKILL_ID_MIGRATION: Record<string, string> = {
  rajada_de_teste: "bola_de_luz",
  golpe_de_teste: "corte",
  soco_de_teste: "impacto",
  perfuracao_de_teste: "perfuracao",
  bola_de_teste: "bola_elemental",
  bola_de_agua: "bola_elemental",
};

const BOOK_PREFIX = "livro_"; // ver items/definitions/livros.ts → bookIdForSkill

export function migrateSkillId(id: string): string {
  return SKILL_ID_MIGRATION[id] ?? id;
}

// Livro de habilidade = "livro_" + id da habilidade; qualquer outro item
// passa direto.
export function migrateItemId(id: string): string {
  if (!id.startsWith(BOOK_PREFIX)) return id;
  const migrated = SKILL_ID_MIGRATION[id.slice(BOOK_PREFIX.length)];
  return migrated ? BOOK_PREFIX + migrated : id;
}

function migrateSlot(slot: InventorySlot): InventorySlot {
  if (!slot) return slot;
  const itemId = migrateItemId(slot.itemId);
  return itemId === slot.itemId ? slot : { ...slot, itemId };
}

function migrateInventory(inventory: Inventory): Inventory {
  return inventory.map(migrateSlot);
}

function migrateSkills(skills: PlayerSkills): PlayerSkills {
  const learned: Record<string, SkillProgress> = {};
  for (const [id, progress] of Object.entries(skills.learned ?? {})) {
    const newId = migrateSkillId(id);
    const existing = learned[newId];
    // Os dois ids no mesmo save (não deveria acontecer): fica o mais evoluído.
    if (
      !existing ||
      progress.level > existing.level ||
      (progress.level === existing.level && progress.xp > existing.xp)
    ) {
      learned[newId] = progress;
    }
  }
  const mapSlots = (slots: (string | null)[]) =>
    slots.map((id) => (id ? migrateSkillId(id) : id));
  return {
    ...skills,
    active: mapSlots(skills.active ?? []),
    passive: mapSlots(skills.passive ?? []),
    learned,
    discovered: [...new Set((skills.discovered ?? []).map(migrateSkillId))],
  };
}

// Devolve o save com todos os ids migrados (habilidades aprendidas, slots,
// descobertas, e livros no inventário, nos baús, no equipamento, no chão e na
// fila de craft). Campos ausentes (save antigo) ficam ausentes.
export function migrateSaveSkillIds(save: SaveData): SaveData {
  const next: SaveData = { ...save };
  if (save.skills) next.skills = migrateSkills(save.skills);
  if (save.inventory) next.inventory = migrateInventory(save.inventory);
  if (save.equipment) {
    next.equipment = Object.fromEntries(
      Object.entries(save.equipment).map(([key, slot]) => [key, migrateSlot(slot)]),
    ) as SaveData["equipment"];
  }
  if (save.chests) {
    next.chests = Object.fromEntries(
      Object.entries(save.chests).map(([key, inv]) => [key, migrateInventory(inv)]),
    );
  }
  if (save.pickups) {
    next.pickups = save.pickups.map((p) => ({ ...p, itemId: migrateItemId(p.itemId) }));
  }
  if (save.craftQueue) {
    next.craftQueue = save.craftQueue.map((o) => ({
      ...o,
      resultItemId: migrateItemId(o.resultItemId),
    }));
  }
  return next;
}
