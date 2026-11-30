// Sprites das habilidades (v0.6) — tabela ÚNICA: quem carrega a imagem
// (useGameSprites.ts), quem desenha (renderSkillEffects.ts /
// renderProjectiles.ts) e quem decide quando o efeito acaba
// (skillEffects.ts) leem daqui. Todos os sheets são uma TIRA HORIZONTAL
// de frames quadrados (`frameSize` px cada). Pra trocar por arte sua:
// salve um PNG com o mesmo nome e o mesmo layout (ou ajuste esta tabela).
// Os PNGs atuais saem de tools/gerar_sprites_habilidades.py.
//
// kind "effect": toca UMA vez no alvo (habilidade corpo a corpo — corte,
// impacto, estocada). kind "projectile": fica em LOOP enquanto o projétil
// voa (magia). A arte aponta pra DIREITA; `rotate` gira pra direção real.
export type SkillSpriteConfig = {
  src: string;
  frames: number;
  frameSize: number; // px de cada frame no PNG
  frameMs: number; // duração de cada frame
  drawSize: number; // tamanho desenhado no mundo, em px
  rotate: boolean;
  kind: "effect" | "projectile";
};

// Tiro BÁSICO do cajado por elemento (parte 14): reaproveita a arte do projétil
// da Bola Elemental (fx_magia_<elemento>) menor, e a explosão curta é a mesma
// da Bola Elemental menor. Só o sprite muda com o elemento escolhido — o tiro
// não aplica efeito nem mexe em medidor.
function staffShotSprite(element: string): SkillSpriteConfig {
  return {
    src: `/assets/skills/fx_magia_${element}.png`,
    frames: 4,
    frameSize: 64,
    frameMs: 80,
    drawSize: 40,
    rotate: true,
    kind: "projectile",
  };
}
function staffImpactSprite(element: string): SkillSpriteConfig {
  return {
    src: `/assets/skills/fx_explosao_${element}.png`,
    frames: 6,
    frameSize: 96,
    frameMs: 45,
    drawSize: 52,
    rotate: false,
    kind: "effect",
  };
}

