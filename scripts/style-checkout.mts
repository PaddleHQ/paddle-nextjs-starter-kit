// `pnpm checkout:style`: styles Paddle's inline checkout to match the site, in light and dark mode.
// Paddle stores these styles per account, so they also change every other inline and hosted checkout on it.

import nextEnv from "@next/env";

// The colour tokens from src/app/globals.css. Paddle takes 6-digit hex only, so the hover shades are pre-mixed.
const LIGHT = {
  background: "#ffffff",
  foreground: "#111318",
  primary: "#111318",
  primaryForeground: "#ffffff",
  // bg-primary/90 over the page background.
  primaryHover: "#292b2f",
  muted: "#f4f4f5",
  mutedForeground: "#5f6368",
  border: "#e4e4e7",
  input: "#d4d4d8",
};

const DARK: typeof LIGHT = {
  background: "#000000",
  foreground: "#f5f5f5",
  primary: "#ffffff",
  primaryForeground: "#000000",
  primaryHover: "#e6e6e6",
  muted: "#141414",
  mutedForeground: "#a0a0a0",
  border: "#2a2a2a",
  input: "#333333",
};

type Theme = typeof LIGHT;

// Sizes follow the site's buttons and form fields: 48px tall with 10px corners.
const SHARED = {
  globals: {
    // Paddle offers a fixed list of fonts. This is the nearest to Instrument Sans.
    font_family: "Helvetica Neue, HelveticaNeue, Helvetica, Arial, sans-serif",
    // The card around the frame already pads it.
    use_container_padding: false,
  },
  buttons: {
    width: "100%",
    focus_enabled: true,
    primary: { border_radius: "10px", border_width: "1px", font_size: "15px", height: "48px" },
    secondary: { border_radius: "10px", border_width: "1px", font_size: "14px", height: "40px" },
  },
  inputs: {
    border_radius: "10px",
    border_width: "1px",
    box_shadow: false,
    // Below 16px, iOS zooms the page when a field is focused.
    font_size: "16px",
    height: "48px",
    checkbox: { border_radius: "4px" },
  },
  labels: { font_size: "14px", font_weight: "normal", position: "top-left", visible: true },
  links: { font_size: "14px" },
  notifications: { container: { border_radius: "10px" }, text: { font_size: "14px" } },
};

function colors(theme: Theme, notification: { background: string; border: string }) {
  return {
    buttons: {
      payment_method: { border_color: theme.foreground },
      primary: {
        background_color: theme.primary,
        background_color_hover: theme.primaryHover,
        border_color: theme.primary,
        border_color_hover: theme.primaryHover,
        color: theme.primaryForeground,
        color_hover: theme.primaryForeground,
      },
      secondary: {
        background_color: theme.background,
        background_color_hover: theme.muted,
        border_color: theme.input,
        border_color_hover: theme.input,
        color: theme.foreground,
        color_hover: theme.foreground,
      },
    },
    globals: { focus_border_color_active: theme.foreground, focus_box_shadow_color_active: theme.border },
    inputs: {
      background_color: theme.background,
      border_color: theme.input,
      color: theme.foreground,
      checkbox: { background_color: theme.background },
      text: { placeholder_color: theme.mutedForeground },
    },
    labels: { color: theme.mutedForeground },
    links: { color: theme.foreground, color_hover: theme.mutedForeground },
    notifications: {
      container: { background_color: notification.background, border_color: notification.border },
    },
  };
}

const STYLES = {
  shared: SHARED,
  modes: {
    light: colors(LIGHT, { background: LIGHT.muted, border: LIGHT.border }),
    // Message text colour can't be set, and Paddle's own dark default keeps messages on white, so stay light here.
    dark: colors(DARK, { background: LIGHT.muted, border: DARK.border }),
  },
};

const API_URL = { sandbox: "https://sandbox-api.paddle.com", production: "https://api.paddle.com" };

nextEnv.loadEnvConfig(process.cwd());

const apiKey = process.env.PADDLE_API_KEY;
const environment = process.env.NEXT_PUBLIC_PADDLE_ENV;
if (!apiKey || (environment !== "sandbox" && environment !== "production")) {
  console.error("Set PADDLE_API_KEY and NEXT_PUBLIC_PADDLE_ENV in .env.local before styling checkout.");
  process.exit(1);
}

interface PaddleError {
  error?: { code?: string; detail?: string; errors?: { field: string; message: string }[] };
}

async function main() {
  console.log(`Styling the Paddle ${environment} inline checkout…`);
  // The Node SDK has no method for inline checkout styles yet, so this calls the API directly.
  const response = await fetch(`${API_URL[environment as keyof typeof API_URL]}/checkout-styles`, {
    method: "PATCH",
    headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json", "Paddle-Version": "1" },
    body: JSON.stringify(STYLES),
  });

  if (response.ok) {
    console.log("Done. Open a checkout page to see the new styles.");
    return;
  }

  const { error } = (await response.json().catch(() => ({}))) as PaddleError;
  console.error(`Paddle refused the styles (${response.status} ${error?.code ?? response.statusText}): ${error?.detail ?? ""}`);
  for (const field of error?.errors ?? []) console.error(`  ${field.field}: ${field.message}`);
  if (response.status === 403) console.error("Give the API key the checkout_settings.write permission, then run this again.");
  process.exit(1);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
