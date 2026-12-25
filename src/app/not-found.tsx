import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { ROUTES } from "@/lib/constants";
import { cn } from "@/lib/utils";

export default function NotFound() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-4 px-4 text-center">
      <p className="text-4xl font-semibold tracking-tight">404</p>
      <p className="max-w-sm text-muted-foreground">
        This page does not exist or you do not have access to it.
      </p>
      <Link href={ROUTES.DASHBOARD} className={cn(buttonVariants(), "h-11 px-5")}>
        Go to dashboard
      </Link>
    </main>
  );
}
