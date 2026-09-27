// Habilidade (v0.6, parte 4 — motor básico) — só o necessário pra validar
// o pipeline completo: requisito de nível, cooldown e dano num alvo. O
// resto do que já foi decidido em conversa (elemento, categoria de arma
// exigida, projétil de longo alcance, raridade, XP própria, requisito de
// classe...) entra nas próximas partes, quando cada peça tiver algo de
// verdade pra usar — não faz sentido criar o campo antes da mecânica que
// o lê existir.
export type SkillCategory = "cortante" | "impacto" | "penetrante" | "magia";

export type SkillDefinition = {
  id: string;
  name: string;
  // "Tipo" da habilidade — também decide em qual pasta ela mora dentro
  // de entities/skills/ (ver skillRegistry.ts).
  category: SkillCategory;
  description: string;
  damage: number;
  cooldownMs: number;
  // Nível do PERSONAGEM (não da classe — essa ainda não existe) mínimo
  // pra poder usar. Requisito "bobo" só pra provar que dá pra travar
  // habilidade por requisito; requisito de verdade (classe, ponto de
  // habilidade gasto etc.) chega mais pra frente.
  requiredLevel: number;
  // Mesmo padrão de ItemDefinition: `color` é o fundo do ícone de
  // fallback (inicial do nome) enquanto `iconSrc` (sprite própria) não
  // existir.
  color: string;
  iconSrc?: string;
};