export const SKILL_SPRITES: Record<string, SkillSpriteConfig> = {
  // BOLA ELEMENTAL (parte 14): projétil e explosão dos outros 3 elementos (a
  // Água é a fx_magia_agua / fx_explosao_agua de sempre). Arte gerada por
  // tools/gerar_sprites_elementos.py — pra trocar por arte sua, salve um PNG com
  // o mesmo nome e o mesmo layout (tira de 4 frames de 64 px / 6 de 96 px).
  fx_magia_fogo: {
    src: "/assets/skills/fx_magia_fogo.png",
    frames: 4,
    frameSize: 64,
    frameMs: 80,
    drawSize: 64,
    rotate: true,
    kind: "projectile",
  },
  fx_magia_terra: {
    src: "/assets/skills/fx_magia_terra.png",
    frames: 4,
    frameSize: 64,
    frameMs: 90,
    drawSize: 64,
    rotate: true,
    kind: "projectile",
  },
  fx_magia_vento: {
    src: "/assets/skills/fx_magia_vento.png",
    frames: 4,
    frameSize: 64,
    frameMs: 70,
    drawSize: 64,
    rotate: true,
    kind: "projectile",
  },
  fx_explosao_fogo: {
    src: "/assets/skills/fx_explosao_fogo.png",
    frames: 6,
    frameSize: 96,
    frameMs: 50,
    drawSize: 88,
    rotate: false,
    kind: "effect",
  },
  fx_explosao_terra: {
    src: "/assets/skills/fx_explosao_terra.png",
    frames: 6,
    frameSize: 96,
    frameMs: 55,
    drawSize: 88,
    rotate: false,
    kind: "effect",
  },
  fx_explosao_vento: {
    src: "/assets/skills/fx_explosao_vento.png",
    frames: 6,
    frameSize: 96,
    frameMs: 50,
    drawSize: 88,
    rotate: false,
    kind: "effect",
  },
  // GOLPES do Guerreiro por elemento (parte 14b): mesmo layout e tempo dos
  // neutros (fx_corte, fx_penetrante, fx_impacto) — recoloridos por elemento,
  // com partículas (tools/gerar_sprites_elementos.py).
  ...Object.fromEntries(
    (["fogo", "agua", "terra", "vento"] as const).flatMap((element) => [
      [
        `fx_corte_${element}`,
        { src: `/assets/skills/fx_corte_${element}.png`, frames: 6, frameSize: 96, frameMs: 55, drawSize: 96, rotate: true, kind: "effect" },
      ],
      [
        `fx_penetrante_${element}`,
        { src: `/assets/skills/fx_penetrante_${element}.png`, frames: 6, frameSize: 96, frameMs: 50, drawSize: 96, rotate: true, kind: "effect" },
      ],
      [
        `fx_impacto_${element}`,
        { src: `/assets/skills/fx_impacto_${element}.png`, frames: 6, frameSize: 96, frameMs: 55, drawSize: 96, rotate: false, kind: "effect" },
      ],
    ]),
  ) as Record<string, SkillSpriteConfig>,
  // FLECHA do arco (parte 18) e o impacto dela. Arte gerada por
  // tools/gerar_arte_arco.py (a flecha aponta pra DIREITA; o jogo gira).
  fx_flecha: {
    src: "/assets/skills/fx_flecha.png",
    frames: 4,
    frameSize: 64,
    frameMs: 80,
    drawSize: 48,
    rotate: true,
    kind: "projectile",
  },
  fx_impacto_flecha: {
    src: "/assets/skills/fx_impacto_flecha.png",
    frames: 6,
    frameSize: 96,
    frameMs: 40,
    drawSize: 44,
    rotate: false,
    kind: "effect",
  },
  // CHUVA DE FLECHAS e poeira do RECUO (parte 20b): 8 quadros de 125 ms (1 s, os
  // 5 ticks da zona) e a poeira do salto; arte de tools/gerar_arte_arco.py.
  fx_chuva_flechas: {
    src: "/assets/skills/fx_chuva_flechas.png",
    frames: 8,
    frameSize: 96,
    frameMs: 125,
    drawSize: 100,
    rotate: false,
    kind: "effect",
  },
  ...Object.fromEntries(
    (["fogo", "agua", "terra", "vento"] as const).map((element) => [
      `fx_chuva_flechas_${element}`,
      { src: `/assets/skills/fx_chuva_flechas_${element}.png`, frames: 8, frameSize: 96, frameMs: 125, drawSize: 100, rotate: false, kind: "effect" },
    ]),
  ) as Record<string, SkillSpriteConfig>,
  fx_recuo: {
    src: "/assets/skills/fx_recuo.png",
    frames: 6,
    frameSize: 96,
    frameMs: 55,
    drawSize: 70,
    rotate: false,
    kind: "effect",
  },
  // FLECHA MÁGICA (parte 19): a flecha do arco com a cor e a aura do elemento
  // escolhido (só o visual; tools/gerar_arte_arco.py).
  ...Object.fromEntries(
    (["fogo", "agua", "terra", "vento"] as const).map((element) => [
      `fx_flecha_${element}`,
      { src: `/assets/skills/fx_flecha_${element}.png`, frames: 4, frameSize: 64, frameMs: 80, drawSize: 48, rotate: true, kind: "projectile" },
    ]),
  ) as Record<string, SkillSpriteConfig>,
  // TIRO BÁSICO do cajado, um por elemento (ver staffShotSprite acima).
  fx_energia_cajado_fogo: staffShotSprite("fogo"),
  fx_energia_cajado_agua: staffShotSprite("agua"),
  fx_energia_cajado_terra: staffShotSprite("terra"),
  fx_energia_cajado_vento: staffShotSprite("vento"),
  fx_explosao_cajado_fogo: staffImpactSprite("fogo"),
  fx_explosao_cajado_agua: staffImpactSprite("agua"),
  fx_explosao_cajado_terra: staffImpactSprite("terra"),
  fx_explosao_cajado_vento: staffImpactSprite("vento"),
  fx_corte: {
    src: "/assets/skills/fx_corte.png",
    frames: 6,
    frameSize: 96,
    frameMs: 55,
    drawSize: 96,
    rotate: true,
    kind: "effect",
  },
  fx_impacto: {
    src: "/assets/skills/fx_impacto.png",
    frames: 6,
    frameSize: 96,
    frameMs: 55,
    drawSize: 96,
    rotate: false,
    kind: "effect",
  },
  fx_penetrante: {
    src: "/assets/skills/fx_penetrante.png",
    frames: 6,
    frameSize: 96,
    frameMs: 50,
    drawSize: 96,
    rotate: true,
    kind: "effect",
  },
  fx_magia_agua: {
    src: "/assets/skills/fx_magia_agua.png",
    frames: 4,
    frameSize: 64,
    frameMs: 90,
    drawSize: 64,
    rotate: true,
    kind: "projectile",
  },
  fx_magia_luz: {
    src: "/assets/skills/fx_magia_luz.png",
    frames: 4,
    frameSize: 64,
    frameMs: 70,
    drawSize: 64,
    rotate: true,
    kind: "projectile",
  },
  // Explosão no ponto de impacto de projétil (v0.6) — toca UMA vez quando o
  // projétil acerta alguém ou bate na parede (ver updateProjectiles.ts e
  // SkillDefinition.impactSpriteKey). Só visual.
  fx_explosao_agua: {
    src: "/assets/skills/fx_explosao_agua.png",
    frames: 6,
    frameSize: 96,
    frameMs: 50,
    drawSize: 88,
    rotate: false,
    kind: "effect",
  },
  fx_explosao_luz: {
    src: "/assets/skills/fx_explosao_luz.png",
    frames: 6,
    frameSize: 96,
    frameMs: 50,
    drawSize: 88,
    rotate: false,
    kind: "effect",
  },
  // CAJADO (v0.6): bola de energia do ataque básico (projétil pequeno, em
  // loop) e a explosão curta quando acerta — ver entities/items/staff.ts.
  fx_energia_cajado: {
    src: "/assets/skills/fx_energia_cajado.png",
    frames: 4,
    frameSize: 64,
    frameMs: 80,
    drawSize: 40,
    rotate: true,
    kind: "projectile",
  },
  // OSSO ARREMESSADO (Esqueleto, e o player que aprender o livro) e ÁREA DE
  // TREVAS (orbe que voa até o ponto e o clarão ao abrir a zona) — arte nova,
  // tools/gerar_sprites_combate.py.
  fx_osso: {
    src: "/assets/skills/fx_osso.png",
    frames: 4,
    frameSize: 64,
    frameMs: 70,
    drawSize: 46,
    rotate: true,
    kind: "projectile",
  },
  fx_impacto_osso: {
    src: "/assets/skills/fx_impacto_osso.png",
    frames: 6,
    frameSize: 96,
    frameMs: 50,
    drawSize: 72,
    rotate: false,
    kind: "effect",
  },
  fx_magia_trevas: {
    src: "/assets/skills/fx_magia_trevas.png",
    frames: 4,
    frameSize: 64,
    frameMs: 80,
    drawSize: 64,
    rotate: true,
    kind: "projectile",
  },
  fx_explosao_trevas: {
    src: "/assets/skills/fx_explosao_trevas.png",
    frames: 6,
    frameSize: 96,
    frameMs: 70,
    drawSize: 130,
    rotate: false,
    kind: "effect",
  },
  fx_explosao_energia: {
    src: "/assets/skills/fx_explosao_energia.png",
    frames: 6,
    frameSize: 96,
    frameMs: 45,
    drawSize: 52,
    rotate: false,
    kind: "effect",
  },
};
