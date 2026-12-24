import { Icon, type IconName } from "./ui";

function Control({ icon, text, label, on, main, onClick }: { icon: IconName; text: string; label: string; on?: boolean; main?: boolean; onClick: () => void }) {
  const tone = main ? "bg-accent text-onaccent" : on ? "bg-soft text-accent-ink ring-2 ring-inset ring-accent" : "bg-soft text-ink";
  return (
    <button type="button" aria-label={label} title={label} aria-pressed={on} onClick={onClick} className={`flex h-12 min-w-0 max-w-24 flex-1 cursor-pointer flex-col items-center justify-center rounded-xl text-[0.6875rem] font-bold leading-tight transition-transform active:scale-95 ${tone}`}>
      <Icon name={icon} />
      {text}
    </button>
  );
}

export function ShowBar({ playing, loop, auto, crew, recording, onBack, onPlay, onLoop, onCamera, onCrew, onRecord }: {
  playing: boolean; loop: boolean; auto: boolean; crew: number; recording: boolean;
  onBack: () => void; onPlay: () => void; onLoop: () => void; onCamera: () => void; onCrew: () => void; onRecord: () => void;
}) {
  return (
    <div className="flex shrink-0 justify-center gap-1.5 border-t border-line bg-panel p-1.5">
      <Control icon="edit" text="Edit" label="Back to editing" onClick={onBack} />
      {recording ? (
        <Control icon="stop" text="Stop" label="Stop recording" main onClick={onRecord} />
      ) : (
        <>
          <Control icon="loop" text="Loop" label="Repeat the dance" on={loop} onClick={onLoop} />
          <Control icon={playing ? "pause" : "play"} text={playing ? "Pause" : "Play"} label={playing ? "Pause" : "Play the dance"} main onClick={onPlay} />
          <Control icon="camera" text="Camera" label="Moving camera" on={auto} onClick={onCamera} />
          <Control icon="crew" text={crew === 1 ? "Solo" : `Crew ${crew}`} label={`Dancers on stage: ${crew}. Tap to change`} onClick={onCrew} />
          <Control icon="video" text="Record" label="Save a video of the dance" onClick={onRecord} />
        </>
      )}
    </div>
  );
}
