import { useEffect, useRef, useState } from "react";
import { isMuted, toggleMute } from "../../entities/audio/soundEngine";
import styles from "./GameMenu.module.scss";

type Props = {
  inventoryLabel: string;
  statusLabel: string;
  skillsLabel: string;
  // Tela cheia: o item só aparece se o navegador suporta (no iPhone não).
  fullscreenSupported: boolean;
  isFullscreen: boolean;
  onToggleFullscreen: () => void;
  onOpenInventory: () => void;
  onOpenStatus: () => void;
  onOpenSkillBook: () => void;
  onOpenBestiary: () => void;
  onResetSave: () => void;
};

// Um botão só ("Menu") que abre uma lista pequena com tudo que antes
// eram botões separados lado a lado (Inventário, Status, Mudo) — evita o
// problema de layout de empilhar botão do lado de botão conforme mais
// abas forem entrando. Mudo não abre painel nenhum: já liga/desliga na
// hora do clique e fecha o menu (é só um toggle, não uma tela).
//
// "Resetar jogo" tem um passo extra de confirmação (clicar de novo em
// até 4s) — apaga o save inteiro (entities/save/saveGame.ts →
// clearSave), então não pode ser 1 clique só por engano.
function GameMenu({ inventoryLabel, statusLabel, skillsLabel, fullscreenSupported, isFullscreen, onToggleFullscreen, onOpenInventory, onOpenStatus, onOpenSkillBook, onOpenBestiary, onResetSave }: Props) {
  const [open, setOpen] = useState(false);
  const [muted, setMuted] = useState(() => isMuted());
  const [confirmingReset, setConfirmingReset] = useState(false);
  const confirmTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (confirmTimeoutRef.current) clearTimeout(confirmTimeoutRef.current);
    };
  }, []);

  const clickAndBlur = (
    e: React.MouseEvent<HTMLButtonElement>,
    action: () => void,
  ) => {
    action();
    e.currentTarget.blur();
  };

  const handleResetClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (!confirmingReset) {
      setConfirmingReset(true);
      confirmTimeoutRef.current = setTimeout(() => setConfirmingReset(false), 4000);
      e.currentTarget.blur();
      return;
    }
    if (confirmTimeoutRef.current) clearTimeout(confirmTimeoutRef.current);
    setConfirmingReset(false);
    clickAndBlur(e, onResetSave);
  };

  return (
    <div className={styles.wrapper}>
      <button
        className={styles.toggle_button}
        onClick={(e) => clickAndBlur(e, () => setOpen((v) => !v))}
        type="button"
        aria-label={open ? "Fechar menu" : "Abrir menu"}
      >
        <img
          src={open ? "/assets/icons/fechar.png" : "/assets/icons/menu.png"}
          alt=""
          className={styles.toggle_icon}
        />
      </button>

      {open && (
        <div className={`${styles.dropdown} panel-frame-lite`}>
          <button
            className={styles.item}
            onClick={(e) => clickAndBlur(e, () => { setOpen(false); onOpenInventory(); })}
            type="button"
          >
            <img src="/assets/icons/mochila.png" alt="" className={styles.item_icon} />
            {inventoryLabel}
          </button>
          <button
            className={styles.item}
            onClick={(e) => clickAndBlur(e, () => { setOpen(false); onOpenStatus(); })}
            type="button"
          >
            <img src="/assets/icons/ficha.png" alt="" className={styles.item_icon} />
            {statusLabel}
          </button>
          <button
            className={styles.item}
            onClick={(e) => clickAndBlur(e, () => { setOpen(false); onOpenSkillBook(); })}
            type="button"
          >
            <img src="/assets/icons/pergaminho.png" alt="" className={styles.item_icon} />
            {skillsLabel}
          </button>
          <button
            className={styles.item}
            onClick={(e) => clickAndBlur(e, () => { setOpen(false); onOpenBestiary(); })}
            type="button"
          >
            <img src="/assets/icons/atacar.png" alt="" className={styles.item_icon} />
            Bestiário
          </button>
          <button
            className={styles.item}
            onClick={(e) => clickAndBlur(e, () => { setMuted(toggleMute()); setOpen(false); })}
            type="button"
          >
            <img
              src={muted ? "/assets/icons/mudo.png" : "/assets/icons/som.png"}
              alt=""
              className={styles.item_icon}
            />
            {muted ? "Ativar som" : "Desativar som"}
          </button>
          {fullscreenSupported && (
            <button
              className={styles.item}
              onClick={(e) => clickAndBlur(e, () => { onToggleFullscreen(); setOpen(false); })}
              type="button"
            >
              <svg viewBox="0 0 16 16" className={styles.item_icon} fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
                {isFullscreen ? (
                  <path d="M6 2v4H2M10 2v4h4M6 14v-4H2M10 14v-4h4" />
                ) : (
                  <path d="M2 6V2h4M14 6V2h-4M2 10v4h4M14 10v4h-4" />
                )}
              </svg>
              {isFullscreen ? "Sair da tela cheia" : "Tela cheia"}
            </button>
          )}
          <button
            className={`${styles.item} ${styles.item_danger}`}
            onClick={handleResetClick}
            type="button"
          >
            <img src="/assets/icons/resetar.png" alt="" className={styles.item_icon} />
            {confirmingReset ? "Clique de novo pra confirmar" : "Resetar jogo"}
          </button>
        </div>
      )}
    </div>
  );
}

export default GameMenu;
