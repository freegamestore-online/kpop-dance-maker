import type { ReactNode } from "react";

const PATHS = {
  folder: <path d="M3 6.5A1.5 1.5 0 0 1 4.500 5h4l2 2.500h9A1.500 1.500 0 0 1 21 9v9a1.500 1.500 0 0 1-1.500 1.500h-15A1.500 1.500 0 0 1 3 18z" />,
  flip: <><path d="M12 3v18" strokeDasharray="2.500 2.500" /><path d="M8.500 7 3 17h5.500zM15.500 7 21 17h-5.500z" /></>,
  match: <><circle cx="6.500" cy="12" r="3.500" /><circle cx="17.500" cy="12" r="3.500" /><path d="M10.500 9.500 13 12l-2.500 2.500" /></>,
  reset: <><path d="M4 12a8 8 0 1 0 2.500-5.800" /><path d="M4 4v4.500h4.500" /></>,
  undo: <path d="M8 5 4 9l4 4M4 9h10a5.500 5.500 0 0 1 0 11h-3" />,
  redo: <path d="m16 5 4 4-4 4M20 9H10a5.500 5.500 0 0 0 0 11h3" />,
  eye: <><path d="M2.500 12S6 5.500 12 5.500 21.500 12 21.500 12 18 18.500 12 18.500 2.500 12 2.500 12z" /><circle cx="12" cy="12" r="3" /></>,
  play: <path d="M7 4.500v15l12-7.500z" fill="currentColor" />,
  pause: <><rect x="6" y="5" width="4" height="14" rx="1" fill="currentColor" /><rect x="14" y="5" width="4" height="14" rx="1" fill="currentColor" /></>,
  stop: <rect x="6" y="6" width="12" height="12" rx="2" fill="currentColor" />,
  plus: <path d="M12 5v14M5 12h14" />,
  library: <><rect x="4" y="4" width="4" height="16" rx="1" /><rect x="8" y="4" width="4" height="16" rx="1" /><path d="m13.6 5.700 3.800-1.100 4 14.300-3.800 1.100z" /></>,
  left: <path d="m14.500 5-7 7 7 7" />,
  right: <path d="m9.500 5 7 7-7 7" />,
  earlier: <path d="M20 12H5M11 5.500 4.500 12l6.500 6.500" />,
  later: <path d="M4 12h15M13 5.500l6.500 6.500-6.500 6.500" />,
  copy: <><rect x="8.500" y="8.500" width="12" height="12" rx="2" /><path d="M15.500 5.500v-.500a1.500 1.500 0 0 0-1.500-1.500H5A1.500 1.500 0 0 0 3.500 5v9A1.500 1.500 0 0 0 5 15.500h.500" /></>,
  trash: <path d="M4 6.500h16M9.500 6V4h5v2M6.500 6.500 7.500 20h9l1-13.500M10 10.500v6M14 10.500v6" />,
  edit: <path d="M4 20l1-4.500L16.500 4 20 7.500 8.500 19zM14 6.500l3.500 3.500" />,
  lock: <><rect x="5" y="11" width="14" height="9.500" rx="2" /><path d="M8 11V8a4 4 0 0 1 8 0v3" /></>,
  unlock: <><rect x="5" y="11" width="14" height="9.500" rx="2" /><path d="M8 11V7a4 4 0 0 1 7.700-1.500" /></>,
  loop: <><path d="M4 11V9.500A3.500 3.500 0 0 1 7.500 6H20M17 3l3 3-3 3" /><path d="M20 13v1.500a3.500 3.500 0 0 1-3.500 3.500H4M7 21l-3-3 3-3" /></>,
  camera: <><rect x="3" y="7" width="12" height="10" rx="2" /><path d="m15 11 6-3.500v9L15 13" /></>,
  video: <><circle cx="12" cy="12" r="8.500" /><circle cx="12" cy="12" r="3.500" fill="currentColor" /></>,
  link: <path d="M10 14a4 4 0 0 0 5.700 0l3.500-3.500a4 4 0 0 0-5.700-5.700L12 6.300M14 10a4 4 0 0 0-5.700 0l-3.500 3.500a4 4 0 0 0 5.700 5.700l1.500-1.500" />,
  crew: <><circle cx="12" cy="7" r="3" /><path d="M6.500 20v-3a5.500 5.500 0 0 1 11 0v3" /><path d="M4.500 10.500a2 2 0 1 1 1-3.700M2 18v-1.500a3.500 3.500 0 0 1 2.500-3.300M19.500 10.500a2 2 0 1 0-1-3.700M22 18v-1.500a3.500 3.500 0 0 0-2.500-3.300" /></>,
} satisfies Record<string, ReactNode>;

