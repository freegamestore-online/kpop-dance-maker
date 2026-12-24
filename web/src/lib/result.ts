/** True when a finished round beat the stored best (and scored anything). */
export function isNewBest(score: number, best: number): boolean {
  return score > 0 && score > best;
}
