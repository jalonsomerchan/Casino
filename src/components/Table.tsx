import { seq, type State, type Engine } from "../core/engine";
import { fmt } from "../core/store";
import { useRef, type ReactNode } from "react";
import { X } from "lucide-react";
import { Outcome } from "./Outcome";
export type Props = {
  game: number;
  flash: boolean;
  s: State;
  go: (a: string, run: Engine) => void;
  b: number;
  balance: number;
  busy: boolean;
  duration: number;
  skip: () => void;
};
export function Table({
  p,
  children,
  actions,
  help,
}: {
  p: Props;
  children: ReactNode;
  actions: ReactNode;
  help: string;
}) {
  const rules = useRef<HTMLDialogElement>(null);
  const { s, busy, skip } = p;
  return (
    <>
      <section className="felt">
        {children}
        {(s.active || busy) && s.cost > 0 && (
          <div key={s.cost} className="stack">
            <i /> {fmt(s.cost)}
          </div>
        )}
      </section>
      <div className="bar">
        {busy ? (
          <button onClick={skip}>Omitir »</button>
        ) : (
          <>
            {s.msg &&
              (s.active ? (
                <strong>{s.msg}</strong>
              ) : (
                <Outcome key={s.round} s={s} game={p.game} flash={p.flash} />
              ))}
            <div className="actions">{actions}</div>
          </>
        )}
      </div>
      <dialog
        ref={rules}
        className="modal gameDialog"
        id="tableRules"
        aria-labelledby="rulesTitle"
      >
        <button
          className="circle close"
          aria-label="Cerrar"
          onClick={() => rules.current?.close()}
        >
          <X />
        </button>
        <h2 id="rulesTitle">Reglas y pagos</h2>
        <p>{help}</p>
      </dialog>
    </>
  );
}
export function Pick({
  items,
  value,
  set,
}: {
  items: string[];
  value: number;
  set: (n: number) => void;
}) {
  return (
    <div className="pick">
      {items.map((v, i) => (
        <button
          key={i}
          className={i === value ? "selected" : ""}
          onClick={() => set(i)}
        >
          {v}
        </button>
      ))}
    </div>
  );
}
export function Cards({
  list,
  hide = false,
  picks = [],
  on,
}: {
  list: number[];
  hide?: boolean;
  picks?: number[];
  on?: (i: number) => void;
}) {
  return (
    <div className="cards">
      {list.map((c, i) => {
        const suit = "♠♥♦♣"[Math.floor(c / 13)],
          back = c < 0 || (hide && i > 0);
        return (
          <button
            disabled={!on}
            onClick={() => on?.(i)}
            key={(back ? "back" : c) + "-" + i}
            style={{ animationDelay: i * 85 + "ms" }}
            className={
              "card " +
              (back ? "back" : suit === "♥" || suit === "♦" ? "red" : "") +
              (picks.includes(i) ? " held" : "")
            }
          >
            {!back && (
              <>
                <span>
                  {"23456789TJQKA"[c % 13].replace("T", "10")}
                  {suit}
                </span>
                <b>{suit}</b>
                <span>
                  {"23456789TJQKA"[c % 13].replace("T", "10")}
                  {suit}
                </span>
              </>
            )}
          </button>
        );
      })}
    </div>
  );
}
export function Dice({ d, busy }: { d: number[]; busy: boolean }) {
  return (
    <div className={"dice " + (busy ? "rolling" : "")}>
      {d.map((v, i) => (
        <svg key={i} viewBox="0 0 90 90">
          {[
            [4],
            [0, 8],
            [0, 4, 8],
            [0, 2, 6, 8],
            [0, 2, 4, 6, 8],
            [0, 2, 3, 5, 6, 8],
          ][v - 1].map((n) => (
            <circle
              key={n}
              cx={19 + (n % 3) * 26}
              cy={19 + Math.floor(n / 3) * 26}
              r="8"
              fill={v === 1 ? "crimson" : "#1a1927"}
            />
          ))}
        </svg>
      ))}
    </div>
  );
}
export function Wheel({
  items,
  colors,
  p,
}: {
  items: string[];
  colors: string[];
  p: Props;
}) {
  const n = items.length,
    step = 360 / n,
    angle =
      -step *
      Math.max(
        0,
        n > 20 ? items.indexOf(String(p.s.draw[0])) : (p.s.draw[0] ?? 0),
      );
  return (
    <div className="rotor">
      <svg
        key={p.s.round}
        style={{
          transform: "rotate(" + angle + "deg)",
          animation: p.busy
            ? "spin " + p.duration + "ms cubic-bezier(.15,.55,.16,1)"
            : "",
        }}
        viewBox="-110 -110 220 220"
      >
        {seq(n).map((i) => (
          <g key={i} transform={"rotate(" + i * step + ")"}>
            <path
              fill={colors[i % colors.length]}
              stroke="#fdd68a"
              strokeWidth=".45"
              d={`M0 0 L${-104 * Math.sin(Math.PI / n)} ${-104 * Math.cos(Math.PI / n)} A104 104 0 0 1 ${104 * Math.sin(Math.PI / n)} ${-104 * Math.cos(Math.PI / n)} Z`}
            />
            <text
              textAnchor="middle"
              fill="white"
              y="-81"
              fontWeight="bold"
              fontSize={n > 20 ? 10 : 15}
            >
              {items[i]}
            </text>
          </g>
        ))}
        <circle
          r={n > 20 ? 70 : 25}
          fill="#121825"
          stroke="#dcaa52"
          strokeWidth="4"
        />
        <text textAnchor="middle" y="10" fontSize="30" fill="#ffda88">
          ♠
        </text>
      </svg>
      {n > 20 && !p.busy && p.s.draw.length > 0 && (
        <div
          className="winningPocket"
          key={p.s.round}
          style={{
            backgroundColor: colors[items.indexOf(String(p.s.draw[0]))],
          }}
        >
          {p.s.draw[0]}
        </div>
      )}
      {n > 20 && (
        <i
          style={{
            animation: p.busy ? "orbit " + p.duration + "ms ease-out" : "",
          }}
        />
      )}
    </div>
  );
}
