import { Trophy, Landmark, Minus, TrendingDown } from "lucide-react";
import { fmt } from "../core/store";
import type { State } from "../core/engine";

export function Outcome({
  s,
  game,
  flash,
}: {
  s: State;
  game: number;
  flash: boolean;
}) {
  const net = Math.round((s.win - s.cost) * 100) / 100;
  const badge = net > 0 ? "positive" : net < 0 ? "negative" : "neutral";
  const bank = game === 0 || game === 1;
  const title =
    net > 0
      ? "¡Has ganado!"
      : net === 0
        ? "Sin cambio"
        : bank
          ? "Gana la banca"
          : "Has perdido";
  const headline =
    game === 1
      ? s.msg
      : game === 5
        ? s.msg === "Empate"
          ? "Empate"
          : "Gana " + (s.msg === "Banca" ? "la banca" : "el jugador")
        : game === 3
          ? s.msg
          : title;
  const Icon =
    net > 0 ? Trophy : net === 0 ? Minus : bank ? Landmark : TrendingDown;
  const amount = (net > 0 ? "+" : "") + fmt(net) + " fichas";
  return (
    <>
      {flash && (
        <div aria-hidden className={"reveal " + badge}>
          {net > 0 &&
            Array.from({ length: 16 }, (_, i) => (
              <i key={i} style={{ transform: "rotate(" + i * 22.5 + "deg)" }} />
            ))}
          <Icon size={28} />
          <strong>{headline}</strong>
          <span>
            {[1, 3, 5].includes(game) ? title + " · " : ""}
            {amount}
          </span>
        </div>
      )}
      <div className={"settlement " + badge} role="status">
        <Icon size={22} />
        <div>
          <strong>{title}</strong>
          <small>{s.msg}</small>
        </div>
        <div>
          <strong>{amount}</strong>
          <small>
            Apuesta {fmt(s.cost)} · Cobro {fmt(s.win)}
          </small>
        </div>
      </div>
    </>
  );
}
