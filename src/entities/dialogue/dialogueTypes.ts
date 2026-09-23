// Sistema de diálogo — v0.4. Roteiro ESTÁTICO por NPC (ver
// data/dialogues/*.ts), tocado linha a linha pelo DialoguePanel. Por
// enquanto não existe ramificação de verdade (o "Player:" já vem
// escrito no roteiro, não é escolha do jogador) — é sequencial, tipo
// visual novel. A única exceção é o passo "character_creation" (usado
// só no roteiro da Hya), que pausa o avanço automático e mostra um
// mini-formulário de Nome/Idade embutido na caixa de diálogo.
export type DialogueSpeaker = "npc" | "player";

export type DialogueLine = {
  kind: "line";
  speaker: DialogueSpeaker;
  text: string;
};

// Passo especial: a "ficha do aventureiro" da cena da Hya (bola de
// cristal) vira aqui um formulário de verdade em vez de texto narrado —
// mesmos campos do IdentityPanel (Nome/Idade), reaproveitando o mesmo
// PlayerIdentity salvo.
export type DialogueCharacterCreationStep = {
  kind: "character_creation";
};

export type DialogueStep = DialogueLine | DialogueCharacterCreationStep;

export type DialogueScript = {
  npcId: string; // bate com NpcConfig.id — é a chave usada em dialogueState.ts
  npcDisplayName: string; // nome mostrado no balão (ex: "Arly", não "Ferreiro")
  lines: DialogueStep[];
  // Efeito de sistema disparado quando esse script TERMINA (ver
  // GamePage → handleDialogueFinish). "grant_rank_f" é a cena de virar
  // aventureiro verificado da Hya; "mark_pos_rank_f_seen" marca que o
  // NPC (Arly/Bely) já mostrou a fala de "depois do rank F" uma vez, pra
  // não repetir nas próximas visitas (aí abre a loja direto);
  // "start_missao_principal_2"/"complete_missao_principal_2" avançam
  // PlayerIdentity.mainQuest2Status (not_started → active → completed,
  // ver hya.ts).
  onCompleteEffect?: "grant_rank_f" | "mark_pos_rank_f_seen" | "start_missao_principal_2" | "complete_missao_principal_2";
};

// Atalho pra montar uma DialogueLine sem repetir `kind: "line"` toda
// hora nos arquivos de roteiro (data/dialogues/*.ts).
export function npcLine(text: string): DialogueLine {
  return { kind: "line", speaker: "npc", text };
}

export function playerLine(text: string): DialogueLine {
  return { kind: "line", speaker: "player", text };
}

export function characterCreationStep(): DialogueCharacterCreationStep {
  return { kind: "character_creation" };
}
