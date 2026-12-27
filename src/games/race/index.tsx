import { type Props, Pick, Table } from "../../components/Table";
import { horses } from "./engine";
import Track from "./Track";
import { run } from "./engine";
export default function Game(p: Props) {
  const { s } = p;
  const play = (a: string) => p.go(a, run);
  const choose = (i: number) => play("choose" + i);
  return (
    <Table
      p={p}
      help="Cada caballo tiene una posibilidad entre seis de ganar. Los rasgos son decorativos. El ganador devuelve cinco veces la apuesta."
      actions={<button onClick={() => play("race")}>Iniciar carrera</button>}
    >
      <div className="course">
        <div className="stand" />
        <Track p={p} />
      </div>
      <Pick items={horses} value={s.choice} set={choose} />
      <label
        className={
          "raceResult" + (!p.busy && s.draw.length > 0 ? "" : " gameReserved")
        }
        aria-hidden={p.busy || !s.draw.length}
      >
        {!p.busy && s.draw.length > 0
          ? s.draw
              .map((n, i) => i + 1 + ". " + horses[n].split(" ")[0])
              .join(" · ")
          : ""}
      </label>
    </Table>
  );
}
