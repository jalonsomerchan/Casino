import { type Props, Cards, Pick, Table } from "../../components/Table";
import { score } from "./engine";
import { rank } from "../../core/engine";
import { run } from "./engine";
export default function Game(p: Props) {
  const { s, balance } = p;
  const play = (a: string) => p.go(a, run);
  const h = s.hands[s.turn],
    more = balance >= s.bet;
  return (
    <Table
      p={p}
      help="Acércate a 21 sin pasarte. El as vale 1 u 11. Blackjack natural paga 3:2, victoria 1:1, empate devuelve. Una división del mismo rango, ases divididos reciben una carta. S17 se planta en 17 suave, H17 pide."
      actions={
        s.active ? (
          <>
            <button onClick={() => play("hit")}>Pedir</button>
            <button onClick={() => play("stand")}>Plantarse</button>
            {h.length === 2 && more && (
              <button onClick={() => play("double")}>Doblar</button>
            )}
            {h.length === 2 &&
              more &&
              s.hands.length === 1 &&
              rank(h[0]) === rank(h[1]) && (
                <button onClick={() => play("split")}>Dividir</button>
              )}
          </>
        ) : (
          <>
            <Pick
              items={["S17", "H17"]}
              value={s.option}
              set={(i) => play("opt" + i)}
            />
            <button onClick={() => play("deal")}>Repartir</button>
          </>
        )
      }
    >
      <div className="bjDealer">
        <div className="dealer" />
        <label>
          Crupier · {score(s.active ? s.house.slice(0, 1) : s.house).total}
        </label>
        <Cards list={s.house.length ? s.house : [-1, -1]} hide={s.active} />
      </div>
      <h3>Blackjack paga 3 a 2</h3>
      <div className="bjHands">
        {[s.hands[0] ?? [-1, -1], s.hands[1]].map((hand, i) => (
          <div
            key={i}
            className={"bjHand" + (hand ? "" : " gameReserved")}
            aria-hidden={!hand}
          >
            {hand && (
              <>
                <label>
                  {s.hands[i] && s.turn === i ? "▶ " : ""}
                  Tu mano {s.hands[i] ? "· " + score(hand).total : ""}
                </label>
                <Cards list={hand} />
              </>
            )}
          </div>
        ))}
      </div>
    </Table>
  );
}
