import { Suspense } from "react";
import type { Metadata } from "next";
import { FormSkeleton, PageHeaderSkeleton } from "@/components/dashboard/page-skeletons";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { ProfileForm } from "@/components/profile/profile-form";
import { getCurrentProfile } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "My profile" };

async function ProfilePageContent() {
  const profile = await getCurrentProfile();
  if (!profile) return null;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">My profile</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Update the details shown to other members of the university.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Profile details</CardTitle>
          <CardDescription>
            Email, role, and ID number are fixed to your university account.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ProfileForm profile={profile} />
        </CardContent>
      </Card>
    </div>
  );
}

export default function ProfilePage() {
  return (
    <Suspense
      fallback={
        <div className="space-y-6">
          <PageHeaderSkeleton />
          <FormSkeleton />
        </div>
      }
    >
      <ProfilePageContent />
    </Suspense>
  );
}
