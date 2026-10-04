import { useState } from "react";
import type { PlayerIdentity } from "../../entities/player/playerIdentity";
import type { PlayerProgress } from "../../entities/player/playerProgress";
import type { ClassProgress } from "../../entities/player/classProgress";
import { getClassDefinition } from "../../entities/classes/classRegistry";
import styles from "./IdentityPanel.module.scss";

type Props = {
  open: boolean;
  onClose: () => void;
  identity: PlayerIdentity;
  progress: PlayerProgress;
  classProgress: ClassProgress;
  onSave: (identity: PlayerIdentity) => void;
};

const MAX_NOME_LENGTH = 18;
const MAX_IDADE_LENGTH = 3;

// Ficha do aventureiro — aberta clicando no card do PlayerHud (retrato +
// nome, canto sup. esquerdo). Nome e Idade têm campo de texto editável;
// Raça/Nível/Classe são só leitura (ver playerIdentity.ts pro porquê).
// Mesmo padrão de open/onClose controlado de fora que StatusPanel.
function IdentityPanel({ open, onClose, identity, progress, classProgress, onSave }: Props) {
  // Rascunho local — só grava de verdade (onSave) ao clicar "Salvar",
  // pra não escrever no save a cada tecla digitada.
  const [draftNome, setDraftNome] = useState(identity.nome);
  const [draftIdade, setDraftIdade] = useState(identity.idade);

  // Resincroniza o rascunho sempre que o painel REABRE — sem isso,
  // reabrir depois de fechar sem salvar mostraria o rascunho velho, não
  // o valor salvo de verdade. Ajuste de state durante o render (não
  // useEffect): é o padrão recomendado pelo React pra "resetar state
  // quando uma prop muda" — evita o re-render em cascata de um efeito
  // chamando setState (ver aviso do eslint-plugin-react-hooks).
  const [wasOpen, setWasOpen] = useState(open);
  if (open !== wasOpen) {
    setWasOpen(open);
    if (open) {
      setDraftNome(identity.nome);
      setDraftIdade(identity.idade);
    }
  }

  if (!open) return null;

  const handleSave = () => {
    onSave({ ...identity, nome: draftNome.trim(), idade: draftIdade.trim() });
  };

  return (
    <div className={styles.backdrop} onClick={onClose}>
      <div className={`${styles.panel} panel-frame`} onClick={(e) => e.stopPropagation()}>
        <button className={styles.close_button} onClick={onClose} type="button" aria-label="Fechar">
          <img src="/assets/icons/fechar.png" alt="" className={styles.close_icon} />
        </button>

        <h2 className={styles.title}>Ficha de Aventureiro</h2>

        <div className={styles.field}>
          <label className={styles.label} htmlFor="identity-nome">Nome</label>
          <input
            id="identity-nome"
            className={styles.input}
            value={draftNome}
            onChange={(e) => setDraftNome(e.target.value.slice(0, MAX_NOME_LENGTH))}
            placeholder="Sem nome"
            maxLength={MAX_NOME_LENGTH}
          />
        </div>

        <div className={styles.field}>
          <label className={styles.label} htmlFor="identity-idade">Idade</label>
          <input
            id="identity-idade"
            className={styles.input}
            value={draftIdade}
            onChange={(e) => setDraftIdade(e.target.value.replace(/\D/g, "").slice(0, MAX_IDADE_LENGTH))}
            placeholder="?"
            inputMode="numeric"
          />
        </div>

        <div className={styles.readonly_row}>
          <span className={styles.label}>Raça</span>
          <strong>{identity.raca}</strong>
        </div>

        <div className={styles.readonly_row}>
          <span className={styles.label}>Nível</span>
          <strong>{progress.level}</strong>
        </div>

        <div className={styles.readonly_row}>
          <span className={styles.label}>Classe</span>
          <strong>
            {getClassDefinition(identity.classe)?.name ?? identity.classe} (nível {classProgress.level})
          </strong>
        </div>

        <div className={styles.readonly_row}>
          <span className={styles.label}>Rank</span>
          <strong>{identity.rank ?? "Não verificado"}</strong>
        </div>

        <button className={styles.save_button} onClick={handleSave} type="button">
          Salvar
        </button>
      </div>
    </div>
  );
}

export default IdentityPanel;
