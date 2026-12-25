import { Suspense } from "react";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { ConsultationForm } from "@/components/consultations/consultation-form";
import { FormSkeleton, PageHeaderSkeleton } from "@/components/dashboard/page-skeletons";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { createClient, getCurrentProfile } from "@/lib/supabase/server";
import { ROUTES, ROLES } from "@/lib/constants";

export const metadata: Metadata = { title: "New consultation request" };

async function NewConsultation() {
  const profile = await getCurrentProfile();
  if (!profile) return null;

  if (profile.role !== ROLES.STUDENT) {
    redirect(ROUTES.CONSULTATIONS);
  }

  const supabase = await createClient();
  const { data: facultyOptions } = await supabase
    .from("profiles")
    .select("id, full_name, specialization, department")
    .eq("role", ROLES.FACULTY)
    .order("full_name", { ascending: true });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">
          New consultation request
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Choose a faculty member, pick a date, and describe what you want to discuss.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Request details</CardTitle>
          <CardDescription>
            The faculty member receives a notification as soon as you submit.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ConsultationForm facultyOptions={facultyOptions ?? []} />
        </CardContent>
      </Card>
    </div>
  );
}

export default function NewConsultationPage() {
  return (
    <Suspense
      fallback={
        <div className="space-y-6">
          <PageHeaderSkeleton />
          <FormSkeleton />
        </div>
      }
    >
      <NewConsultation />
    </Suspense>
  );
}
