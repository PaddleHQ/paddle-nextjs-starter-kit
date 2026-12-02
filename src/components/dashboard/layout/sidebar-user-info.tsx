import { LogOut } from "lucide-react";
import { signOut } from "@/app/(auth)/actions";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { requireSession } from "@/lib/session";

export async function SidebarUserInfo() {
  const { user } = await requireSession();
  return (
    <div className="flex flex-col items-start px-2 pb-8 text-sm font-medium lg:px-4">
      <Separator className="dashboard-sidebar-highlight relative mt-6 bg-[#283031]" />
      <div className="mt-6 flex w-full flex-row items-center justify-between gap-2">
        <div className="flex min-w-0 flex-col items-start justify-center">
          <div className="w-full truncate text-sm leading-5 font-semibold">{user.name}</div>
          <div className="w-full truncate text-sm leading-5 text-muted-foreground">{user.email}</div>
        </div>
        <form action={signOut}>
          <Button type="submit" variant="ghost" size="icon" aria-label="Log out" className="text-muted-foreground">
            <LogOut className="size-6" />
          </Button>
        </form>
      </div>
    </div>
  );
}
