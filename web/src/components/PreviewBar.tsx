import { GameButton } from "@freegamestore/games";
import { IconButton } from "./ui";

/** Under the stage while something from the library is playing. */
export function PreviewBar({ name, note, whole, playing, dancer, onBack, onPlay, onDancer, onTake }: {
  name: string; note: string; whole: boolean; playing: boolean; dancer: "f" | "m";
  onBack: () => void; onPlay: () => void; onDancer: () => void; onTake: () => void;
}) {
  return (
    <div className="flex shrink-0 flex-col gap-1.5 border-t border-line bg-panel p-1.5 short:flex-row short:items-center">
      <p className="min-w-0 truncate px-1 text-center text-sm font-extrabold text-ink short:flex-1 short:text-left">{name}<span className="font-semibold text-muted">, {note}</span></p>
      <div className="flex items-center justify-center gap-1.5">
        <IconButton icon="left" text="Library" label="Back to the library" onClick={onBack} />
        <IconButton icon={playing ? "pause" : "play"} text={playing ? "Pause" : "Play"} label={playing ? "Pause" : "Play"} onClick={onPlay} />
        <IconButton icon="crew" text={dancer === "f" ? "Female" : "Male"} label="Change the dancer" onClick={onDancer} />
        <div className="min-w-0 flex-1 short:flex-none wide:max-w-64"><GameButton block onClick={onTake}>{whole ? "Copy this dance" : "Add to my dance"}</GameButton></div>
      </div>
    </div>
  );
}
