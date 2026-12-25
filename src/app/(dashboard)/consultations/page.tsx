import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { CalendarPlus } from "lucide-react";
import { StatusBadge } from "@/components/consultations/status-badge";
import {
  PageHeaderSkeleton,
  TableSkeleton,
} from "@/components/dashboard/page-skeletons";
import { buttonVariants } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { createClient, getCurrentProfile } from "@/lib/supabase/server";
import { enrichConsultations } from "@/lib/consultations";
import {
  CONSULTATION_STATUSES,
  ROUTES,
  ROLES,
  STATUS_LABELS,
  type ConsultationStatus,
} from "@/lib/constants";
import { cn, formatDate } from "@/lib/utils";

export const metadata: Metadata = { title: "Consultations" };

type PageProps = {
  searchParams: Promise<{ status?: string }>;
};

function FilterLink({
  href,
  label,
  active,
}: {
  href: string;
  label: string;
  active: boolean;
}) {
  return (
    <Link
      href={href}
      aria-current={active ? "true" : undefined}
      className={cn(
        "inline-flex min-h-11 items-center rounded-full border px-4 text-sm font-medium transition-colors",
        "focus-visible:outline-2 focus-visible:outline-ring",
        active
          ? "border-primary bg-primary text-primary-foreground hover:bg-primary/90"
          : "border-border bg-background text-muted-foreground hover:bg-accent hover:text-accent-foreground"
      )}
    >
      {label}
    </Link>
  );
}

async function ConsultationsList({ searchParams }: PageProps) {
  const profile = await getCurrentProfile();
  if (!profile) return null;

  const { status: statusParam } = await searchParams;
  const activeStatus =
    statusParam &&
    (CONSULTATION_STATUSES as readonly string[]).includes(statusParam)
      ? (statusParam as ConsultationStatus)
      : null;

  const supabase = await createClient();

  let query = supabase
    .from("consultations")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(200);

  if (profile.role === ROLES.STUDENT) {
    query = query.eq("student_id", profile.id);
  } else if (profile.role === ROLES.FACULTY) {
    query = query.eq("faculty_id", profile.id);
  }

  if (activeStatus) {
    query = query.eq("status", activeStatus);
  }

  const { data: rows } = await query;
  const consultations = await enrichConsultations(supabase, rows ?? []);

  const isStudent = profile.role === ROLES.STUDENT;
  const isFaculty = profile.role === ROLES.FACULTY;

  const heading = isFaculty
    ? "Requests assigned to you"
    : isStudent
      ? "Your consultation requests"
      : "All consultation requests";

  const filterHref = (status: ConsultationStatus | null) =>
    status ? `${ROUTES.CONSULTATIONS}?status=${status}` : ROUTES.CONSULTATIONS;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Consultations</h1>
          <p className="mt-1 text-sm text-muted-foreground">{heading}</p>
        </div>
        {isStudent ? (
          <Link
            href={ROUTES.NEW_CONSULTATION}
            className={cn(buttonVariants(), "h-11 px-5")}
          >
            <CalendarPlus className="mr-2 size-4" aria-hidden="true" />
            New request
          </Link>
        ) : null}
      </div>

      <div className="flex flex-wrap gap-2" aria-label="Filter by status">
        <FilterLink
          href={filterHref(null)}
          label="All"
          active={activeStatus === null}
        />
        {CONSULTATION_STATUSES.map((status) => (
          <FilterLink
            key={status}
            href={filterHref(status)}
            label={STATUS_LABELS[status]}
            active={activeStatus === status}
          />
        ))}
      </div>

      {consultations.length === 0 ? (
        <div className="rounded-lg border border-dashed p-8 text-center">
          <p className="font-medium">
            {activeStatus
              ? `No consultations with status ${STATUS_LABELS[activeStatus]}`
              : "No consultation requests yet"}
          </p>
          <p className="mx-auto mt-1 max-w-sm text-sm text-muted-foreground">
            {isStudent
              ? "Submit a request to a faculty member and track its progress here."
              : isFaculty
                ? "New student requests will appear here for your review."
                : "Requests submitted by students will appear here."}
          </p>
          {isStudent ? (
            <Link
              href={ROUTES.NEW_CONSULTATION}
              className={cn(buttonVariants({ variant: "outline" }), "mt-4 h-11 px-5")}
            >
              Submit a request
            </Link>
          ) : null}
        </div>
      ) : (
        <div className="rounded-lg border bg-background">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>
                  {isFaculty ? "Student" : isStudent ? "Faculty" : "Student / Faculty"}
                </TableHead>
                <TableHead>Date</TableHead>
                <TableHead className="hidden md:table-cell">Purpose</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {consultations.map((item) => (
                <TableRow key={item.id}>
                  <TableCell className="font-medium">
                    <Link
                      href={`${ROUTES.CONSULTATIONS}/${item.id}`}
                      className="underline-offset-4 hover:underline"
                    >
                      {isFaculty
                        ? (item.student?.full_name ?? "Unknown student")
                        : isStudent
                          ? (item.faculty?.full_name ?? "Unknown faculty")
                          : `${item.student?.full_name ?? "Unknown"} with ${item.faculty?.full_name ?? "Unknown"}`}
                    </Link>
                  </TableCell>
                  <TableCell>{formatDate(item.consultation_date)}</TableCell>
                  <TableCell className="hidden max-w-xs truncate md:table-cell">
                    {item.purpose}
                  </TableCell>
                  <TableCell>
                    <StatusBadge status={item.status as ConsultationStatus} />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  );
}

export default function ConsultationsPage(props: PageProps) {
  return (
    <Suspense
      fallback={
        <div className="space-y-6">
          <PageHeaderSkeleton />
          <TableSkeleton />
        </div>
      }
    >
      <ConsultationsList {...props} />
    </Suspense>
  );
}
