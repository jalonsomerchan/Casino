import { type Props, Cards, Pick, Table } from "../../components/Table";
import { total, names } from "./engine";
import { run } from "./engine";
export default function Game(p: Props) {
  const { s } = p;
  const play = (a: string) => p.go(a, run);
  const choose = (i: number) => play("choose" + i);
  return (
    <Table
      p={p}
      help="Gana el más cercano a 9. Figuras y 10 valen cero, as uno. Solo cuenta la unidad. Natural 8/9 detiene el reparto. Jugador roba hasta 5. Banca roba hasta 5 si el jugador se planta, o según la tercera carta. Jugador paga 1:1, banca 0,95:1 y empate 8:1. En empate se devuelven las demás apuestas."
      actions={<button onClick={() => play("deal")}>Repartir</button>}
    >
      {[s.cards, s.house].map((h, i) => (
        <div key={i}>
          <label>
            {names[i]} · {total(h)}
          </label>
          <Cards list={h.length ? h : [-1, -1]} />
        </div>
      ))}
      <Pick items={names} value={s.choice} set={choose} />
    </Table>
  );
}
