import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import {
  CalendarClock,
  CalendarCheck2,
  CalendarPlus,
  Inbox,
  Users,
  GraduationCap,
} from "lucide-react";
import { StatusBadge } from "@/components/consultations/status-badge";
import {
  PageHeaderSkeleton,
  StatsSkeleton,
  TableSkeleton,
} from "@/components/dashboard/page-skeletons";
import { buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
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
import { ROUTES, ROLES, type ConsultationStatus } from "@/lib/constants";
import { cn, formatDate } from "@/lib/utils";

export const metadata: Metadata = { title: "Dashboard" };

type StatItem = {
  label: string;
  value: number;
  icon: typeof Inbox;
};

async function DashboardHome() {
  const profile = await getCurrentProfile();
  if (!profile) return null;

  const supabase = await createClient();
  const userId = profile.id;
  const userRole = profile.role;

  // Fresh builder per query: Postgrest builders must not be reused
  // after filters are applied.
  function scopedCountQuery() {
    const query = supabase
      .from("consultations")
      .select("id", { count: "exact", head: true });

    if (userRole === ROLES.STUDENT) {
      return query.eq("student_id", userId);
    }
    if (userRole === ROLES.FACULTY) {
      return query.eq("faculty_id", userId);
    }
    return query;
  }

  const [totalResult, pendingResult, approvedResult] = await Promise.all([
    scopedCountQuery(),
    scopedCountQuery().eq("status", "pending"),
    scopedCountQuery().eq("status", "approved"),
  ]);

  const stats: StatItem[] = [
    {
      label: "Total consultations",
      value: totalResult.count ?? 0,
      icon: CalendarClock,
    },
    {
      label: "Pending review",
      value: pendingResult.count ?? 0,
      icon: Inbox,
    },
    {
      label: "Approved",
      value: approvedResult.count ?? 0,
      icon: CalendarCheck2,
    },
  ];

  if (profile.role === ROLES.ADMIN) {
    const [{ count: facultyCount }, { count: studentCount }] =
      await Promise.all([
        supabase
          .from("profiles")
          .select("id", { count: "exact", head: true })
          .eq("role", ROLES.FACULTY),
        supabase
          .from("profiles")
          .select("id", { count: "exact", head: true })
          .eq("role", ROLES.STUDENT),
      ]);

    stats.push(
      {
        label: "Faculty members",
        value: facultyCount ?? 0,
        icon: GraduationCap,
      },
      {
        label: "Students",
        value: studentCount ?? 0,
        icon: Users,
      }
    );
  }

  const recentQuery = supabase
    .from("consultations")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(5);

  const scopedRecent =
    profile.role === ROLES.STUDENT
      ? recentQuery.eq("student_id", profile.id)
      : profile.role === ROLES.FACULTY
        ? recentQuery.eq("faculty_id", profile.id)
        : recentQuery;

  const { data: recentRows } = await scopedRecent;
  const recent = await enrichConsultations(supabase, recentRows ?? []);

  const firstName = profile.full_name.trim().split(" ")[0] ?? profile.full_name;

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">
            Welcome back, {firstName}
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {profile.role === ROLES.ADMIN
              ? "Overview of all consultations in the system."
              : profile.role === ROLES.FACULTY
                ? "Consultation requests assigned to you."
                : "Your consultation requests and their latest status."}
          </p>
        </div>
        {profile.role === ROLES.STUDENT ? (
          <Link
            href={ROUTES.NEW_CONSULTATION}
            className={cn(buttonVariants(), "h-11 px-5")}
          >
            <CalendarPlus className="mr-2 size-4" aria-hidden="true" />
            New consultation request
          </Link>
        ) : null}
      </div>

      <section aria-label="Summary" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <Card key={stat.label}>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  {stat.label}
                </CardTitle>
                <Icon className="size-4 text-muted-foreground" aria-hidden="true" />
              </CardHeader>
              <CardContent>
                <p className="text-2xl font-semibold tracking-tight">{stat.value}</p>
              </CardContent>
            </Card>
          );
        })}
      </section>

      <section aria-labelledby="recent-heading" className="space-y-4">
        <div className="flex items-center justify-between gap-4">
          <h2 id="recent-heading" className="text-base font-semibold tracking-tight">
            Recent consultations
          </h2>
          <Link
            href={ROUTES.CONSULTATIONS}
            className="text-sm font-medium text-primary underline-offset-4 hover:underline"
          >
            View all
          </Link>
        </div>

        {recent.length === 0 ? (
          <div className="rounded-lg border border-dashed p-8 text-center">
            <p className="font-medium">No consultation requests yet</p>
            <p className="mx-auto mt-1 max-w-sm text-sm text-muted-foreground">
              {profile.role === ROLES.STUDENT
                ? "Submit your first request and it will appear here while the faculty member reviews it."
                : "Requests from students will appear here as soon as they are submitted."}
            </p>
            {profile.role === ROLES.STUDENT ? (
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
                    {profile.role === ROLES.FACULTY ? "Student" : "Faculty"}
                  </TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead className="hidden md:table-cell">Purpose</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {recent.map((item) => {
                  const otherPerson =
                    profile.role === ROLES.FACULTY ? item.student : item.faculty;
                  return (
                    <TableRow key={item.id}>
                      <TableCell className="font-medium">
                        <Link
                          href={`${ROUTES.CONSULTATIONS}/${item.id}`}
                          className="underline-offset-4 hover:underline"
                        >
                          {otherPerson?.full_name ?? "Unknown"}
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
                  );
                })}
              </TableBody>
            </Table>
          </div>
        )}
      </section>
    </div>
  );
}

export default function DashboardPage() {
  return (
    <Suspense
      fallback={
        <div className="space-y-6">
          <PageHeaderSkeleton />
          <StatsSkeleton />
          <TableSkeleton />
        </div>
      }
    >
      <DashboardHome />
    </Suspense>
  );
}