export type IconName = keyof typeof PATHS;

export function Icon({ name, big = false }: { name: IconName; big?: boolean }) {
  return (
    <svg className={big ? "size-7" : "size-5"} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {PATHS[name]}
    </svg>
  );
}

/** Small labelled button that floats on the stage. */
export function StageButton({ icon, label, onClick, disabled, tone = "plain", hint }: { icon: IconName; label: string; onClick: () => void; disabled?: boolean; tone?: "plain" | "main" | "on"; hint?: string }) {
  const look = tone === "main" ? "bg-accent text-onaccent" : tone === "on" ? "bg-soft text-accent-ink ring-1 ring-inset ring-strong" : "bg-panel text-ink";
  return (
    <button type="button" onClick={onClick} disabled={disabled} aria-label={hint ?? label} title={hint ?? label}
      className={`pointer-events-auto flex h-11 w-13 cursor-pointer flex-col items-center justify-center rounded-xl text-[0.6875rem] font-bold leading-tight shadow-sm transition-transform active:scale-95 disabled:cursor-default disabled:text-muted disabled:opacity-60 ${look}`}>
      <Icon name={icon} />
      {label}
    </button>
  );
}

export function IconButton({ icon, label, onClick, disabled, text }: { icon: IconName; label: string; onClick: () => void; disabled?: boolean; text?: string }) {
  return (
    <button type="button" onClick={onClick} disabled={disabled} aria-label={label} title={label}
      className="flex h-11 min-w-11 cursor-pointer flex-col items-center justify-center rounded-xl bg-soft text-[0.6875rem] font-bold leading-tight text-ink transition-transform active:scale-95 disabled:cursor-default disabled:opacity-40">
      <Icon name={icon} />
      {text}
    </button>
  );
}

export function Segmented<T extends string | number>({ label, options, value, onChange }: { label: string; options: { value: T; text: string }[]; value: T; onChange: (v: T) => void }) {
  return (
    <div role="radiogroup" aria-label={label} className="flex h-11 min-w-0 flex-1 rounded-xl bg-soft">
      {options.map((o) => (
        <button key={o.value} type="button" role="radio" aria-checked={o.value === value} onClick={() => onChange(o.value)}
          className={`min-w-0 flex-1 cursor-pointer rounded-xl border-2 border-transparent bg-clip-padding text-sm font-bold ${o.value === value ? "bg-accent text-onaccent" : "text-ink"}`}>
          {o.text}
        </button>
      ))}
    </div>
  );
}

/** Left and right arrows around the current choice. */
export function Stepper({ label, text, sub, onStep, onPress, pressLabel }: { label: string; text: string; sub?: string; onStep: (d: 1 | -1) => void; onPress?: () => void; pressLabel?: string }) {
  const middle = (
    <>
      <span className="truncate text-sm font-bold text-ink">{text}</span>
      {sub && <span className="truncate text-xs text-muted">{sub}</span>}
    </>
  );
  return (
    <div role="group" aria-label={label} className="flex h-11 min-w-0 flex-1 items-stretch rounded-xl bg-soft">
      <button type="button" aria-label={`Previous ${label.toLowerCase()}`} onClick={() => onStep(-1)} className="flex w-11 shrink-0 cursor-pointer items-center justify-center text-ink"><Icon name="left" /></button>
      {onPress ? (
        <button type="button" aria-label={pressLabel} onClick={onPress} className="flex min-w-0 flex-1 cursor-pointer flex-col items-center justify-center leading-tight">{middle}</button>
      ) : (
        <div aria-live="polite" className="flex min-w-0 flex-1 flex-col items-center justify-center leading-tight">{middle}</div>
      )}
      <button type="button" aria-label={`Next ${label.toLowerCase()}`} onClick={() => onStep(1)} className="flex w-11 shrink-0 cursor-pointer items-center justify-center text-ink"><Icon name="right" /></button>
    </div>
  );
}
