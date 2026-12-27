import { type Props, Pick, Table, Wheel } from "../../components/Table";
import { wheels } from "./engine";
import { run } from "./engine";
export default function Game(p: Props) {
  const { s } = p;
  const play = (a: string) => p.go(a, run);
  const choose = (i: number) => play("choose" + i);
  const w = wheels[s.choice];
  return (
    <Table
      p={p}
      help="Todos los sectores tienen la misma probabilidad. El multiplicador indica el retorno total, incluido el coste."
      actions={<button onClick={() => play("spin")}>Girar</button>}
    >
      <Pick
        items={["Clásica", "Alta varianza"]}
        value={s.choice}
        set={choose}
      />
      <Wheel
        p={p}
        items={w.map((v) => "×" + v)}
        colors={[
          "#212044",
          "#ad2659",
          "#123750",
          "#13745e",
          "#432451",
          "#b2711c",
        ]}
      />
      <label>{(100 / w.length).toFixed(2)} % por sector</label>
    </Table>
  );
}
