import { Suspense } from "react";
import type { Metadata } from "next";
import { LoginForm } from "@/components/auth/login-form";
import { Skeleton } from "@/components/ui/skeleton";

export const metadata: Metadata = {
  title: "Sign in",
};

export default function LoginPage() {
  return (
    <section aria-labelledby="login-heading" className="space-y-6">
      <div className="space-y-1">
        <h2 id="login-heading" className="text-lg font-semibold tracking-tight">
          Sign in with your university email
        </h2>
        <p className="text-sm text-muted-foreground">
          Students and faculty members use the email address issued by the university.
        </p>
      </div>
      <Suspense fallback={<Skeleton className="h-72 w-full" />}>
        <LoginForm />
      </Suspense>
    </section>
  );
}
