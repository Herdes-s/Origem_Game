import { CLASSES } from "../../entities/classes/classRegistry";
import styles from "./ClassChoicePanel.module.scss";

type Props = {
  open: boolean;
  onClose: () => void;
  currentClassId: string;
  onChoose: (classId: string) => void;
};

// Troca de classe (v0.6, parte 10) — aberto pelo botão "Mudar de Classe"
// perto da Hya, só depois de rank F (ver GamePage/index.tsx). Escolher
// uma classe diferente da atual perde a atual, zera nível/XP/pontos de
// habilidade DA CLASSE (não do personagem) e some com o painel — tudo
// isso é feito em GamePage → handleChooseClass, aqui só avisa qual foi
// escolhida. Simplificação assumida: isso substitui a "missão de troca"
// completa (sem etapas/diálogo própria ainda) — é a interação em si.
function ClassChoicePanel({ open, onClose, currentClassId, onChoose }: Props) {
  if (!open) return null;

  const options = Object.values(CLASSES).filter((c) => c.id !== currentClassId);

  return (
    <div className={styles.backdrop} onClick={onClose}>
      <div className={`${styles.panel} panel-frame`} onClick={(e) => e.stopPropagation()}>
        <button className={styles.close_button} onClick={onClose} type="button" aria-label="Fechar">
          <img src="/assets/icons/fechar.png" alt="" className={styles.close_icon} />
        </button>

        <h2 className={styles.title}>Trocar de Classe</h2>
        <p className={styles.warning}>
          Trocar de classe faz você perder a atual — o nível da classe (e os pontos de habilidade
          ainda não gastos) reinicia do zero. Suas habilidades aprendidas continuam, só muda o
          quanto cada uma rende.
        </p>

        <div className={styles.list}>
          {options.map((c) => (
            <div key={c.id} className={styles.card}>
              <p className={styles.name}>{c.name}</p>
              <p className={styles.description}>{c.description}</p>
              <button
                type="button"
                className={styles.choose_button}
                onClick={() => {
                  onChoose(c.id);
                  onClose();
                }}
              >
                Escolher
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default ClassChoicePanel;
