// Registro simples "id do NPC → já teve o primeiro diálogo?" —
// persistido no save (ver entities/save/saveGame.ts). Mesmo princípio
// de WorldEvents: um Record chave→valor, sem preocupação com saves
// antigos que não têm o campo (undefined vira {} na hora de ler,
// tratado em GamePage).
export type DialoguesSeen = Record<string, boolean>;

export function createEmptyDialoguesSeen(): DialoguesSeen {
  return {};
}

export function hasSeenDialogue(seen: DialoguesSeen, npcId: string): boolean {
  return seen[npcId] === true;
}

// Não muta o registro recebido — devolve um novo, mesmo padrão de
// worldEvents.ts (recordEvent) e inventory.ts.
export function markDialogueSeen(seen: DialoguesSeen, npcId: string): DialoguesSeen {
  return { ...seen, [npcId]: true };
}
