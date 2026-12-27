import { type Props, Cards, Table } from "../../components/Table";
import { run } from "./engine";
export default function Game(p: Props) {
  const { s } = p;
  const play = (a: string) => p.go(a, run);
  return (
    <Table
      p={p}
      help="El as es alto. Acierto paga 1:1. Empate devuelve la apuesta y conserva la racha. Una baraja sin reposición."
      actions={
        s.pile.length ? (
          <>
            <button onClick={() => play("up")}>↑ Mayor</button>
            <button onClick={() => play("down")}>↓ Menor</button>
          </>
        ) : (
          <button onClick={() => play("new")}>Mostrar carta</button>
        )
      }
    >
      <label>Racha · {s.streak}</label>
      <div className="mini">
        <Cards list={s.cards.slice(-6, -1)} />
      </div>
      <Cards list={[s.cards.at(-1) ?? -1]} />
    </Table>
  );
}
