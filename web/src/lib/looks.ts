export interface Look {
  skin: number;
  hair: number;
  outfit: number;
}

export const SKINS = ["#ffe3d1", "#fbd0b1", "#e8b088", "#b97a50", "#7d4a2f"];
export const SKIN_NAMES = ["Fair", "Light", "Tan", "Brown", "Deep"];

/** Main colour and the lighter tip it fades to. */
export const HAIRS: { name: string; base: string; tip: string }[] = [
  { name: "Black", base: "#2b2230", tip: "#4a3a55" },
  { name: "Brown", base: "#6b3f2a", tip: "#9a6240" },
  { name: "Blonde", base: "#f0c66e", tip: "#ffe7a8" },
  { name: "Pink", base: "#ff7fb0", tip: "#ffc0da" },
  { name: "Blue", base: "#4b7bec", tip: "#9cc4ff" },
  { name: "Silver", base: "#c3c6d6", tip: "#eef0fa" },
  { name: "Red", base: "#d8344a", tip: "#ff7a6b" },
];

export const OUTFITS: { name: string; main: string; second: string; accent: string; inner: string; shoe: string }[] = [
  { name: "Bubblegum", main: "#ff6fa8", second: "#fff3f8", accent: "#ffd23f", inner: "#ffffff", shoe: "#ffffff" },
  { name: "Midnight", main: "#2d2a4a", second: "#1f1d33", accent: "#ff3d81", inner: "#e9e7ff", shoe: "#f4f4ff" },
  { name: "Ocean", main: "#2f9be8", second: "#f5fbff", accent: "#ffb703", inner: "#dff3ff", shoe: "#ffffff" },
  { name: "Lilac", main: "#a98bf0", second: "#3d3357", accent: "#7dffcf", inner: "#f4efff", shoe: "#ffffff" },
  { name: "Cherry", main: "#e4324b", second: "#2a2027", accent: "#ffffff", inner: "#ffe3e3", shoe: "#ffffff" },
  { name: "Mint", main: "#38c9a4", second: "#fefefe", accent: "#ff7e5f", inner: "#e6fff7", shoe: "#ffffff" },
];

export const DEFAULT_LOOK: Record<"f" | "m", Look> = {
  f: { skin: 0, hair: 3, outfit: 0 },
  m: { skin: 1, hair: 4, outfit: 1 },
};
