import { useEffect, useRef, useState } from "react";
import type { Studio } from "../engine/studio";
import { type Dance, MAX_MOVES } from "../lib/dance";
import { Icon } from "./ui";
import { Thumb } from "./Thumb";

const beatText = (b: number) => (b === 0.5 ? "½" : String(b));

interface Props {
  studio: Studio | null;
  dance: Dance;
  active: number;
  playing: boolean;
  onSelect: (i: number) => void;
  onAdd: () => void;
  onLibrary: () => void;
  /** `done` when the finger lifts. */
  onReorder: (from: number, to: number) => void;
}

/** The dance as a row of moves. Hold and drag a move to change the order. */
export function Timeline({ studio, dance, active, playing, onSelect, onAdd, onLibrary, onReorder }: Props) {
  const row = useRef<HTMLDivElement>(null);
  const [held, setHeld] = useState<string | null>(null);
  const press = useRef<{ id: string; x: number; y: number; mouse: boolean; timer: ReturnType<typeof setTimeout> | null; on: boolean } | null>(null);
  const skipClick = useRef(false);
  const latest = useRef({ dance, onReorder });
  latest.current = { dance, onReorder };

  useEffect(() => {
    row.current?.querySelector<HTMLElement>(`[data-i="${active}"]`)?.scrollIntoView?.({ block: "nearest", inline: "nearest", behavior: playing ? "auto" : "smooth" });
  }, [active, dance.moves.length, playing]);

  useEffect(() => {
    const lift = () => {
      const p = press.current;
      if (!p) return;
      if (p.timer) clearTimeout(p.timer);
      if (p.on) {
        skipClick.current = true;
        setTimeout(() => { skipClick.current = false; }, 60);
      }
      press.current = null;
      setHeld(null);
    };
    const drag = (x: number, y: number) => {
      const p = press.current;
      if (!p) return;
      const far = Math.hypot(x - p.x, y - p.y);
      if (!p.on) {
        if (p.mouse && far > 6) { p.on = true; setHeld(p.id); }
        else if (far > 10) { lift(); return; }
        if (!p.on) return;
      }
      const { dance: d, onReorder: move } = latest.current;
      const from = d.moves.findIndex((m) => m.id === p.id);
      const box = row.current;
      if (from < 0 || !box) return;
      const edge = box.getBoundingClientRect();
      if (x < edge.left + 28) box.scrollLeft -= 8;
      if (x > edge.right - 28) box.scrollLeft += 8;
      const tiles = [...box.querySelectorAll<HTMLElement>("[data-i]")];
      let to = from;
      tiles.forEach((t, i) => {
        const r = t.getBoundingClientRect();
        const mid = r.left + r.width / 2;
        if (i < from && x < mid + r.width * 0.2) to = Math.min(to, i);
        if (i > from && x > mid - r.width * 0.2) to = Math.max(to, i);
      });
      if (to !== from) move(from, to);
    };
    const pm = (e: PointerEvent) => e.pointerType === "mouse" && drag(e.clientX, e.clientY);
    const tm = (e: TouchEvent) => {
      const t = e.touches[0];
      if (!press.current || !t) return;
      if (press.current.on) e.preventDefault();
      drag(t.clientX, t.clientY);
    };
    const pu = (e: PointerEvent) => e.pointerType === "mouse" && lift();
    window.addEventListener("pointermove", pm);
    window.addEventListener("pointerup", pu);
    window.addEventListener("touchmove", tm, { passive: false });
    window.addEventListener("touchend", lift);
    window.addEventListener("touchcancel", lift);
    return () => {
      window.removeEventListener("pointermove", pm);
      window.removeEventListener("pointerup", pu);
      window.removeEventListener("touchmove", tm);
      window.removeEventListener("touchend", lift);
      window.removeEventListener("touchcancel", lift);
    };
  }, []);

  const down = (e: React.PointerEvent, id: string) => {
    if (playing || e.button > 0) return;
    const mouse = e.pointerType === "mouse";
    const p = { id, x: e.clientX, y: e.clientY, mouse, timer: null as ReturnType<typeof setTimeout> | null, on: false };
    if (!mouse)
      p.timer = setTimeout(() => {
        p.on = true;
        setHeld(id);
        navigator.vibrate?.(12);
      }, 280);
    press.current = p;
  };

  return (
    <div className="flex h-19 shrink-0 items-stretch gap-1.5 border-t border-line bg-panel p-1.5">
      <div ref={row} role="listbox" aria-label="Moves in order" aria-orientation="horizontal" className="no-bar flex min-w-0 flex-1 gap-1.5 overflow-x-auto overflow-y-hidden">
        {dance.moves.map((m, i) => (
          <button key={m.id} type="button" role="option" data-i={i} aria-selected={i === active} aria-label={`Move ${i + 1}, ${beatText(m.beats)} ${m.beats > 1 ? "beats" : "beat"}`}
            onPointerDown={(e) => down(e, m.id)} onContextMenu={(e) => e.preventDefault()}
            onClick={() => { if (!skipClick.current) onSelect(i); }}
            className={`relative h-16 w-13 shrink-0 cursor-pointer overflow-hidden rounded-xl transition-transform ${i === active ? "bg-soft ring-2 ring-inset ring-accent" : "bg-paper ring-1 ring-inset ring-line"} ${held === m.id ? "z-10 scale-90 opacity-80" : ""}`}>
            <Thumb studio={studio} type={dance.dancer} look={dance.look} pose={m.pose} className="mx-auto h-16 w-full" />
            <span className="absolute left-1 top-0.5 text-[0.6875rem] font-extrabold text-muted">{i + 1}</span>
            <span className="absolute bottom-0.5 right-0.5 min-w-4 rounded-md bg-accent px-1 text-center text-[0.6875rem] font-extrabold leading-4 text-onaccent">{beatText(m.beats)}</span>
          </button>
        ))}
      </div>
      {!playing && (
        <>
          <button type="button" onClick={onAdd} disabled={dance.moves.length >= MAX_MOVES} aria-label="Add a move that starts from this pose"
            className="flex w-13 shrink-0 cursor-pointer flex-col items-center justify-center rounded-xl bg-accent text-[0.6875rem] font-bold text-onaccent transition-transform active:scale-95 disabled:opacity-40">
            <Icon name="plus" big />
            Add
          </button>
          <button type="button" onClick={onLibrary} disabled={dance.moves.length >= MAX_MOVES} aria-label="Add a ready-made move"
            className="flex w-13 shrink-0 cursor-pointer flex-col items-center justify-center rounded-xl bg-soft text-[0.6875rem] font-bold text-ink transition-transform active:scale-95 disabled:opacity-40 roomy:hidden">
            <Icon name="star" big />
            Moves
          </button>
        </>
      )}
    </div>
  );
}
