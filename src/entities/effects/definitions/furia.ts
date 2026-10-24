import type { EffectDefinition } from "../effectTypes";

// Fúria — efeito POSITIVO do núcleo de goblin (ver
// entities/effects/nucleoEffect.ts). Os bônus de dano e velocidade de
// ataque vivem na config do núcleo (NucleoTemporaryEffect); aqui é só a
// "cara" do efeito no anel. `levels` tem 1 entrada por exigência do tipo —
// a duração real é a CARGA restante do núcleo.
export const FURIA: EffectDefinition = {
  id: "furia",
  name: "Fúria",
  description: "O núcleo aumenta seu dano e sua velocidade de ataque enquanto está em combate.",
  polarity: "positive",
  color: "#f97316",
  iconSrc: "/assets/effects/icons/furia.png",
  levels: [{ durationMs: 0 }],
};
