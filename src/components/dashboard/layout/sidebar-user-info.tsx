import { LogOut } from "lucide-react";
import { signOut } from "@/app/(auth)/actions";
import { Button } from "@/components/ui/button";
import { requireSession } from "@/lib/session";

export async function SidebarUserInfo() {
  const { user } = await requireSession();
  return (
    <div className="flex items-center justify-between gap-2 border-t border-border pt-6 pl-3 text-sm">
      <div className="flex min-w-0 flex-col">
        <span className="truncate font-medium">{user.name}</span>
        <span className="truncate text-muted-foreground">{user.email}</span>
      </div>
      <form action={signOut}>
        <Button type="submit" variant="ghost" size="icon" aria-label="Log out" className="text-muted-foreground">
          <LogOut aria-hidden strokeWidth={1.75} className="size-4" />
        </Button>
      </form>
    </div>
  );
}
