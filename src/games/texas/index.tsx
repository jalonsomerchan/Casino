import { type Props, Cards, Pick, Table } from "../../components/Table";
import { pot } from "./engine";
import { run } from "./engine";
export default function Game(p: Props) {
  const { s, b, balance } = p;
  const play = (a: string) => p.go(a, run);
  const choose = (i: number) => play("choose" + i);
  const me = s.players[0],
    call = me ? s.high - me.paid : 0,
    can = me && !me.acted && s.players.slice(1).some((x) => !x.fold && x.left);
  return (
    <Table
      p={p}
      help="Ciega grande igual a la ficha, pequeña la mitad redondeada hacia abajo (mínimo 1). Entras con hasta 50 ciegas. Combina tus dos cartas y las cinco comunes para obtener la mejor mano de cinco. Junto a cada rival aparecen su aportación y fichas restantes. El botón D rota. Se reparten los botes por aportación, empates a partes iguales y resto por orden de asiento. La subida propuesta es la mínima."
      actions={
        s.active ? (
          <>
            <button onClick={() => play("fold")}>Retirarse</button>
            <button onClick={() => play("call")}>
              {call ? "Igualar " + Math.min(call, me.left) : "Pasar"}
            </button>
            {can && me.left > call + s.raise && (
              <button onClick={() => play("raise")}>Subir +{s.raise}</button>
            )}
            {can && me.left > call && (
              <button onClick={() => play("all")}>Todo</button>
            )}
          </>
        ) : (
          <button disabled={balance < b} onClick={() => play("deal")}>
            Repartir
          </button>
        )
      }
    >
      <div
        className={"botSettings" + (s.active ? " gameReserved" : "")}
        aria-hidden={s.active}
      >
        {!s.active && (
          <>
            <Pick
              items={["2 bots", "3 bots", "4 bots", "5 bots"]}
              value={s.choice}
              set={choose}
            />
            <Pick
              items={["Fácil", "Medio", "Difícil"]}
              value={s.option}
              set={(i) => play("opt" + i)}
            />
          </>
        )}
      </div>
      <div className="bots">
        {Array.from(
          { length: s.players.length ? s.players.length - 1 : s.choice + 2 },
          (_, i) => s.players[i + 1],
        ).map((x, i) => (
          <div key={i} style={{ opacity: x?.fold ? 0.45 : 1 }}>
            <b>{["🧔", "👩🏻", "👨🏾", "👩🏼", "👨🏻"][i]}</b>
            <div className="botInfo">
              {x && s.dealer === i + 1 ? "D " : ""}
              {x?.name ?? ["Leo", "Eva", "Max", "Luz", "Sol"][i]}
              <span>
                {x ? (x.fold ? "Fuera" : x.paid + " / " + x.left) : "Preparado"}
              </span>
            </div>
            <Cards list={!x || s.active || x.fold ? [-1, -1] : x.cards} />
          </div>
        ))}
      </div>
      <label>Bote · {pot(s)}</label>
      <Cards list={[...s.cards, ...Array(5 - s.cards.length).fill(-1)]} />
      <label>
        {s.dealer === 0 ? "D " : ""}Tú · {me?.left ?? Math.min(balance, b * 50)}{" "}
        disponibles
      </label>
      <Cards list={me?.cards ?? [-1, -1]} />
    </Table>
  );
}
