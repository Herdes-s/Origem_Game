// Habilidade (v0.6, parte 4 — motor básico) — só o necessário pra validar
// o pipeline completo: requisito de nível, cooldown e dano num alvo. O
// resto do que já foi decidido em conversa (elemento, categoria de arma
// exigida, projétil de longo alcance, raridade, XP própria, requisito de
// classe...) entra nas próximas partes, quando cada peça tiver algo de
// verdade pra usar — não faz sentido criar o campo antes da mecânica que
// o lê existir.
export type SkillCategory = "cortante" | "impacto" | "penetrante" | "magia";

// Ver campo `range` mais abaixo.
export type SkillRange = "curto" | "longo";

// Elemento (v0.6, parte 9) — nem toda habilidade tem um (fica
// `undefined`). Hoje só alimenta o backfire de habilidade em nível
// baixo (ver activateSkill.ts + entities/effects/elementEffects.ts);
// gelo entra depois como variante de água, como decidido.
export type SkillElement = "agua" | "fogo" | "terra" | "vento" | "luz" | "trevas";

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
  // Alcance (v0.6, parte 8) — "curto" dispara na hora, na direção que o
  // player está olhando (sem precisar mirar); "longo" espera o próximo
  // toque no cenário e vira um projétil que viaja até `rangeDistance`
  // (em TILES) ou até colidir com qualquer coisa (parede ou monstro).
  range: SkillRange;
  rangeDistance: number;
  // Só faz sentido em "longo" — pixels por frame de referência (mesma
  // escala de dt do resto do jogo).
  projectileSpeed?: number;
  // Elemento (v0.6, parte 9) — opcional, ver SkillElement acima.
  element?: SkillElement;
};
