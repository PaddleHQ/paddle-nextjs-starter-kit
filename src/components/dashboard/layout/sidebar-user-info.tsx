import { LogOut } from "lucide-react";
import { signOut } from "@/app/(auth)/actions";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { requireSession } from "@/lib/session";

export async function SidebarUserInfo() {
  const { user } = await requireSession();
  return (
    <div className="flex flex-col items-start px-2 pb-8 text-sm font-medium lg:px-4">
      <Separator className="relative mt-6 bg-[#283031] after:absolute after:top-0 after:left-1/2 after:-ml-[124px] after:h-px after:w-[248px] after:bg-linear-to-r/srgb after:from-transparent after:from-15% after:via-highlight/60 after:via-50% after:to-transparent after:to-85%" />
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
