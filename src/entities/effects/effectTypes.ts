// Efeito de status (v0.6, parte 7) — sistema GENÉRICO e reaproveitável:
// queimadura agora, e no futuro desidratação, cansaço, fraqueza, cegueira,
// cura, fúria etc. entram só como mais uma definição (ver
// effectRegistry.ts), sem inventar mecânica nova cada vez.
export type EffectPolarity = "positive" | "negative";

// Config de UM nível do efeito (queimadura 1, queimadura 2...). A
// quantidade de níveis É o teto do empilhamento — quem decide é a
// config do efeito (ex: queimadura de 1 a 5), como pedido.
export type EffectLevelConfig = {
  durationMs: number;
  // Dano por segundo no player (ignora defesa) — só efeito de dano
  // contínuo usa.
  damagePerSecond?: number;
  // Multiplica a velocidade de movimento (ex: 0.7 = 30% mais lento) —
  // só efeito de lentidão usa (cansaço, fraqueza).
  speedMultiplier?: number;
  // Multiplica o DANO que o player CAUSA (0.7 = causa 30% menos, 1.1 = 10%
  // a mais) — vale pro ataque normal e pras habilidades (fraqueza, ímpeto).
  // Só afeta o dano dele; o dano que ele recebe não muda. Vários efeitos
  // acumulam.
  damageMultiplier?: number;
  // Multiplica a DEFESA do player (1.15 = +15%) — firmeza. Vale no dano que
  // ele recebe dos inimigos. Vários efeitos acumulam.
  defenseMultiplier?: number;
  // Cura por segundo como % da VIDA MÁXIMA (1.25 = 1,25%/s) — renovação.
  healMaxHpPctPerSecond?: number;
  // Multiplica ATRIBUTOS PRIMÁRIOS do player (0.9 = −10%) — exaustão
  // (ver applyEffectAttributes em activeEffects.ts). Só os que estiverem aqui
  // mudam. Vários efeitos acumulam.
  // Roubo de vida: % do DANO causado que volta como vida (5 = 5%) — sombra.
  // Ver combat/lifesteal.ts. Vários efeitos somam.
  lifestealPct?: number;
  // Multiplica a VISÃO do player (raio da luz que ele carrega em mapa escuro):
  // 1.5 = +50% (clareza), 0.6 = −40% (cegueira). Ver getVisionMultiplier.
  visionMultiplier?: number;
  // Dano contínuo como % da VIDA MÁXIMA do player por segundo (1 = 1%/s) —
  // sangramento. Ignora a defesa; a ESP reduz (como o damagePerSecond).
  damageMaxHpPctPerSecond?: number;
  attributeMultipliers?: Partial<Record<"for" | "des" | "con" | "res", number>>;
  // Tingimento de tela PURAMENTE visual (cegueira, trevas) — sem efeito
  // mecânico nenhum, só desenha um overlay colorido translúcido por
  // cima de tudo.
  screenOverlay?: { color: string; alpha: number };
};

export type EffectDefinition = {
  id: string;
  name: string;
  description: string;
  polarity: EffectPolarity;
  color: string; // fundo do círculo enquanto não houver sprite própria
  iconSrc?: string; // imagem dentro do círculo (pixel art própria dele)
  levels: EffectLevelConfig[]; // índice 0 = nível 1
};

// Instância ativa no player. `level` é 1-based.
export type ActiveEffect = {
  effectId: string;
  level: number;
  remainingMs: number;
  // v0.6, parte 14b — FORÇA do efeito positivo de elemento (0 a 1): o elemento
  // secundário vale menos que o principal (ver affinity.ts, computeElementPower).
  // Escala só o BÔNUS do efeito (1 + (valor − 1) × força; a cura vezes a força).
  // Ausente = 1 (força cheia), que é o caso de todo efeito que não vem de
  // elemento do player.
  strength?: number;
  // v0.6, parte 5 — efeito SUSTENTADO: sem relógio, não expira sozinho; quem
  // o põe e o tira é o medidor de elemento (efeito negativo de excesso,
  // enquanto o medidor está sobrecarregado — ver elementMeter.ts). O
  // remainingMs dele não vale nada.
  sustained?: boolean;
  // Só preenchido nos efeitos que vêm do NÚCLEO equipado (nucleoEffect.ts —
  // montados na hora pra UI, nunca ficam em effectsRef nem no save): aí
  // `remainingMs` é a CARGA restante e `paused` diz se o núcleo está parado
  // (fora de combate). undefined = efeito normal, com duração corrida.
  paused?: boolean;
};
