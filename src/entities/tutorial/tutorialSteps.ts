// Mini tutorial — só toca em jogo NOVO (sem save, ver GamePage). Passos
// "informativos" (check: null) avançam só no clique; os demais exigem
// uma ação de verdade do player pra liberar o botão "Continuar" (ver
// TutorialOverlay + GamePage → tutorialStepCompleted).
export type TutorialCheck = "move" | "attack" | "collect" | "inventory" | null;

export type TutorialStep = {
  text: string;
  check: TutorialCheck;
};

export const TUTORIAL_STEPS: TutorialStep[] = [
  {
    text: 'Você abre os olhos numa caverna. Não há dor de queda, nem cansaço de viagem — só um vazio estranho, como se você tivesse acabado de... começar a existir. A única coisa que ficou foi uma voz, quase apagada: "Espero que você tenha uma vida feliz, jovem #####..."',
    check: null,
  },
  {
    text: "Use as setas do teclado (ou o direcional na tela, se estiver no celular) pra se mover.",
    check: "move",
  },
  {
    text: "Aperte espaço (ou o botão de ataque na tela) pra atacar.",
    check: "attack",
  },
  {
    text: 'Encontre um item no chão e aperte "Coletar" quando o botão aparecer.',
    check: "collect",
  },
  {
    text: "Abra seu inventário pra ver o que já tem com você.",
    check: "inventory",
  },
  {
    text: "Pronto. Agora vá em frente — a vila espera por você.",
    check: null,
  },
];
