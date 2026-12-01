import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it } from "vitest";
import { ThemeToggle } from "./theme-toggle";

const root = document.documentElement;
const pressed = () => screen.getAllByRole("button").filter((b) => b.getAttribute("aria-pressed") === "true");

describe("ThemeToggle", () => {
  afterEach(() => {
    localStorage.clear();
    delete root.dataset.theme;
  });

  it("follows the system until the visitor picks a theme", () => {
    render(<ThemeToggle />);

    expect(pressed().map((b) => b.getAttribute("aria-label"))).toEqual(["System theme"]);
    expect(root.dataset.theme).toBeUndefined();
  });

  it("applies and remembers light or dark", async () => {
    render(<ThemeToggle />);

    await userEvent.click(screen.getByRole("button", { name: "Dark theme" }));
    expect(root.dataset.theme).toBe("dark");
    expect(localStorage.getItem("theme")).toBe("dark");
    expect(pressed().map((b) => b.getAttribute("aria-label"))).toEqual(["Dark theme"]);

    await userEvent.click(screen.getByRole("button", { name: "Light theme" }));
    expect(root.dataset.theme).toBe("light");
  });

  it("goes back to the system setting and forgets the saved choice", async () => {
    localStorage.setItem("theme", "dark");
    render(<ThemeToggle />);
    expect(screen.getByRole("button", { name: "Dark theme" }).getAttribute("aria-pressed")).toBe("true");

    await userEvent.click(screen.getByRole("button", { name: "System theme" }));
    expect(root.dataset.theme).toBeUndefined();
    expect(localStorage.getItem("theme")).toBeNull();
  });

  it("picks up a change made in another tab", () => {
    render(<ThemeToggle />);

    act(() => {
      localStorage.setItem("theme", "light");
      window.dispatchEvent(new StorageEvent("storage", { key: "theme" }));
    });
    expect(root.dataset.theme).toBe("light");
  });
});
