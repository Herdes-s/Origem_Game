import type { GameKeys } from "../../types/game";
import type { PlayerSkills } from "../../entities/player/playerSkills";
import { ACTIVE_SKILL_SLOT_COUNT } from "../../entities/player/playerSkills";
import { getSkillDefinition } from "../../entities/skills/skillRegistry";
import { SKILL_RARITY_COLOR } from "../../entities/skills/skillRarity";
import { getEffectiveCooldownMs } from "../../entities/skills/skillProgression";
import SkillCooldownShade from "../SkillCooldownShade";
import { AFFINITY_LABEL, type PrimaryElement } from "../../entities/affinity/affinity";
import { METER_COLOR } from "../../entities/effects/elementMeter";
import Joystick from "../Joystick";
import styles from "./ControlGame.module.scss";

type Props = {
  keysRef: React.RefObject<GameKeys>;
  skills: PlayerSkills;
  unlockedActiveSlots: number;
  // Habilidade de longo alcance armada esperando o toque de mira no
  // cenário — só pra destacar o botão dela (igual ao SkillBarHud).
  aimingSkillId: string | null;
  onActivate: (skillId: string) => void;
  // Cooldowns por habilidade (ver SkillCooldownShade) — pra sombra no botão.
  cooldownsRef: React.RefObject<Record<string, number>>;
  // Seletor de elemento (parte 14): elemento em uso e a troca (tecla B no PC).
  activeElement: PrimaryElement;
  onCycleElement: () => void;
  // Conflito de elementos (parte 16): equipamento de elemento oposto ao em uso —
  // o botão mostra um aviso (a habilidade elementar causa 50% do dano).
  elementConflict: boolean;
  // Troca de flecha do ARCO (parte 19): o botão só aparece com o arco equipado
  // (tecla V no PC).
  bowEquipped: boolean;
  arrowType: "fisica" | "magica";
  arrowSwitching: boolean;
  onToggleArrow: () => void;
};

const ATTACK_KEY = " ";

// Posição do botão do seletor de elemento, no mesmo esquema do SKILL_POS ([dx, up]
// a partir do centro do botão de ataque): à esquerda e um pouco ABAIXO do ataque,
// fora do leque dos slots 1-6. Os botões têm 46 px, então os CENTROS precisam ficar
// a mais de 46 px um do outro (e o do ataque, de raio 42, a mais de 65 px): a
// primeira posição, [-108, -36], ficava a 45,6 px do slot 1 e encostava nele.
// Conferido por conta em todos os pares (menor folga: 8 px).
const ELEMENT_BTN_POS: [number, number] = [-136, -36];
// Botão de troca de flecha (parte 19): mais à esquerda, na mesma altura do seletor.
const ARROW_BTN_POS: [number, number] = [-190, -36];

// Posição de cada botão de habilidade (slot 1..6) em PX relativos ao
// CENTRO do botão de ataque: [dx, up] — dx negativo = pra esquerda, up
// positivo = pra cima. A posição é FIXA por slot (o slot 3 fica sempre no
// mesmo lugar, tenha o 1 e o 2 equipados ou não), assim dá pra decorar.
// Leque em dois anéis (slots 1-3 perto, 4-6 mais longe). O mobile é só em
// paisagem (RotateDeviceOverlay cobre o retrato), então só existe esse
// layout.
const SKILL_POS: [number, number][] = [
  [-80, 0],
  [-57, 57],
  [0, 80],
  [-127, 46],
  [-77, 111],
  [0, 135],
];

