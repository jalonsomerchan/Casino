import { type Props, Dice, Pick, Table } from "../../components/Table";
import { useState } from "react";
import { bets, odds } from "./engine";
import { run } from "./engine";
export default function Game(p: Props) {
  const { s } = p;
  const play = (a: string) => p.go(a, run);
  const starts = [0, 3, 17, 23, bets.length];
  const [group, select] = useState(starts.findIndex((n) => n > s.choice) - 1);
  const first = starts[group];
  const options = bets.map((x, i) => x + " · " + odds[i] + ":1");

  return (
    <Table
      p={p}
      help="Pequeño 4–10 y grande 11–17 excluyen triples. Doble exige al menos dos dados iguales al elegido. Triple libre admite cualquier triple. Σ indica suma exacta. Pagos netos junto a cada opción."
      actions={<button onClick={() => play("roll")}>Lanzar</button>}
    >
      <div className={p.busy ? "cup" : ""}>
        <Dice d={s.draw.length ? s.draw : [1, 2, 3]} busy={p.busy} />
      </div>
      <label>Apuesta · {options[s.choice]}</label>
      <div className="sicTabs">
        <Pick
          items={["Básicas", "Sumas", "Dobles", "Triples"]}
          value={group}
          set={select}
        />
      </div>
      <Pick
        items={options.slice(first, starts[group + 1])}
        value={s.choice - first}
        set={(i) => play("choose" + (first + i))}
      />
    </Table>
  );
}
