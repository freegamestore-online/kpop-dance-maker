import type { Routine } from "./library";
import { join } from "./steps";

/**
 * Social, stage and street dances, written from how they are taught: the counts,
 * which foot goes where and which leg stands. The K-pop style routines are our own.
 */
type Made = Omit<Routine, "crew"> & { crew: Routine["crew"] };
export const SEQ: Made[] = [];
export const FULL: Made[] = [];
export const seq = (name: string, note: string, group: string, bpm: number, track: number, steps: string) => { SEQ.push({ name, note, group, bpm, track, crew: 1, steps }); };
export const full = (name: string, note: string, group: string, bpm: number, track: number, crew: Routine["crew"], ...steps: string[]) => { FULL.push({ name, note, group, bpm, track, crew, steps: join(...steps) }); };

export const SWING = "Swing and retro", BALL = "Ballroom", LATIN = "Latin", STREET = "Street and club", WORLD = "Around the world", STAGE = "Stage", KPOP = "K-pop style";
