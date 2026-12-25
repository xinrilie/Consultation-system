import { Suspense, type ReactNode } from "react";
import { redirect } from "next/navigation";
import { AppShell } from "@/components/layout/app-shell";
import { Skeleton } from "@/components/ui/skeleton";
import { getCurrentProfile } from "@/lib/supabase/server";
import { ROUTES } from "@/lib/constants";

function ShellFallback() {
  return (
    <div className="min-h-screen bg-muted/40" aria-hidden="true">
      <div className="hidden lg:block lg:pl-64">
        <div className="mx-auto max-w-6xl space-y-6 px-6 py-8">
          <Skeleton className="h-8 w-64" />
          <Skeleton className="h-40 w-full" />
        </div>
      </div>
      <div className="px-4 py-6 lg:hidden">
        <Skeleton className="h-40 w-full" />
      </div>
    </div>
  );
}

async function AuthenticatedShell({ children }: { children: ReactNode }) {
  const profile = await getCurrentProfile();

  if (!profile) {
    redirect(ROUTES.LOGIN);
  }

  return <AppShell profile={profile}>{children}</AppShell>;
}

export default function DashboardLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense fallback={<ShellFallback />}>
      <AuthenticatedShell>{children}</AuthenticatedShell>
    </Suspense>
  );
}
