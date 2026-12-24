import { GameButton } from "@freegamestore/games";
import { useEffect, useMemo, useRef, useState } from "react";
import { DANCES, readSteps, type Routine, SEQUENCES } from "../engine/library";
import { GROUPS } from "../engine/moves";
import { presets } from "../engine/presets";
import type { Studio } from "../engine/studio";
import { totalBeats } from "../engine/sampler";
import type { Look } from "../lib/looks";
import type { Pose } from "../lib/pose";
import { Thumb } from "./Thumb";
import { Icon, Segmented } from "./ui";

export type Shelf = "moves" | "sequences" | "dances";
const SHELVES: { value: Shelf; text: string }[] = [{ value: "moves", text: "Moves" }, { value: "sequences", text: "Sequences" }, { value: "dances", text: "Dances" }];
const HELP: Record<Shelf, string> = {
  moves: "Tap a move to add it to your dance",
  sequences: "Play a few moves in a row, or add them to your dance",
  dances: "Watch a whole dance, then copy it if you like",
};

interface Props {
  studio: Studio | null;
  dancer: "f" | "m";
  look: Look;
  shelf: Shelf;
  onShelf: (s: Shelf) => void;
  /** The routine played last, so the list opens where they left it. */
  last?: string;
  /** What was just added, in place of the help line. */
  note?: string | null;
  onMove: (pose: Pose, name: string) => void;
  onPlay: (r: Routine) => void;
  onAdd: (r: Routine) => void;
  onDone?: () => void;
}

/** Ready-made moves, short sequences and whole dances to look through. */
export function Library({ studio, dancer, look, shelf, onShelf, last, note, onMove, onPlay, onAdd, onDone }: Props) {
  const [group, setGroup] = useState("All");
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (last) box.current?.querySelector(`[data-name="${CSS.escape(last)}"]`)?.scrollIntoView?.({ block: "center" });
    // Only when the library opens.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  /** Back to the start of the list when what it shows changes. */
  const top = () => {
    let el = box.current?.parentElement;
    while (el && el.scrollTop === 0) el = el.parentElement;
    if (el) el.scrollTop = 0;
  };
  const list = shelf === "sequences" ? SEQUENCES : DANCES;
  const names = shelf === "moves" ? [...GROUPS] : [...new Set(list.map((r) => r.group))];
  const shown = group === "All" || !names.includes(group as never) ? names : [group];
  return (
    <div ref={box} className="flex flex-col gap-3">
      <div className="sticky top-0 z-10 -mx-1 flex flex-col gap-1.5 bg-panel px-1 pb-1.5 short:flex-row short:flex-wrap short:items-center">
        <div className="flex short:min-w-0 short:flex-1"><Segmented label="What to look through" options={SHELVES} value={shelf} onChange={(s) => { onShelf(s); setGroup("All"); top(); }} /></div>
        {shelf !== "dances" && (
          <div role="group" aria-label="Show" className="no-bar flex gap-1.5 overflow-x-auto short:order-2 short:w-full">
            {["All", ...names].map((g) => {
              const on = g === "All" ? shown.length > 1 : shown.length === 1 && shown[0] === g;
              return <button key={g} type="button" aria-pressed={on} onClick={() => { setGroup(g); top(); }} className={`h-9 shrink-0 cursor-pointer rounded-full px-3 text-xs font-bold ${on ? "bg-accent text-onaccent" : "bg-soft text-ink"}`}>{g}</button>;
            })}
          </div>
        )}
        <div className="flex min-h-9 items-center gap-2 short:contents">
          <p role="status" className={`min-w-0 flex-1 text-xs font-bold short:order-3 short:basis-full ${note ? "text-accent-ink" : "text-muted short:hidden"}`}>{note ?? HELP[shelf]}</p>
          {onDone && <div className="short:order-1"><GameButton size="sm" onClick={onDone}>Done</GameButton></div>}
        </div>
      </div>
      {shown.map((g) => (
        <section key={g} aria-label={g}>
          <h3 className="mb-1.5 text-xs font-extrabold text-muted">{g}</h3>
          {shelf === "moves" ? <Moves studio={studio} dancer={dancer} look={look} group={g} onMove={onMove} /> : (
            <ul className="flex flex-col gap-2">
              {list.filter((r) => r.group === g).map((r) => <Card key={r.name} studio={studio} dancer={dancer} look={look} routine={r} onPlay={() => onPlay(r)} onAdd={shelf === "sequences" ? () => onAdd(r) : undefined} />)}
            </ul>
          )}
        </section>
      ))}
    </div>
  );
}

function Moves({ studio, dancer, look, group, onMove }: { studio: Studio | null; dancer: "f" | "m"; look: Look; group: string; onMove: Props["onMove"] }) {
  const list = useMemo(() => presets(dancer).filter((p) => p.group === group), [dancer, group]);
  return (
    <div className="grid grid-cols-4 gap-1.5">
      {list.map((p) => (
        <button key={p.name} type="button" onClick={() => onMove(p.pose, p.name)} className="flex min-w-0 cursor-pointer flex-col items-center rounded-xl bg-soft pb-1 text-xs font-bold leading-tight text-ink transition-transform active:scale-95">
          <Thumb studio={studio} type={dancer} look={look} pose={p.pose} className="h-18 w-full" />
          <span className="flex min-h-7 w-full items-center justify-center break-words px-0.5 text-center">{p.name}</span>
        </button>
      ))}
    </div>
  );
}

/** Four pictures from start to end, a play button and, for sequences, an add button. */
function Card({ studio, dancer, look, routine, onPlay, onAdd }: { studio: Studio | null; dancer: "f" | "m"; look: Look; routine: Routine; onPlay: () => void; onAdd?: () => void }) {
  const { poses, beats } = useMemo(() => {
    const moves = readSteps(dancer, routine.steps);
    const seen: Pose[] = [];
    const keys = new Set<string>();
    for (const m of moves) {
      const k = JSON.stringify({ ...m.pose, x: 0, z: 0 });
      if (!keys.has(k)) { keys.add(k); seen.push(m.pose); }
    }
    const n = Math.min(4, seen.length);
    return { beats: totalBeats(moves), poses: Array.from({ length: n }, (_, i) => seen[Math.round((i * (seen.length - 1)) / Math.max(1, n - 1))] as Pose) };
  }, [dancer, routine]);
  return (
    <li data-name={routine.name} className="flex flex-col gap-1 rounded-xl bg-soft p-2">
      <button type="button" onClick={onPlay} aria-label={`Play ${routine.name}`} className="flex w-full min-w-0 cursor-pointer items-center gap-2 text-left">
        <span className="flex min-w-0 flex-1 justify-between">
          {poses.map((p, i) => <Thumb key={i} studio={studio} type={dancer} look={look} pose={p} className="h-18 w-1/4" />)}
        </span>
        <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-accent text-onaccent"><Icon name="play" /></span>
      </button>
      <div className="flex items-center gap-2">
        <span className="min-w-0 flex-1">
          <span className="block truncate text-sm font-extrabold text-ink">{routine.name}</span>
          <span className="block text-xs text-muted">{routine.note}, {beats} beats</span>
        </span>
        {onAdd && <GameButton size="sm" variant="secondary" onClick={onAdd}>Add</GameButton>}
      </div>
    </li>
  );
}
