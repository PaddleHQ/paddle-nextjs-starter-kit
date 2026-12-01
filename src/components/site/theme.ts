export type ThemeChoice = "system" | "light" | "dark";

const STORAGE_KEY = "theme";
const CHANGE_EVENT = "themechange";

/**
 * Runs in <head> before the page paints, so a saved choice never flashes the system theme first.
 * Kept as a string because it can't import anything; it mirrors readChoice and applyChoice below.
 */
export const THEME_INIT_SCRIPT = `try{var t=localStorage.getItem("${STORAGE_KEY}");if(t==="light"||t==="dark")document.documentElement.dataset.theme=t}catch(e){}`;

export function readChoice(): ThemeChoice {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved === "light" || saved === "dark" ? saved : "system";
  } catch {
    return "system";
  }
}

export function applyChoice(choice: ThemeChoice) {
  try {
    if (choice === "system") localStorage.removeItem(STORAGE_KEY);
    else localStorage.setItem(STORAGE_KEY, choice);
  } catch {
    // Private browsing can block storage; the choice still applies until the page reloads.
  }
  setThemeAttribute(choice);
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

/** Sets data-theme on <html>, which globals.css reads. No attribute means follow the system. */
export function setThemeAttribute(choice: ThemeChoice) {
  const root = document.documentElement;
  if (choice === "system") delete root.dataset.theme;
  else root.dataset.theme = choice;
}

/** For useSyncExternalStore: fires on this tab's changes and on changes made in other tabs. */
export function subscribeToChoice(onChange: () => void) {
  window.addEventListener(CHANGE_EVENT, onChange);
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener(CHANGE_EVENT, onChange);
    window.removeEventListener("storage", onChange);
  };
}

/** The theme actually showing, for things outside our CSS such as Paddle's checkout frame. */
export function resolvedTheme(): "light" | "dark" {
  const choice = document.documentElement.dataset.theme;
  if (choice === "light" || choice === "dark") return choice;
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}
