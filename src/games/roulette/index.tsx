import { type Props, Table, Wheel } from "../../components/Table";
import { order, bets, red, payout } from "./engine";
import { toggle } from "../../core/engine";
import { run } from "./engine";
export default function Game(p: Props) {
  const { s, b } = p;
  const play = (a: string) =>
    p.go(a, (s, a, b, v) => {
      if (a !== "spin") {
        s.draw = [];
        s.msg = "";
        if (a === "clear") s.picks = [];
        else toggle(s.picks, +a, 49);
        return;
      }
      run(s, a, b, v);
    });
  const result = !p.busy ? s.draw[0] : undefined;
  return (
    <Table
      p={p}
      help="Cada selección cuesta una ficha. Retorno total por pleno ×36, docena o columna ×3 y apuestas simples ×2. El cero solo gana en pleno. Columna 1 empieza por 1, columna 2 por 2 y columna 3 por 3."
      actions={
        <>
          <button onClick={() => play("clear")}>Limpiar</button>
          <button disabled={!s.picks.length} onClick={() => play("spin")}>
            Girar · {b * s.picks.length}
          </button>
        </>
      }
    >
      <Wheel
        p={p}
        items={order.map(String)}
        colors={order.map((n) =>
          !n ? "#17885d" : red(n) ? "#ba2036" : "#151528",
        )}
      />
      <div className="roulette">
        {bets.map((v, i) => (
          <button
            key={v}
            className={
              (s.picks.includes(i) ? "selected" : "") +
              (result === i
                ? " hitNumber"
                : result !== undefined &&
                    s.picks.includes(i) &&
                    payout(i, result)
                  ? " hitBet"
                  : "")
            }
            style={{
              background:
                i === 0
                  ? "#00774d"
                  : i === 37 || (i < 37 && red(i))
                    ? "#a71f36"
                    : i < 39
                      ? "#101521"
                      : "#15493d",
            }}
            onClick={() => play(String(i))}
          >
            {v}
          </button>
        ))}
      </div>
    </Table>
  );
}