function ControlGame({
  keysRef,
  skills,
  unlockedActiveSlots,
  aimingSkillId,
  onActivate,
  cooldownsRef,
  activeElement,
  onCycleElement,
  elementConflict,
  bowEquipped,
  arrowType,
  arrowSwitching,
  onToggleArrow,
}: Props) {
  const handlePress = (key: string) => {
    keysRef.current[key] = true;
  };
  const handleRelease = (key: string) => {
    keysRef.current[key] = false;
  };

  // Reforço via JS pro bloqueio do menu de contexto nativo — o CSS
  // (-webkit-touch-callout etc.) já cobre a maioria dos casos, isso é
  // rede de segurança pros navegadores que ainda deixam passar.
  const preventContextMenu = (e: React.SyntheticEvent) => e.preventDefault();

  return (
    <div className={styles.controls_wrapper}>
      {/* Joystick — esquerda (era a cruz direcional) */}
      <div className={styles.joystick}>
        <Joystick keysRef={keysRef} />
      </div>

      {/* Botão de ataque — direita */}
      <div className={styles.action_buttons}>
        {/* Habilidades ativas em volta do botão de ataque — só as
            destravadas e com habilidade equipada. Dispara no toque (pointer
            down), igual aos outros botões, pra responder na hora. */}
        {Array.from({ length: ACTIVE_SKILL_SLOT_COUNT }).map((_, i) => {
          if (i >= unlockedActiveSlots) return null;
          const skillId = skills.active[i];
          const def = skillId ? getSkillDefinition(skillId) : undefined;
          if (!def) return null;
          const isAiming = aimingSkillId === def.id;
          const [dx, up] = SKILL_POS[i];

          return (
            <button
              key={i}
              type="button"
              className={`${styles.skill_btn} ${isAiming ? styles.skill_btn_aiming : ""}`}
              style={
                {
                  "--dx": `${dx}px`,
                  "--up": `${up}px`,
                  ...(isAiming
                    ? {}
                    : { borderColor: SKILL_RARITY_COLOR[def.rarity] }),
                } as React.CSSProperties
              }
              onPointerDown={() => onActivate(def.id)}
              onContextMenu={preventContextMenu}
              title={def.name}
            >
              {def.iconSrc ? (
                <img
                  src={def.iconSrc}
                  alt={def.name}
                  className={styles.skill_icon_img}
                />
              ) : (
                <span
                  className={styles.skill_icon}
                  style={{ background: def.color }}
                >
                  {def.name.charAt(0)}
                </span>
              )}
              <SkillCooldownShade
                skillId={def.id}
                cooldownMs={getEffectiveCooldownMs(
                  def,
                  skills.learned[def.id]?.level ?? 1,
                )}
                cooldownsRef={cooldownsRef}
              />
              <span className={styles.skill_hotkey}>{i + 1}</span>
            </button>
          );
        })}
        {/* Seletor de elemento: cada toque passa pro próximo elemento com mais
            de 10% de afinidade. Troca instantânea, sem recarga. */}
        <button
          type="button"
          className={styles.skill_btn}
          style={
            {
              "--dx": `${ELEMENT_BTN_POS[0]}px`,
              "--up": `${ELEMENT_BTN_POS[1]}px`,
              borderColor: elementConflict ? "#f59e0b" : METER_COLOR[activeElement],
              boxShadow: elementConflict
                ? "0 0 10px #f59e0bcc"
                : `0 0 8px ${METER_COLOR[activeElement]}99`,
            } as React.CSSProperties
          }
          onPointerDown={onCycleElement}
          onContextMenu={preventContextMenu}
          title={
            elementConflict
              ? `Elemento: ${AFFINITY_LABEL[activeElement]} (B) — CONFLITO com o equipamento: habilidades elementares causam 50% do dano`
              : `Elemento: ${AFFINITY_LABEL[activeElement]} (B)`
          }
        >
          {elementConflict && <span className={styles.element_conflict}>!</span>}
          <img
            src={`/assets/skills/icons/elemento_${activeElement}.png`}
            alt={AFFINITY_LABEL[activeElement]}
            className={styles.skill_icon_img}
          />
          <span className={styles.skill_hotkey}>B</span>
        </button>
        {/* Troca de flecha (parte 19): só com o arco equipado. Leva 1 s e é
            cancelada se o jogador levar dano. */}
        {bowEquipped && (
          <button
            type="button"
            className={styles.skill_btn}
            style={
              {
                "--dx": `${ARROW_BTN_POS[0]}px`,
                "--up": `${ARROW_BTN_POS[1]}px`,
                borderColor:
                  arrowType === "magica" ? METER_COLOR[activeElement] : "#fcd34d",
                boxShadow: `0 0 8px ${
                  arrowType === "magica" ? METER_COLOR[activeElement] : "#fcd34d"
                }99`,
                opacity: arrowSwitching ? 0.55 : 1,
              } as React.CSSProperties
            }
            onPointerDown={onToggleArrow}
            onContextMenu={preventContextMenu}
            title={`Flecha ${arrowType === "magica" ? "mágica" : "física"} (V) — toque pra trocar (1 s)`}
          >
            <img
              src={`/assets/skills/icons/flecha_${arrowType === "magica" ? "magica" : "fisica"}.png`}
              alt={arrowType === "magica" ? "Flecha mágica" : "Flecha física"}
              className={styles.skill_icon_img}
            />
            <span className={styles.skill_hotkey}>V</span>
          </button>
        )}
        <button
          className={styles.attack_btn}
          onPointerDown={() => handlePress(ATTACK_KEY)}
          onPointerUp={() => handleRelease(ATTACK_KEY)}
          onPointerLeave={() => handleRelease(ATTACK_KEY)}
          onContextMenu={preventContextMenu}
        >
          <img
            src="/assets/icons/atacar.png"
            alt="Atacar"
            className={styles.attack_icon}
          />
        </button>
      </div>
    </div>
  );
}

export default ControlGame;
