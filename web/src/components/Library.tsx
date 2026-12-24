import { useMemo } from "react";
import { presets } from "../engine/presets";
import type { Studio } from "../engine/studio";
import type { Dance } from "../lib/dance";
import type { Pose } from "../lib/pose";
import { Thumb } from "./Thumb";

const GROUPS = ["Basics", "Arms", "Legs", "Big moves"] as const;

/** Ready-made moves. Each one can be changed joint by joint after it is added. */
export function Library({ studio, dance, onPick }: { studio: Studio | null; dance: Dance; onPick: (pose: Pose, name: string) => void }) {
  const list = useMemo(() => presets(dance.dancer), [dance.dancer]);
  return (
    <div className="flex flex-col gap-3">
      {GROUPS.map((g) => (
        <section key={g} aria-label={g}>
          <h3 className="mb-1.5 text-xs font-extrabold text-muted">{g}</h3>
          <div className="grid grid-cols-4 gap-1.5">
            {list.filter((p) => p.group === g).map((p) => (
              <button key={p.name} type="button" onClick={() => onPick(p.pose, p.name)} className="flex min-w-0 cursor-pointer flex-col items-center rounded-xl bg-soft pb-1 text-xs font-bold leading-tight text-ink transition-transform active:scale-95">
                <Thumb studio={studio} type={dance.dancer} look={dance.look} pose={p.pose} className="h-18 w-full" />
                <span className="w-full truncate px-0.5 text-center">{p.name}</span>
              </button>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
