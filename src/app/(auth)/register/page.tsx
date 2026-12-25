import type { Metadata } from "next";
import { RegisterForm } from "@/components/auth/register-form";

export const metadata: Metadata = {
  title: "Create account",
};

export default function RegisterPage() {
  return (
    <section aria-labelledby="register-heading" className="space-y-6">
      <div className="space-y-1">
        <h2 id="register-heading" className="text-lg font-semibold tracking-tight">
          Create your account
        </h2>
        <p className="text-sm text-muted-foreground">
          Use your university email. Faculty accounts need a NIP or NIDN and a
          specialization, students need an NPM.
        </p>
      </div>
      <RegisterForm />
    </section>
  );
}
