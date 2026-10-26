// Habilidade (v0.6, parte 4 — motor básico) — só o necessário pra validar
// o pipeline completo: requisito de nível, cooldown e dano num alvo. O
// resto do que já foi decidido em conversa (elemento, categoria de arma
// exigida, projétil de longo alcance, raridade, XP própria, requisito de
// classe...) entra nas próximas partes, quando cada peça tiver algo de
// verdade pra usar — não faz sentido criar o campo antes da mecânica que
// o lê existir.
// "passiva" = habilidade que não se usa: só vale equipada num slot passivo
// (ver SkillDefinition.passive e passiveBonuses.ts).
export type SkillCategory = "cortante" | "impacto" | "penetrante" | "magia" | "passiva";

// Ver campo `range` mais abaixo.
export type SkillRange = "curto" | "longo";

// Elemento (v0.6, parte 9) — nem toda habilidade tem um (fica
// `undefined`). Hoje só alimenta o backfire de habilidade em nível
// baixo (ver activateSkill.ts + entities/effects/elementEffects.ts);
// gelo entra depois como variante de água, como decidido.
export type SkillElement = "agua" | "fogo" | "terra" | "vento" | "luz" | "trevas";

// Raridade (v0.6, parte 10 — esqueleto, custo escalando por rank é a
// parte 12) — hoje só decide se o Aventureiro pode usar a habilidade
// (só "comum", ver entities/classes/classRegistry.ts e
// getSkillPowerMultiplier.ts).
export type SkillRarity = "comum" | "rara" | "epica" | "lendaria";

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
  // Mana gasta ao usar (v0.6) — omitido = 0 (habilidade física não gasta).
  // Classe errada DOBRA o custo (ver activateSkill.ts). Só vale pro
  // player: monstro usando a habilidade só respeita cooldown.
  manaCost?: number;
  // Sprite (v0.6) — chave em skillSprites.ts. Corpo a corpo: efeito de
  // corte/impacto/estocada tocado no alvo. Magia: o sprite do projétil.
  // Sem isso cai no círculo colorido de sempre.
  spriteKey?: string;
  // Raridade (v0.6, parte 10) — ver SkillRarity acima.
  rarity: SkillRarity;
  // Classes em que essa habilidade funciona a 100% do poder (v0.6,
  // parte 10) — fora dessas, 50% (ver getSkillPowerMultiplier.ts).
  // Aventureiro não entra nessa lista: ele tem a própria regra (só
  // habilidade "comum", sempre a 70%, não importa a lista).
  compatibleClasses: string[];
  // Preparação (telegraph) antes de SAIR de verdade — vale pros DOIS
  // lados. MONSTRO (enemySkillAI.ts): sem isso usa um padrão (ver
  // DEFAULT_TELEGRAPH_MS), dando tempo do player reagir. PLAYER
  // (skillCast.ts): sem isso a habilidade sai na hora; com isso ele
  // "carrega" por esse tempo parado (sair do lugar cancela), com aviso no
  // canvas, e só então sai.
  telegraphMs?: number;
  // Explosão no ponto de impacto (v0.6) — chave de SKILL_SPRITES (kind
  // "effect"), tocada uma vez quando o PROJÉTIL desta habilidade acerta
  // alguém ou bate na parede. Só visual; sem isso o projétil some quieto.
  impactSpriteKey?: string;
  // Bônus de PASSIVA (v0.6) — presente só nas habilidades passivas
  // (category "passiva"): vale enquanto equipada num slot passivo, escala
  // linear com o nível dela. Ativa não tem isso. Passiva ignora os campos
  // de uso (damage, cooldownMs, range...) — ficam zerados.
  passive?: SkillPassiveBonus;
};

// Bônus POR NÍVEL de uma passiva (soma, não multiplica). Cada campo novo
// aqui precisa de uma linha em passiveBonuses.ts (getPassiveBonuses /
// applyPassiveBonuses / describePassiveBonus).
export type SkillPassiveBonus = {
  // Pontos de chance de crítico por nível (0.05 = +5%).
  critChancePerLevel?: number;
  // Soma no multiplicador de dano crítico por nível (0.02 = 1.50 → 1.52).
  critDamagePerLevel?: number;
};
