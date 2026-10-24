import styles from "./LeftHudStack.module.scss";

// Coluna do canto esquerdo, logo ABAIXO do PlayerHud: o anel de efeitos
// (fileira horizontal) em cima e as missões (QuestTracker) embaixo. Uma
// coluna só (em vez de cada um com seu `position: fixed`) pra que o que
// estiver vazio não deixe buraco: sem efeito nenhum, as missões sobem.
function LeftHudStack({ children }: { children: React.ReactNode }) {
  return <div className={styles.stack}>{children}</div>;
}

export default LeftHudStack;
