export const PLAYER_CONFIG = {
  hpMax: 100,
  // Velocidade BASE (antes do DES): 4.5 ÷ 1.05, de modo que o DES inicial (5)
  // anda a 4.5 como sempre andou — cada ponto de DES soma 1% desta base
  // (ver SCALING.speedBonusPerDes em combat/attributeFormulas.ts).
  speed: 4.5 / 1.05,
  damage: 15, // dano base do ataque

  // Ataque
  attackDuration: 8, // frames que a hitbox fica ativa
  attackCooldown: 25, // frames entre ataques (~0.4s a 60fps)

  // Hitbox de ataque
  hitboxOffset: 12, // distância da frente do player
  hitboxW: 60, // largura da hitbox
  hitboxH: 56, // altura da hitbox

  // Raio de detecção do ataque teleguiado — ao apertar atacar, se tiver
  // um inimigo vivo dentro desse raio (mesmo se estiver de costas pra
  // ele), o player vira automaticamente pra encará-lo antes do golpe
  // (ver playerMovement.ts → findAutoTargetDirection). Não substitui o
  // hitbox acima (esse continua sendo o que realmente acerta o dano) —
  // só decide PRA ONDE o player vira antes de golpear.
  attackRadius: 70,

  // Knockback fixo aplicado ao inimigo ao ser atingido
  knockbackForce: 10, // velocidade inicial do knockback
  knockbackDecay: 0.8, // multiplicador por frame (desacelera suavemente)

  // Flash vermelho ao receber dano
  hitFlashDuration: 20, // frames de flash
};

export const PLAYER_START = {
  x: 0,
  y: 0,
};
