import { useState } from "react";
import { CLASSES } from "../../entities/classes/classRegistry";
import { getSkillDefinition } from "../../entities/skills/skillRegistry";
import {
  getClassChangeMission,
  getMissionTarget,
  isClassMissionComplete,
  type ClassMissionState,
} from "../../entities/quests/classChangeMission";
import styles from "./ClassChoicePanel.module.scss";

type Props = {
  open: boolean;
  onClose: () => void;
  currentClassId: string;
  // Missão de troca em andamento (ou null) — só existe UMA por vez.
  mission: ClassMissionState | null;
  // Classes cuja habilidade de recompensa já foi entregue (só vale na 1ª vez).
  claimedRewards: string[];
  onAccept: (classId: string) => void;
  onAbandon: () => void;
};

// Troca de classe por MISSÃO (v0.6, partes 2-3 do plano) — aberto pelo
// botão "Mudar de Classe" perto da Hya, só depois de rank F (ver
// GamePage/index.tsx). Escolher uma classe NÃO troca na hora: aceita a
// missão dela (entities/quests/classChangeMission.ts). A classe atual
// continua valendo até a missão ser COMPLETA e entregue na guilda (aí o
// nível da classe reinicia — GamePage → handleCompleteClassMission);
// abandonar não custa nada além do progresso da missão. Classe sem missão
// de abate (Aventureiro: entregar 2 missões do mural) também é missão.
function ClassChoicePanel({
  open,
  onClose,
  currentClassId,
  mission,
  claimedRewards,
  onAccept,
  onAbandon,
}: Props) {
  const [confirmingAbandon, setConfirmingAbandon] = useState(false);
  if (!open) return null;

  const options = Object.values(CLASSES).filter((c) => c.id !== currentClassId);
  const activeDef = mission
    ? getClassChangeMission(mission.targetClassId)
    : undefined;
  const complete = mission ? isClassMissionComplete(mission) : false;

  return (
    <div
      className={styles.backdrop}
      onClick={() => {
        setConfirmingAbandon(false);
        onClose();
      }}
    >
      <div
        className={`${styles.panel} panel-frame`}
        onClick={(e) => e.stopPropagation()}
      >
        <button
          className={styles.close_button}
          onClick={() => {
            setConfirmingAbandon(false);
            onClose();
          }}
          type="button"
          aria-label="Fechar"
        >
          <img
            src="/assets/icons/fechar.png"
            alt=""
            className={styles.close_icon}
          />
        </button>
        <div className="panel-scroll">
          <h2 className={styles.title}>Trocar de Classe</h2>
          <p className={styles.warning}>
            Cada classe tem uma missão. Você continua na classe atual até
            completar e entregar a missão; ao entregar, o nível da classe (e os
            pontos de habilidade ainda não gastos) reinicia do zero. Suas
            habilidades aprendidas continuam, só muda o quanto cada uma rende. A
            habilidade de recompensa só vem na primeira vez que você vira cada
            classe.
          </p>

          {mission && activeDef && (
            <div className={styles.active_box}>
              <p className={styles.name}>Em andamento: {activeDef.title}</p>
              <p className={styles.description}>{activeDef.description}</p>
              <p className={styles.progress}>
                {Math.min(mission.progress, getMissionTarget(activeDef))} /{" "}
                {getMissionTarget(activeDef)}
                {complete ? " — concluída! Entregue à Recepcionista." : ""}
              </p>
              {!confirmingAbandon ? (
                <button
                  type="button"
                  className={styles.abandon_button}
                  onClick={() => setConfirmingAbandon(true)}
                >
                  Abandonar missão
                </button>
              ) : (
                <div className={styles.confirm_row}>
                  <button
                    type="button"
                    className={styles.abandon_button}
                    onClick={() => {
                      setConfirmingAbandon(false);
                      onAbandon();
                    }}
                  >
                    Confirmar (perde o progresso)
                  </button>
                  <button
                    type="button"
                    className={styles.choose_button}
                    onClick={() => setConfirmingAbandon(false)}
                  >
                    Voltar
                  </button>
                </div>
              )}
            </div>
          )}

          <div className={styles.list}>
            {options.map((c) => {
              const def = getClassChangeMission(c.id);
              const isActive = mission?.targetClassId === c.id;
              return (
                <div key={c.id} className={styles.card}>
                  <p className={styles.name}>{c.name}</p>
                  <p className={styles.description}>{c.description}</p>
                  {def && (
                    <p className={styles.requirement}>
                      Missão: {def.description}
                    </p>
                  )}
                  {def?.rewardSkillId && (
                    <p className={styles.requirement}>
                      {claimedRewards.includes(c.id)
                        ? "Recompensa de habilidade: já recebida (só vale na 1ª vez)"
                        : `Recompensa: ${getSkillDefinition(def.rewardSkillId)?.name ?? "uma habilidade comum"}, já aprendida`}
                    </p>
                  )}
                  <button
                    type="button"
                    className={styles.choose_button}
                    disabled={!def || mission !== null}
                    onClick={() => {
                      onAccept(c.id);
                      onClose();
                    }}
                  >
                    {!def
                      ? "Indisponível"
                      : isActive
                        ? "Missão em andamento"
                        : mission
                          ? "Termine ou abandone a missão atual"
                          : "Aceitar missão"}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

export default ClassChoicePanel;
