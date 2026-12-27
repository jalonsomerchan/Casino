import { type Props, Pick, Table } from "../../components/Table";
import { useRef } from "react";
import { ChevronDown, X } from "lucide-react";
import { machines } from "../../themes/machines";
import { wins, prizes, advancePrizes, multiplier } from "./engine";
import { seq } from "../../core/engine";
import { run } from "./engine";
export default function Game(p: Props) {
  const themes = useRef<HTMLDialogElement>(null);
  const { s } = p;
  const play = (a: string) => p.go(a, run);
  const choose = (i: number) => play("choose" + i);
  const [name, color, ...symbols] = machines[s.choice];
  const table = s.option ? prizes : advancePrizes;
  const best = s.active ? s.bet * multiplier(s.bestGrid) : 0;
  const lit = new Set(wins(s.draw).flat());
  return (
    <Table
      p={p}
      help="Cada casilla independiente tiene seis símbolos equiprobables. Tres iguales en una fila o diagonal pagan según tabla. Antes de avanzar, la probabilidad por línea es 1/36. En Avances puedes bajar un rodillo una posición dos veces en total. Las flechas muestran el próximo símbolo. Se guarda el mejor tablero completo. El retorno final depende de tus decisiones. Se suman los retornos de las cinco líneas por una sola apuesta."
      actions={
        s.active ? (
          <button onClick={() => play("collect")}>
            {best ? "Cobrar " + best : "Terminar tirada"}
          </button>
        ) : (
          <>
            <Pick
              items={["Avances", "Clásica"]}
              value={s.option}
              set={(i) => play("opt" + i)}
            />
            <button onClick={() => play("spin")}>Girar</button>
          </>
        )
      }
    >
      <div
        className={"advanceStatus" + (s.active ? "" : " slotReserved")}
        aria-hidden={!s.active}
      >
        {s.active && (
          <>
            <span>
              Avances <b>{s.nudges} / 2</b>
            </span>
            <span>
              Mejor premio <b>{p.busy ? "…" : best}</b>
            </span>
          </>
        )}
      </div>
      <dialog
        className="modal gameDialog"
        ref={themes}
        aria-label="Elegir máquina"
      >
        <button
          className="circle close"
          aria-label="Cerrar"
          onClick={() => themes.current?.close()}
        >
          <X />
        </button>
        <h2>Elegir máquina</h2>
        <div className="themes">
          {machines.map(([title], i) => (
            <button
              key={title}
              aria-pressed={i === s.choice}
              style={{
                backgroundPosition:
                  (i % 2) * 100 + "% " + (Math.floor(i / 2) * 100) / 3 + "%",
              }}
              onClick={() => {
                choose(i);
                themes.current?.close();
              }}
            >
              {title}
            </button>
          ))}
        </div>
      </dialog>
      <div
        className="machine"
        style={{
          background: "linear-gradient(145deg," + color + ",#100e21)",
          boxShadow: "0 0 42px " + color,
        }}
      >
        <h2
          style={{
            backgroundPosition:
              (s.choice % 2) * 100 +
              "% " +
              (Math.floor(s.choice / 2) * 100) / 3 +
              "%",
          }}
        >
          {s.active ? (
            name
          ) : (
            <button
              className="changeTheme"
              onClick={() => themes.current?.showModal()}
              disabled={p.busy}
              aria-label={"Cambiar máquina · " + name}
            >
              {name}
              <ChevronDown />
            </button>
          )}
        </h2>
        <div className="reels" key={s.round}>
          {seq(3).map((i) => (
            <div
              key={i + "-" + (s.moved === i ? s.nudges : 3)}
              style={{
                animation:
                  p.busy && s.moved === i
                    ? "nudge " + p.duration + "ms ease-out"
                    : p.busy && s.moved === -1
                      ? "reel " + p.duration * (0.55 + i * 0.2) + "ms ease-out"
                      : "",
              }}
            >
              {seq(9).map((j) => (
                <div
                  key={j}
                  className={!p.busy && lit.has(i + (j % 3) * 3) ? "lit" : ""}
                >
                  {symbols[s.draw[i + (j % 3) * 3] ?? (i + 2 * j) % 6]}
                </div>
              ))}
            </div>
          ))}
        </div>
        <div
          className={
            "nudgeControls" +
            (s.active && s.nudges > 0 ? "" : " slotReserved")
          }
          aria-hidden={!(s.active && s.nudges > 0)}
        >
          {s.active &&
            s.nudges > 0 &&
            seq(3).map((i) => (
              <button
                key={i}
                disabled={p.busy}
                aria-label={"Avanzar rodillo " + (i + 1)}
                onClick={() => play("move" + i)}
              >
                ↓ {symbols[s.reserve[i]]}
              </button>
            ))}
        </div>
      </div>
      <small
        className={"slotHint" + (s.active ? "" : " slotReserved")}
        aria-hidden={!s.active}
      >
        {s.active
          ? s.nudges
            ? "Toca una flecha para bajar ese símbolo."
            : "Se conserva tu mejor tablero."
          : ""}
      </small>
      <label className="slotPays">
        {symbols.map((v, i) => (
          <span key={v}>
            {v}×{table[i]}
          </span>
        ))}
      </label>
    </Table>
  );
}
