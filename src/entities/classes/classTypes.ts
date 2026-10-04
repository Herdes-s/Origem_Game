import type { SkillRarity } from "../skills/skillTypes";

// Classe (v0.6) — nome/descrição existem desde a parte 3 (esqueleto).
// `allowedRarities` chegou na parte 10: undefined = sem restrição
// nenhuma (qualquer raridade); só o Aventureiro restringe hoje (só
// "comum"). Bônus de atributo por classe ainda não existe — fica pra
// quando o passe de balanceamento chegar.
export type ClassDefinition = {
  id: string;
  name: string;
  description: string;
  allowedRarities?: SkillRarity[];
};
