import "server-only";
import { env } from "@/env";

interface UrlVars {
  BETTER_AUTH_URL?: string;
  VERCEL_ENV?: string;
  VERCEL_PROJECT_PRODUCTION_URL?: string;
  VERCEL_BRANCH_URL?: string;
  VERCEL_URL?: string;
}

const https = (host: string | undefined) => (host ? `https://${host}` : undefined);

/**
 * BETTER_AUTH_URL wins. On Vercel it can stay unset, because nobody knows their project's URL before the first deploy
 * and Vercel sets these hostnames on every deployment.
 */
export function resolveAppURL(vars: UrlVars): { url: string | undefined; trustedOrigins: string[] } {
  const production = https(vars.VERCEL_PROJECT_PRODUCTION_URL);
  const deployment = https(vars.VERCEL_BRANCH_URL ?? vars.VERCEL_URL);
  const url = vars.BETTER_AUTH_URL ?? (vars.VERCEL_ENV === "production" ? production : deployment);
  // A deployment answers on all of these, so sign-in has to accept a form posted from any of them.
  const vercelOrigins = [production, https(vars.VERCEL_BRANCH_URL), https(vars.VERCEL_URL)];
  const trustedOrigins = [...new Set(vercelOrigins.filter((origin): origin is string => Boolean(origin)))];
  return { url, trustedOrigins };
}

export const appURL = resolveAppURL({ ...process.env, BETTER_AUTH_URL: env.BETTER_AUTH_URL });
