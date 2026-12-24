import { GameButton, GameConfirm, GameModal } from "@freegamestore/games";
import { useEffect, useMemo, useState } from "react";
import type { Studio } from "../engine/studio";
import { cleanName, type Dance } from "../lib/dance";
import { Icon } from "./ui";
import { Thumb } from "./Thumb";

export function DancesSheet({ open, studio, dances, current, onClose, onOpen, onNew, onLibrary, onRename, onDelete, onShare }: {
  open: boolean; studio: Studio | null; dances: Dance[]; current: string; onClose: () => void; onOpen: (id: string) => void; onNew: () => void; onLibrary: () => void;
  onRename: (name: string) => void; onDelete: (id: string) => void; onShare: () => void;
}) {
  const [gone, setGone] = useState<Dance | null>(null);
  const now = dances.find((d) => d.id === current);
  const [name, setName] = useState(now?.name ?? "");
  useEffect(() => { if (open) setName(now?.name ?? ""); }, [open, now?.id, now?.name]);
  const sorted = useMemo(() => [...dances].sort((a, b) => b.updated - a.updated), [dances]);
  return (
    <>
      <GameModal open={open && !gone} onClose={onClose} title="My dances">
        <div className="flex flex-col gap-3">
          <label className="flex flex-col gap-1 text-xs font-bold text-muted">
            Name of this dance
            <input value={name} maxLength={40} onChange={(e) => setName(e.target.value)} onBlur={() => onRename(cleanName(name) || "My dance")} onKeyDown={(e) => { e.stopPropagation(); if (e.key === "Enter") e.currentTarget.blur(); }}
              className="h-11 w-full select-text rounded-xl border border-strong bg-paper px-3 text-base font-semibold text-ink" />
          </label>
          <div className="grid grid-cols-3 gap-1.5">
            <GameButton size="sm" onClick={onNew}>New</GameButton>
            <GameButton size="sm" variant="secondary" onClick={onLibrary}>Library</GameButton>
            <GameButton size="sm" variant="secondary" onClick={onShare}>Share</GameButton>
          </div>
          <ul className="flex flex-col gap-1.5">
            {sorted.map((d) => (
              <li key={d.id} className={`flex items-center gap-2 rounded-xl p-1.5 ${d.id === current ? "bg-soft" : "bg-paper"}`}>
                <button type="button" onClick={() => onOpen(d.id)} className="flex min-w-0 flex-1 cursor-pointer items-center gap-2 text-left">
                  <Thumb studio={studio} type={d.dancer} look={d.look} pose={(d.moves[d.moves.length - 1] ?? d.moves[0]!).pose} className="h-14 w-11 shrink-0" />
                  <span className="min-w-0">
                    <span className="block truncate text-sm font-bold text-ink">{d.name}</span>
                    <span className="block text-xs text-muted">{d.moves.length} {d.moves.length === 1 ? "move" : "moves"}{d.id === current ? ", open now" : ""}</span>
                  </span>
                </button>
                <button type="button" aria-label={`Delete ${d.name}`} onClick={() => setGone(d)} className="flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-xl text-muted"><Icon name="trash" /></button>
              </li>
            ))}
          </ul>
        </div>
      </GameModal>
      <GameConfirm open={!!gone} title="Delete this dance?" message={`"${gone?.name ?? ""}" will be gone from this device for good.`} confirmLabel="Delete" cancelLabel="Keep it" variant="danger"
        onConfirm={() => { if (gone) onDelete(gone.id); setGone(null); }} onCancel={() => setGone(null)} />
    </>
  );
}

export function LinkSheet({ link, onClose }: { link: string | null; onClose: () => void }) {
  return (
    <GameModal open={!!link} onClose={onClose} title="Share this dance">
      <p className="mb-2 text-sm text-ink">Copy this link. Whoever opens it gets their own copy of your dance.</p>
      <textarea readOnly value={link ?? ""} rows={4} onFocus={(e) => e.currentTarget.select()} className="w-full select-all rounded-xl border border-strong bg-paper p-2 text-xs text-ink" />
    </GameModal>
  );
}

export function VideoSheet({ video, name, onClose }: { video: { url: string; blob: Blob; ext: string } | null; name: string; onClose: () => void }) {
  const file = video ? new File([video.blob], `${name.replace(/[^\p{L}\p{N} _-]/gu, "").trim() || "dance"}.${video.ext}`, { type: video.blob.type }) : null;
  const canShare = !!file && !!navigator.canShare?.({ files: [file] });
  const download = () => {
    if (!video || !file) return;
    const a = document.createElement("a");
    a.href = video.url;
    a.download = file.name;
    a.click();
  };
  return (
    <GameModal open={!!video} onClose={onClose} title="Your dance video">
      {video && (
        <div className="flex flex-col gap-3">
          <video src={video.url} controls playsInline loop className="max-h-[45dvh] w-full rounded-xl bg-black" />
          <GameButton block onClick={download}>Save video</GameButton>
          {canShare && <GameButton block variant="secondary" onClick={() => void navigator.share({ files: [file] }).catch(() => undefined)}>Share video</GameButton>}
        </div>
      )}
    </GameModal>
  );
}
