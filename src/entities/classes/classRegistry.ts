import type { ClassDefinition } from "./classTypes";

// Registro de classes — mesmo padrão de itemRegistry.ts (um Record só,
// id → definição). Aventureiro é a classe universal de início: todo
// personagem nasce nela (ver playerIdentity.ts → DEFAULT_IDENTITY), e é
// pra onde qualquer save antigo sem classe nenhuma migra também (ver
// GamePage/index.tsx).
export const CLASSES: Record<string, ClassDefinition> = {
  aventureiro: {
    id: "aventureiro",
    name: "Aventureiro",
    description:
      "Classe inicial de todo personagem. Dá acesso a qualquer habilidade comum, mas só com 70% do poder dela.",
    allowedRarities: ["comum"],
  },
  // v0.6 parte 10 — classes "de verdade", conseguidas trocando na
  // guilda (ver ClassChoicePanel). Sem restrição de raridade.
  guerreiro: {
    id: "guerreiro",
    name: "Guerreiro",
    description:
      "Especialista em combate físico — cortante, impacto e penetrante a 100% do poder. Atributos recomendados: Força, Constituição e Resistência.",
  },
  mago: {
    id: "mago",
    name: "Mago",
    description:
      "Especialista em magia — habilidades de magia a 100% do poder. Atributos recomendados: Inteligência, Mana e Espírito.",
  },
  // v0.6 parte 20 — o ARQUEIRO: ataca de longe com o arco, flechas rápidas em
  // ciclos de 5 tiros (com recarga), foco em alvo único. A BUILD vem do tipo de
  // flecha: física (Destreza + Força + Espírito) ou mágica (Destreza + Inteligência
  // + Mana). Os atributos são só recomendação, qualquer um aceita pontos.
  arqueiro: {
    id: "arqueiro",
    name: "Arqueiro",
    description:
      "Ataca de longe com o arco: flechas rápidas em ciclos de 5 tiros, foco em alvo único. Habilidades de projétil a 100% do poder. A Destreza o define. Build física: Destreza, Força e Espírito. Build mágica: Destreza, Inteligência e Mana.",
  },
};

export function getClassDefinition(classId: string): ClassDefinition | undefined {
  return CLASSES[classId];
}
