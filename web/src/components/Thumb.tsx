import { useEffect, useRef, useState } from "react";
import type { Studio } from "../engine/studio";
import type { Look } from "../lib/looks";
import type { Pose } from "../lib/pose";

/** A small picture of the dancer in one pose. */
export function Thumb({ studio, type, look, pose, className }: { studio: Studio | null; type: "f" | "m"; look: Look; pose: Pose; className: string }) {
  const [url, setUrl] = useState("");
  const [near, setNear] = useState(false);
  const box = useRef<HTMLSpanElement>(null);
  // Long lists only draw what is close to the screen.
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const io = new IntersectionObserver((seen) => { if (seen.some((e) => e.isIntersecting)) { setNear(true); io.disconnect(); } }, { rootMargin: "300px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  useEffect(() => {
    if (!studio || !near) return;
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
  }, [studio, near, type, look, pose]);
  return url ? <img src={url} alt="" draggable={false} className={`pointer-events-none object-contain ${className}`} /> : <span ref={box} className={`block ${className}`} />;
}
