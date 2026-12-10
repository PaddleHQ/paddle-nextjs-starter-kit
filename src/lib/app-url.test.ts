import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
const { resolveAppURL } = await import("./app-url");

const vercel = {
  VERCEL_PROJECT_PRODUCTION_URL: "aeroedit.com",
  VERCEL_BRANCH_URL: "aeroedit-git-main-team.vercel.app",
  VERCEL_URL: "aeroedit-abc123-team.vercel.app",
};

describe("resolveAppURL", () => {
  it("uses BETTER_AUTH_URL when it's set", () => {
    expect(resolveAppURL({ BETTER_AUTH_URL: "http://localhost:3000" })).toEqual({
      url: "http://localhost:3000",
      trustedOrigins: [],
    });
  });

  it("uses the production URL for a production deployment", () => {
    expect(resolveAppURL({ ...vercel, VERCEL_ENV: "production" }).url).toBe("https://aeroedit.com");
  });

  it("uses the branch URL for a preview deployment", () => {
    expect(resolveAppURL({ ...vercel, VERCEL_ENV: "preview" }).url).toBe("https://aeroedit-git-main-team.vercel.app");
  });

  it("trusts every URL a deployment answers on", () => {
    expect(resolveAppURL({ ...vercel, VERCEL_ENV: "preview" }).trustedOrigins).toEqual([
      "https://aeroedit.com",
      "https://aeroedit-git-main-team.vercel.app",
      "https://aeroedit-abc123-team.vercel.app",
    ]);
  });
});
