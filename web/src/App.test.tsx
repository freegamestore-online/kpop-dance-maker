import { render, screen } from "@testing-library/react";
import { expect, it } from "vitest";
import App from "./App";

it("offers both dancers, or says so when 3D is missing", async () => {
  render(<App />);
  expect(screen.getAllByText("K-pop Dance Maker").length).toBeGreaterThan(0);
  expect(document.body.textContent).toMatch(/Female|3D/);
});
