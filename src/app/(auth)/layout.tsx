import { redirect } from "next/navigation";
import { Suspense } from "react";
import { getSession } from "@/lib/session";

export default function AuthLayout({ children }: LayoutProps<"/">) {
  return (
    <>
      <Suspense fallback={null}>
        <RedirectIfSignedIn />
      </Suspense>
      <main className="px-4 pb-24">{children}</main>
    </>
  );
}

// A real session check, not the cookie test proxy.ts uses: a stale cookie would otherwise bounce between /login and /dashboard.
async function RedirectIfSignedIn() {
  if (await getSession()) redirect("/dashboard");
  return null;
}
