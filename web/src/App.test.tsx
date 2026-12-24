import { act, fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import App from "./App";

// The 3D scene needs WebGL, which jsdom lacks. Replace it with a stub that hands
// the test the callbacks the real scene would call.
let props: { onScore(n: number): void; onTime(n: number): void; onGameOver(): void } | undefined;
vi.mock("./components/Game", () => ({
  Game: (p: NonNullable<typeof props>) => {
    props = p;
    return null;
  },
}));

describe("App", () => {
  beforeEach(() => {
    localStorage.clear();
    props = undefined;
  });

  it("opens on the start screen without mounting the scene", () => {
    render(<App />);
    expect(screen.getByRole("button", { name: /^play$/i })).toBeTruthy();
    expect(props).toBeUndefined();
  });

  it("plays a full round and shows the result screen", () => {
    render(<App />);
    fireEvent.click(screen.getByRole("button", { name: /^play$/i }));
    expect(props).toBeDefined();
    act(() => {
      props?.onScore(1);
      props?.onScore(2);
      props?.onTime(0);
      props?.onGameOver();
    });
    expect(screen.getByRole("dialog")).toBeTruthy();
    expect(screen.getByRole("button", { name: /play again/i })).toBeTruthy();
    expect(Number(localStorage.getItem("K-pop Dance Maker-highscore"))).toBe(2);
  });
});
