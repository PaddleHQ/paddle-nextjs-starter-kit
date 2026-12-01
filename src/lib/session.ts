import { io } from "next/cache";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth, type Session } from "@/lib/auth";

export async function getSession(): Promise<Session | null> {
  const requestHeaders = await headers();
  // Better Auth checks expiry against the clock. A prefetch can render with headers, so keep that out of prerenders too.
  await io();
  return auth.api.getSession({ headers: requestHeaders });
}

/** Use in every protected page and server action: `proxy.ts` only checks that a session cookie exists. */
export async function requireSession(): Promise<Session> {
  const session = await getSession();
  if (!session) redirect("/login");
  return session;
}
