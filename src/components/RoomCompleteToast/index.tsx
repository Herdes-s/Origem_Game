import styles from "./RoomCompleteToast.module.scss";

type Props = {
  roomName: string | null;
};

// Aviso curto e não-bloqueante — some sozinho (GamePage controla o
// timer, ver useEffect junto do state roomCompleteToast). Só existe
// enquanto roomName não for null.
function RoomCompleteToast({ roomName }: Props) {
  if (!roomName) return null;

  return (
    <div className={styles.wrapper}>
      <div className={`${styles.box} panel-frame-lite`}>
        <p className={styles.title}>Sala concluída</p>
        <p className={styles.room_name}>{roomName}</p>
      </div>
    </div>
  );
}

export default RoomCompleteToast;
