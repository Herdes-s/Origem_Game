// Habilidade (v0.6, parte 4 — motor básico) — só o necessário pra validar
// o pipeline completo: requisito de nível, cooldown e dano num alvo. O
// resto do que já foi decidido em conversa (elemento, categoria de arma
// exigida, projétil de longo alcance, raridade, XP própria, requisito de
// classe...) entra nas próximas partes, quando cada peça tiver algo de
// verdade pra usar — não faz sentido criar o campo antes da mecânica que
// o lê existir.
// "passiva" = habilidade que não se usa: só vale equipada num slot passivo
// (ver SkillDefinition.passive e passiveBonuses.ts).
export type SkillCategory =
  | "cortante"
  | "impacto"
  | "penetrante"
  | "magia"
  // Parte 20: habilidades do ARQUEIRO. Exigem o ARCO equipado (como as de magia
  // não exigem arma, as de projétil exigem o arco). A "build" é o tipo de flecha
  // em uso no momento do disparo: FÍSICA gera Exaustão (como o Guerreiro, sem
  // mana, dano de FOR); MÁGICA gasta mana, usa INT × 0,9 e leva o elemento do jogador.
  | "projetil"
  | "passiva";

// Ver campo `range` mais abaixo.
export type SkillRange = "curto" | "longo";

