import type { GameKeys } from "../../types/game";
import type { PlayerSkills } from "../../entities/player/playerSkills";
import { ACTIVE_SKILL_SLOT_COUNT } from "../../entities/player/playerSkills";
import { getSkillDefinition } from "../../entities/skills/skillRegistry";
import { SKILL_RARITY_COLOR } from "../../entities/skills/skillRarity";
import SkillCooldownShade from "../SkillCooldownShade";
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
  // Efeito negativo no nível máximo travando as habilidades ativas — botões
  // apagados com cadeado por cima.
  effectLocked: boolean;
};

const DIRECTIONS: { label: string; key: string }[] = [
  { label: "▲", key: "ArrowUp" },
  { label: "◀", key: "ArrowLeft" },
  { label: "▼", key: "ArrowDown" },
  { label: "▶", key: "ArrowRight" },
];

// Tecla que o teclado usa pra atacar (ver playerMovement.ts) — o botão
// mobile aciona a MESMA tecla via keysRef em vez de mexer no attackRef
// direto, assim os dois caminhos passam pela mesma lógica (respeitando o
// cooldown derivado de DES) em vez de duplicar valores fixos aqui.
const ATTACK_KEY = " ";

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

function ControlGame({ keysRef, skills, unlockedActiveSlots, aimingSkillId, onActivate, cooldownsRef, effectLocked }: Props) {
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
      {/* Cruz direcional — esquerda */}
      <div className={styles.dpad}>
        {DIRECTIONS.map(({ label, key }) => (
          <button
            key={key}
            className={styles.btn}
            onPointerDown={() => handlePress(key)}
            onPointerUp={() => handleRelease(key)}
            onPointerLeave={() => handleRelease(key)}
            onContextMenu={preventContextMenu}
            >
            {label}
          </button>
        ))}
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
              className={`${styles.skill_btn} ${isAiming ? styles.skill_btn_aiming : ""} ${effectLocked ? styles.skill_btn_effect_locked : ""}`}
              style={
                {
                  "--dx": `${dx}px`,
                  "--up": `${up}px`,
                  ...(isAiming ? {} : { borderColor: SKILL_RARITY_COLOR[def.rarity] }),
                } as React.CSSProperties
              }
              onPointerDown={() => onActivate(def.id)}
              onContextMenu={preventContextMenu}
              title={def.name}
            >
              {def.iconSrc ? (
                <img src={def.iconSrc} alt={def.name} className={styles.skill_icon_img} />
              ) : (
                <span className={styles.skill_icon} style={{ background: def.color }}>
                  {def.name.charAt(0)}
                </span>
              )}
              <SkillCooldownShade skillId={def.id} cooldownMs={def.cooldownMs} cooldownsRef={cooldownsRef} />
              {effectLocked && <img src="/assets/icons/cadeado.png" alt="" className={styles.skill_lock_icon} />}
            </button>
          );
        })}
        <button
          className={styles.attack_btn}
          onPointerDown={() => handlePress(ATTACK_KEY)}
          onPointerUp={() => handleRelease(ATTACK_KEY)}
          onPointerLeave={() => handleRelease(ATTACK_KEY)}
          onContextMenu={preventContextMenu}
        >
          <img src="/assets/icons/atacar.png" alt="Atacar" className={styles.attack_icon} />
        </button>
      </div>
    </div>
  );
}

export default ControlGame;
