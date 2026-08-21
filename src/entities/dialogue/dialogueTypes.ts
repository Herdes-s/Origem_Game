// Sistema de diálogo — v0.4. Roteiro ESTÁTICO por NPC (ver
// data/dialogues/*.ts), tocado linha a linha pelo DialoguePanel. Por
// enquanto não existe ramificação de verdade (o "Player:" já vem
// escrito no roteiro, não é escolha do jogador) — é sequencial, tipo
// visual novel. Isso deixa a porta aberta pra um dia um DialogueLine
// virar `{ kind: "choice"; options: ... }` sem precisar reescrever o
// motor inteiro.
export type DialogueSpeaker = "npc" | "player";

export type DialogueLine = {
  kind: "line";
  speaker: DialogueSpeaker;
  text: string;
};

export type DialogueScript = {
  npcId: string; // bate com NpcConfig.id — é a chave usada em dialogueState.ts
  npcDisplayName: string; // nome mostrado no balão (ex: "Arly", não "Ferreiro")
  lines: DialogueLine[];
};

// Atalho pra montar uma DialogueLine sem repetir `kind: "line"` toda
// hora nos arquivos de roteiro (data/dialogues/*.ts).
export function npcLine(text: string): DialogueLine {
  return { kind: "line", speaker: "npc", text };
}

export function playerLine(text: string): DialogueLine {
  return { kind: "line", speaker: "player", text };
}
