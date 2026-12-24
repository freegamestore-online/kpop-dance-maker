import { useEffect, useState } from "react";
import type { Studio } from "../engine/studio";
import type { Look } from "../lib/looks";
import type { Pose } from "../lib/pose";

/** A small picture of the dancer in one pose. */
export function Thumb({ studio, type, look, pose, className }: { studio: Studio | null; type: "f" | "m"; look: Look; pose: Pose; className: string }) {
  const [url, setUrl] = useState("");
  useEffect(() => {
    if (!studio) return;
    let live = true;
    // Wait for a drag to settle before drawing a new picture.
    const t = setTimeout(() => {
      const r = studio.thumb(type, look, pose);
      if (typeof r === "string") setUrl(r);
      else void r.then((u) => live && setUrl(u));
    }, url ? 160 : 0);
    return () => {
      live = false;
      clearTimeout(t);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [studio, type, look, pose]);
  return url ? <img src={url} alt="" draggable={false} className={`pointer-events-none object-contain ${className}`} /> : <span className={`block ${className}`} />;
}
