import { type Props, Pick, Table } from "../../components/Table";
import { seq } from "../../core/engine";
import { run } from "./engine";
export default function Game(p: Props) {
  const { s, b } = p;
  const play = (a: string) =>
    p.go(a, (s, a, b, v) => {
      if (a.startsWith("tab")) {
        s.turn = +a.slice(3);
        return;
      }
      run(s, a, b, v);
    });
  const t = s.tickets[s.turn];
  return (
    <Table
      p={p}
      help="Cada cartón cuesta una ficha. Se extraen hasta 90 bolas sin reposición. Una línea marcada antes o en la bola 42 devuelve una vez el coste total y el primer bingo añade ×5 hasta la bola 75, ×2 de la 76 a la 82 y cero después. En manual toca las bolas en tus cartones antes de cerrar. Alterna cartones con los números."
      actions={
        s.active ? (
          <>
            <button onClick={() => play("auto")}>
              {s.choice ? "Automático ✓" : "Manual"}
            </button>
            {!!s.choice && (
              <button onClick={() => play("batch")}>Hasta 10</button>
            )}
            <button
              onClick={() => play(s.draw.length === 90 ? "close" : "ball")}
            >
              {s.draw.length === 90 ? "Cerrar" : "Sacar bola"}
            </button>
          </>
        ) : (
          <>
            <Pick
              items={["1 cartón", "2 cartones", "3 cartones"]}
              value={s.option}
              set={(i) => play("opt" + i)}
            />
            <button onClick={() => play("deal")}>
              Jugar · {b * (1 + s.option)}
            </button>
          </>
        )
      }
    >
      <div className="drum">
        <div className="ball" key={s.draw.length}>
          {s.draw.at(-1) ?? "B"}
        </div>
      </div>
      <label>
        {s.draw.length}/90 · {s.line ? "¡Línea!" : ""}{" "}
        {s.draw.slice(-7).join(" ")}
      </label>
      <div
        className={"bingoTabs" + (t ? "" : " gameReserved")}
        aria-hidden={!t}
      >
        {t && (
          <Pick
            items={s.tickets.map(
              (x, i) =>
                "Nº " +
                (i + 1) +
                " · " +
                x.filter((n) => s.marks.includes(n)).length +
                "/15",
            )}
            value={s.turn}
            set={(i) => play("tab" + i)}
          />
        )}
      </div>
      <div className={"ticket" + (t ? "" : " gameReserved")} aria-hidden={!t}>
        {(t ?? seq(27).fill(0)).map((n, i) => (
          <button
            key={i}
            disabled={!s.active || !n}
            className={
              s.marks.includes(n)
                ? "selected"
                : s.draw.includes(n)
                  ? "ready"
                  : ""
            }
            onClick={() => play(String(n))}
          >
            {n || ""}
          </button>
        ))}
      </div>
      <div className="balls">
        {seq(90, 1).map((n) => (
          <span className={s.draw.includes(n) ? "ready" : ""} key={n}>
            {n}
          </span>
        ))}
      </div>
    </Table>
  );
}
