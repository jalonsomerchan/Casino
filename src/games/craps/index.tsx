import { type Props, Dice, Pick, Table } from "../../components/Table";
import { names } from "./engine";
import { run } from "./engine";
export default function Game(p: Props) {
  const { s } = p;
  const play = (a: string) => p.go(a, run);
  const choose = (i: number) => play("choose" + i);
  return (
    <Table
      p={p}
      help="Pass gana con 7 u 11 y pierde con 2, 3 o 12. Otro número fija el punto, que debe repetirse antes del 7. Don’t invierte el resultado salvo 12 inicial que devuelve. Ambas pagan 1:1. Campo paga 1:1 en 3,4,9,10,11 y 2:1 en 2,12. Siete paga 4:1, craps (2,3,12) 7:1 y 11 paga 15:1. Place gana antes del 7 y paga 9:5 en 4/10, 7:5 en 5/9 y 7:6 en 6/8."
      actions={<button onClick={() => play("roll")}>Lanzar</button>}
    >
      <Dice d={s.draw.length ? s.draw : [3, 4]} busy={p.busy} />
      <h3>
        {s.point ? "Punto · " + s.point : s.active ? "En juego" : "Salida"}
      </h3>
      <div className="crapsOptions">
        <div className={s.active ? "gameReserved" : ""} aria-hidden={s.active}>
          {!s.active && <Pick items={names} value={s.choice} set={choose} />}
        </div>
        {s.active && <label>{names[s.choice]} · Apuesta en curso</label>}
      </div>
    </Table>
  );
}
