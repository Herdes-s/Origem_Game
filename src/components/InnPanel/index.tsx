import { useState } from "react";
import {
  INN_PACKAGES,
  MAX_SLEEP_HOURS,
  FULL_REST_HOURS,
  CLEAR_NEGATIVE_AFTER_HOURS,
  canSleep,
  formatDuration,
  hasInnAccess,
  innAccessRemainingMs,
  type InnPackageId,
  type InnState,
} from "../../entities/inn/inn";
import styles from "./InnPanel.module.scss";

type Props = {
  // "hospedaria" = balcão (comprar pacote); "cama" = dormir
  mode: "hospedaria" | "cama" | null;
  onClose: () => void;
  inn: InnState;
  moedas: number;
  nowMs: number; // tempo de jogo atual
  onBuy: (packageId: InnPackageId) => void;
  onSleep: (hours: number) => void;
};

// Hospedaria (v0.7): o balcão vende o acesso por dias; a cama deixa dormir de
// 1 a 12 horas, desde que haja acesso e o intervalo desde o último sono tenha
// passado. Regras em entities/inn/inn.ts.
function InnPanel({ mode, onClose, inn, moedas, nowMs, onBuy, onSleep }: Props) {
  const [hours, setHours] = useState(8);
  if (!mode) return null;

  const access = hasInnAccess(inn, nowMs);
  const check = canSleep(inn, nowMs);

  return (
    <div className={styles.backdrop} onClick={onClose}>
      <div className={`${styles.panel} panel-frame`} onClick={(e) => e.stopPropagation()}>
        <button className={styles.close_button} onClick={onClose} type="button" aria-label="Fechar">
          <img src="/assets/icons/fechar.png" alt="" className={styles.close_icon} />
        </button>

        {mode === "hospedaria" ? (
          <>
            <h2 className={styles.title}>Hospedaria</h2>
            <p className={styles.subtitle}>
              {access
                ? `Seu acesso vale por mais ${formatDuration(innAccessRemainingMs(inn, nowMs))}.`
                : inn.paidUntilMs !== null
                  ? "Seu acesso expirou. Compre um pacote para voltar a usar a cama."
                  : "Pague pelos dias de estadia para usar a cama."}
            </p>
            <p className={styles.coins}>Moedas: {moedas}</p>
            <ul className={styles.packages}>
              {INN_PACKAGES.map((pkg) => (
                <li key={pkg.id} className={styles.package}>
                  <span>
                    <strong>{pkg.label}</strong>
                    <span className={styles.price}> — {pkg.price} moedas</span>
                  </span>
                  <button type="button" className={styles.action} disabled={moedas < pkg.price} onClick={() => onBuy(pkg.id)}>
                    {access ? "Estender" : "Comprar"}
                  </button>
                </li>
              ))}
            </ul>
          </>
        ) : (
          <>
            <h2 className={styles.title}>Cama</h2>
            {!check.ok && check.reason === "sem_acesso" && (
              <p className={styles.subtitle}>Você precisa de acesso à hospedaria para dormir aqui. Fale com a hospedeira.</p>
            )}
            {!check.ok && check.reason === "descanso" && (
              <p className={styles.subtitle}>
                Você ainda não está com sono. Só dá para dormir de novo depois de ficar acordado o mesmo tempo que dormiu
                (faltam {formatDuration(check.remainingMs)}).
              </p>
            )}
            {check.ok && (
              <>
                <p className={styles.subtitle}>Quantas horas você quer dormir?</p>
                <div className={styles.stepper}>
                  <button type="button" className={styles.step} onClick={() => setHours((h) => Math.max(1, h - 1))} aria-label="Menos uma hora">
                    −
                  </button>
                  <span className={styles.hours}>{hours} h</span>
                  <button type="button" className={styles.step} onClick={() => setHours((h) => Math.min(MAX_SLEEP_HOURS, h + 1))} aria-label="Mais uma hora">
                    +
                  </button>
                </div>
                <p className={styles.hint}>
                  {hours >= FULL_REST_HOURS ? "Recupera toda a vida e a mana." : `Recupera ${Math.round((hours / FULL_REST_HOURS) * 100)}% da vida e da mana.`}
                  {hours >= CLEAR_NEGATIVE_AFTER_HOURS ? " Remove efeitos negativos." : ""} O tempo do mundo avança junto.
                </p>
                <button type="button" className={styles.action} onClick={() => onSleep(hours)}>
                  Dormir
                </button>
              </>
            )}
          </>
        )}
      </div>
    </div>
  );
}

export default InnPanel;
