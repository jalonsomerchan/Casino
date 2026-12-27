import { type Props, Cards, Table } from "../../components/Table";
import { labels } from "../../core/poker";
import { prizes } from "./engine";
import { run } from "./engine";
export default function Game(p: Props) {
  const { s } = p;
  const play = (a: string) => p.go(a, run);
  return (
    <Table
      p={p}
      help="Jacks or Better. Toca para conservar cartas y cambia las demás una vez. La tabla incluye la ficha jugada. La pareja mínima es de jotas."
      actions={
        <button onClick={() => play(s.active ? "draw" : "deal")}>
          {s.active ? "Cambiar " + (5 - s.picks.length) : "Repartir"}
        </button>
      }
    >
      <div className="paytable">
        {labels.map(
          (v, i) =>
            i > 0 && (
              <div key={i}>
                {i === 1 ? "Jotas o más" : v} <b>×{prizes[i]}</b>
              </div>
            ),
        )}
      </div>
      <Cards
        list={s.cards.length ? s.cards : [-1, -1, -1, -1, -1]}
        on={s.active ? (i) => play(String(i)) : undefined}
        picks={s.picks}
      />
      <label>
        {s.active ? "Toca las cartas que quieras conservar" : "Jacks or Better"}
      </label>
    </Table>
  );
}
