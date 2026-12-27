import { type Props, Table } from "../../components/Table";
import { table } from "./engine";
import { seq } from "../../core/engine";
import { run } from "./engine";
import { toggle } from "../../core/engine";
export default function Game(p: Props) {
  const { s } = p;
  const play = (a: string) =>
    p.go(a, (s, a, b, v) => {
      if (a !== "spin") {
        s.draw = [];
        s.msg = "";
        if (a === "clear") s.picks = [];
        else toggle(s.picks, +a, 10);
        return;
      }
      run(s, a, b, v);
    });
  return (
    <Table
      p={p}
      help="Marca de 1 a 10 números. Salen 20 sin repetición. La tabla muestra aciertos y retorno total, los demás pagan cero."
      actions={
        <>
          <button onClick={() => play("clear")}>Limpiar</button>
          <button disabled={!s.picks.length} onClick={() => play("spin")}>
            Extraer
          </button>
        </>
      }
    >
      <label>
        {s.picks.length}/10 ·{" "}
        {table[s.picks.length]
          .map((x, i) => (x ? i + " → ×" + x : ""))
          .filter(Boolean)
          .join(" · ")}
      </label>
      <div key={s.round} className="keno">
        {seq(80, 1).map((n) => (
          <button
            key={n}
            className={
              (s.picks.includes(n) ? "selected " : "") +
              (s.draw.includes(n) ? "drawn" : "")
            }
            style={{
              animationDelay: p.busy
                ? (s.draw.indexOf(n) * p.duration) / 21 + "ms"
                : "0ms",
            }}
            onClick={() => play(String(n))}
          >
            {n}
          </button>
        ))}
      </div>
    </Table>
  );
}
