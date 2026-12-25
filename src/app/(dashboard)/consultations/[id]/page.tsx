import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { CancelConsultationButton } from "@/components/consultations/cancel-consultation-button";
import { ReviewActions } from "@/components/consultations/review-actions";
import { StatusBadge } from "@/components/consultations/status-badge";
import {
  FormSkeleton,
  PageHeaderSkeleton,
} from "@/components/dashboard/page-skeletons";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { createClient, getCurrentProfile } from "@/lib/supabase/server";
import { enrichConsultations } from "@/lib/consultations";
import { ROUTES, ROLES, type ConsultationStatus } from "@/lib/constants";
import { formatDate, formatDateTime, formatTime } from "@/lib/utils";

export const metadata: Metadata = { title: "Consultation detail" };

type PageProps = {
  params: Promise<{ id: string }>;
};

function DetailRow({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-sm text-muted-foreground">{label}</dt>
      <dd className="mt-1 text-sm font-medium">{value}</dd>
    </div>
  );
}

async function ConsultationDetail({ params }: PageProps) {
  const { id } = await params;
  const profile = await getCurrentProfile();
  if (!profile) return null;

  const supabase = await createClient();
  const { data: row } = await supabase
    .from("consultations")
    .select("*")
    .eq("id", id)
    .single();

  if (!row) {
    notFound();
  }

  const [consultation] = await enrichConsultations(supabase, [row]);
  if (!consultation) {
    notFound();
  }

  const isStudentOwner =
    profile.role === ROLES.STUDENT && consultation.student_id === profile.id;
  const isFacultyOwner =
    profile.role === ROLES.FACULTY && consultation.faculty_id === profile.id;
  const canCancel = isStudentOwner && consultation.status === "pending";
  const canReview = isFacultyOwner && consultation.status === "pending";

  const timeRange =
    consultation.start_time || consultation.end_time
      ? `${formatTime(consultation.start_time)} - ${formatTime(consultation.end_time)}`
      : "Not specified";

  return (
    <div className="space-y-6">
      <div>
        <Link
          href={ROUTES.CONSULTATIONS}
          className="inline-flex min-h-11 items-center gap-2 text-sm font-medium text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
        >
          <ArrowLeft className="size-4" aria-hidden="true" />
          Back to consultations
        </Link>
        <div className="mt-2 flex flex-wrap items-center gap-3">
          <h1 className="text-2xl font-semibold tracking-tight">
            Consultation on {formatDate(consultation.consultation_date)}
          </h1>
          <StatusBadge status={consultation.status as ConsultationStatus} />
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Details</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <dl className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            <DetailRow
              label="Student"
              value={
                consultation.student
                  ? `${consultation.student.full_name}${consultation.student.student_id ? ` (${consultation.student.student_id})` : ""}`
                  : "Unknown"
              }
            />
            <DetailRow
              label="Faculty member"
              value={
                consultation.faculty
                  ? `${consultation.faculty.full_name}${consultation.faculty.specialization ? ` - ${consultation.faculty.specialization}` : ""}`
                  : "Unknown"
              }
            />
            <DetailRow label="Date" value={formatDate(consultation.consultation_date)} />
            <DetailRow label="Time" value={timeRange} />
            <DetailRow
              label="Submitted"
              value={formatDateTime(consultation.created_at)}
            />
            <DetailRow label="Last updated" value={formatDateTime(consultation.updated_at)} />
          </dl>

          <Separator />

          <div>
            <h2 className="text-sm font-medium text-muted-foreground">Purpose</h2>
            <p className="mt-2 whitespace-pre-wrap text-sm leading-6">
              {consultation.purpose}
            </p>
          </div>

          {consultation.rejection_reason ? (
            <div>
              <h2 className="text-sm font-medium text-muted-foreground">
                Reason for rejection
              </h2>
              <p className="mt-2 whitespace-pre-wrap text-sm leading-6">
                {consultation.rejection_reason}
              </p>
            </div>
          ) : null}

          {consultation.notes ? (
            <div>
              <h2 className="text-sm font-medium text-muted-foreground">
                Faculty notes
              </h2>
              <p className="mt-2 whitespace-pre-wrap text-sm leading-6">
                {consultation.notes}
              </p>
            </div>
          ) : null}

          {canReview || canCancel ? (
            <>
              <Separator />
              <div className="space-y-3">
                <h2 className="text-sm font-medium">Your action</h2>
                {canReview ? (
                  <ReviewActions consultationId={consultation.id} />
                ) : null}
                {canCancel ? (
                  <CancelConsultationButton consultationId={consultation.id} />
                ) : null}
              </div>
            </>
          ) : null}
        </CardContent>
      </Card>
    </div>
  );
}

export default function ConsultationDetailPage(props: PageProps) {
  return (
    <Suspense
      fallback={
        <div className="space-y-6">
          <PageHeaderSkeleton />
          <FormSkeleton />
        </div>
      }
    >
      <ConsultationDetail {...props} />
    </Suspense>
  );
}