// Elemento (v0.6, parte 9) — nem toda habilidade tem um (fica
// `undefined`). Hoje só alimenta o backfire de habilidade em nível
// baixo (ver activateSkill.ts + entities/effects/elementEffects.ts);
// gelo entra depois como variante de água, como decidido.
export type SkillElement =
  | "agua"
  | "fogo"
  | "terra"
  | "vento"
  | "luz"
  | "trevas";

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
  // Dano FIXO — hoje só do MONSTRO (enemySkillAI.ts lê isto; vira % do dano
  // do monstro na parte 9). O PLAYER usa damagePercent abaixo; sem ele (só
  // habilidade de teste/legada) cai neste valor fixo.
  damage: number;
  // Dano do PLAYER como % de (dano do jogador + dano da arma na mão) —
  // fórmula do doc "Sistema de Combate" (120 = 120%). Depois vêm o poder da
  // classe (Aventureiro 70%), a INT (só magia), os efeitos (fraqueza) e, no
  // acerto, o crítico e a defesa do inimigo. Ver activateSkill.ts.
  damagePercent?: number;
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
  // Elemento do JOGADOR (v0.6, parte 14): habilidade COMUM cujo elemento muda
  // conforme o elemento que o jogador escolheu no seletor (Bola Elemental; nas
  // próximas partes as habilidades do Guerreiro). `element` vira só o padrão
  // (quando nada foi escolhido). As RARAS (Bola de Luz, Área de Trevas) NÃO usam
  // isto: o elemento delas é fixo.
  elementFollowsPlayer?: boolean;
  // Sprites por elemento (só com elementFollowsPlayer): o projétil/golpe e a
  // explosão no impacto de cada elemento. Falta o elemento = cai em
  // spriteKey/impactSpriteKey.
  elementSprites?: Partial<
    Record<SkillElement, { spriteKey: string; impactSpriteKey?: string }>
  >;
  // Eixo Luz/Trevas (v0.6, parte 17): as duas raras do Mago (Bola de Luz, Área de
  // Trevas — `element` luz/trevas). Só saem com 30% ou mais de afinidade com o
  // elemento, o dano vai de ×1,0 a ×1,3 conforme a afinidade e cada uso desloca
  // o eixo 5 pontos pro lado dela (ver affinity/lightAxis.ts).
  usesLightAxis?: boolean;
  // Crítico GARANTIDO no disparo (parte 20, Tiro Certeiro): o crítico é rolado
  // com 100% de chance (o multiplicador de dano crítico do jogador continua o dele).
  guaranteedCrit?: boolean;
  // SALTO (parte 20b, Recuo): habilidade de movimento que leva o player pra TRÁS
  // (oposto a onde ele olha) até `dashMeters` metros (1 m = 32 px, ver PX_PER_METER;
  // 1 tile = 2 m), parando na primeira parede. Não precisa de alvo nem causa dano.
  dashMeters?: number;
  // Encurta a RECARGA das flechas em andamento do arco (parte 20b): ms tirados
  // do que falta (se estiver recarregando).
  reloadSkipMs?: number;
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
  // Forma do golpe de CURTO alcance (v0.6, parte 3 do sistema de combate).
  // Omitido = o de sempre: um alvo só, o inimigo vivo mais próximo dentro de
  // `rangeDistance` (sem depender da direção). "arc" = TODOS os inimigos num
  // arco à frente (abertura `arcDegrees`, raio `rangeDistance`). "line" =
  // TODOS os inimigos numa faixa à frente (comprimento `rangeDistance`,
  // largura `lineWidth`) — é o "atravessa alvos em linha". Arco e linha
  // dependem da direção em que o player olha e só saem se houver pelo menos
  // um alvo na forma (sem alvo não gasta cooldown, igual ao golpe de um alvo).
  areaShape?: "arc" | "line";
  arcDegrees?: number; // abertura total do arco, em graus — só "arc" (padrão 120)
  lineWidth?: number; // largura da faixa, em TILES — só "line" (padrão 1)
  // Explosão (v0.6, parte 3) — só LONGO alcance: raio em TILES da área
  // atingida quando o projétil acerta alguém OU bate na parede (não ao
  // esgotar o alcance). Todos os inimigos na área levam o dano. Omitido = o
  // projétil só acerta quem ele toca, como sempre foi.
  explosionRadius?: number;
  // ZONA no chão (v0.6, parte 8) — só LONGO alcance, no lugar do projétil:
  // abre uma área que dá `damagePercent` a CADA tick em quem estiver dentro,
  // por `durationMs` (ver skills/skillZone.ts). `radius` em TILES, `tickMs`
  // entre ticks, `visionMultiplier` = quanto sobra da visão dos inimigos
  // dentro (0.4 = 40%). O centro é o ponto mirado (limitado ao alcance).
  zone?: {
    radius: number;
    durationMs: number;
    tickMs: number;
    visionMultiplier?: number;
    // O orbe que VOA do player até o ponto antes de a zona abrir (v0.6, parte
    // 10): chave de SKILL_SPRITES (kind "projectile") e a velocidade em px por
    // ms. Sem isso a zona abre na hora, sem lançamento.
    orbSpriteKey?: string;
    orbSpeed?: number;
  };
  // Medidor de elemento (v0.6, parte 5) — quanto ESTA habilidade soma ao
  // medidor do `element` dela a cada uso (Bola de Água = 15). Junto com o
  // `element`, usar a habilidade também aplica o efeito POSITIVO do elemento
  // (4 s). Ao chegar em 100 o efeito negativo entra (ver
  // effects/elementMeter.ts). Omitido = a habilidade não mexe em medidor.
  meterGain?: number;
  // Exaustão (v0.6, parte 7) — quanto ESTA habilidade FÍSICA soma ao medidor de
  // Exaustão a cada uso (Corte 20, Perfuração 30, Impacto 35). Em 100 entra o
  // efeito Exaustão (−FOR/−DES até o medidor baixar de 50). Independe do
  // elemento (habilidade física não tem). Omitido = não cansa.
  exhaustionGain?: number;
  // Atordoamento (v0.6, parte 3) — ms que o inimigo atingido (e vivo) fica
  // parado, sem atacar nem usar habilidade (ver combat/stun.ts). Vale pro
  // corpo a corpo e pro projétil. Omitido = não atordoa.
  stunMs?: number;
  // Pausa a Regeneração do monstro atingido por esse tempo em ms (v0.6, parte
  // 9): o Impacto pausa a cura do Slime por 3 s (ver enemyPassives.ts).
  // Omitido = não pausa.
  pausesRegenMs?: number;
  // HABILIDADE DE MONSTRO (v0.6, parte 9b) — campos que só enemySkillAI.ts lê.
  // monsterOnly: o player não aprende (sem livro, ver items/definitions/
  // livros.ts). monsterDamagePercent: dano de CADA golpe como % do dano do
  // próprio monstro (50 = 50%), no lugar do `damage` fixo. comboHits: quantos
  // golpes a habilidade dá em sequência (omitido = 1), um a cada
  // comboIntervalMs. appliesPlayerEffectOnLastHit: id do efeito que o ÚLTIMO
  // golpe aplica no player (sangramento).
  monsterOnly?: boolean;
  // VERSÃO DO PLAYER das habilidades de monstro (parte 10) — o player aprende
  // por livro e usa com a fórmula dele (damagePercent). Combate: SANGRAMENTO NO
  // INIMIGO — o último golpe de cada alvo o faz perder pctPerSecond% da vida
  // MÁXIMA dele por segundo durante durationMs (ignora defesa; ver
  // combat/enemyBleed.ts).
  appliesEnemyBleedOnLastHit?: { pctPerSecond: number; durationMs: number };
  // Osso Arremessado: o inimigo ATINGIDO fica "cego" por esse tempo em ms
  // (visão de perseguição reduzida, o mesmo efeito que a Área de Trevas dá).
  blindsEnemyMs?: number;
  monsterDamagePercent?: number;
  comboHits?: number;
  comboIntervalMs?: number;
  appliesPlayerEffectOnLastHit?: string;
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

