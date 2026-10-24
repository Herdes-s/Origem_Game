import styles from "./RotateDeviceOverlay.module.scss";

// Aviso "gire o aparelho" — o jogo é pensado pra paisagem no mobile. A
// visibilidade é toda por CSS (tela de toque + retrato), então não gasta
// state nem listener e reage na hora ao girar. Cobre a tela inteira e
// captura o toque, então não dá pra jogar em retrato por engano.
function RotateDeviceOverlay() {
  return (
    <div className={styles.overlay} role="alert">
      <div className={styles.phone} aria-hidden="true" />
      <p className={styles.text}>Gire o aparelho para jogar</p>
    </div>
  );
}

export default RotateDeviceOverlay;