// Evento que faz uma passiva ganhar XP (v0.6) — passiva não é "usada",
// então cada uma declara o que conta como uso. Quem dispara cada evento:
//  - "crit": ataque normal do player que deu crítico num inimigo
//  - "kill": inimigo derrotado (pelo ataque ou por habilidade)
//  - "dodge": o player esquivou de um golpe físico de inimigo (Astúcia, parte 10)
//  - "damage_taken": o player levou dano de inimigo (contato, projétil ou
//    habilidade) — no máximo 1 vez por frame; dano de efeito (queimadura)
//    não conta
// Evento novo = um valor aqui + quem dispara (ver passiveXp.ts).
export type PassiveXpTrigger = "crit" | "kill" | "damage_taken" | "dodge";

// Config de uma PASSIVA: bônus POR NÍVEL + o que a faz ganhar XP. Cada
// campo de bônus novo precisa de uma linha em passiveBonuses.ts
// (getPassiveBonuses / applyPassiveBonuses / describePassiveBonus).
export type SkillPassiveBonus = {
  // O que dá XP pra esta passiva. Sem isso, o padrão é "kill".
  xpTrigger?: PassiveXpTrigger;
  // Bônus de chance de crítico por nível, RELATIVO ao crítico base (ver
  // entities/combat/critBonus.ts): 0.05 = +5% DA chance base por nível
  // (base 10% → 10,5% no nível 1), não +5 pontos.
  critChancePerLevel?: number;
  // Idem pro multiplicador de dano crítico: 0.02 = +2% do multiplicador
  // base por nível (1.5 → 1.53 no nível 1).
  critDamagePerLevel?: number;
  // PASSIVAS DO PLAYER vindas dos monstros (parte 10) — valores ABSOLUTOS (não
  // por nível); o nível só rende XP/ponto por enquanto. Ver passiveBonuses.ts e
  // gameLoopSteps.ts → tickPlayerPassives.
  // Regeneração: cura % da vida máxima por segundo (2 = 2%/s); pausa enquanto
  // houver queimadura.
  regenPctPerSecond?: number;
  // Astúcia: chance (0.15 = 15%) de esquivar de golpe FÍSICO DIRETO de inimigo
  // (contato e habilidade de corpo a corpo; projétil e magia não).
  dodgeChance?: number;
  // Divisão: ao cair a esta fração da vida (0.5 = 50%) entra o efeito
  // "dividido" (uma vez por combate).
  splitBelowHpFraction?: number;
  // Reconstrução: ao morrer, em vez disso fica reviveDelayMs imóvel e
  // invulnerável e volta com reviveHpFraction da vida máxima (uma vez por vida).
  reviveHpFraction?: number;
  reviveDelayMs?: number;
};
