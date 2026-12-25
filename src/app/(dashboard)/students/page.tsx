import { Suspense } from "react";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Search } from "lucide-react";
import {
  PageHeaderSkeleton,
  TableSkeleton,
} from "@/components/dashboard/page-skeletons";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { createClient, getCurrentProfile } from "@/lib/supabase/server";
import { ROUTES, ROLES } from "@/lib/constants";

export const metadata: Metadata = { title: "Students" };

type PageProps = {
  searchParams: Promise<{ q?: string }>;
};

async function StudentsList({ searchParams }: PageProps) {
  const profile = await getCurrentProfile();
  if (!profile) return null;

  if (profile.role !== ROLES.ADMIN) {
    redirect(ROUTES.DASHBOARD);
  }

  const { q } = await searchParams;
  const term = q?.trim() ?? "";

  const supabase = await createClient();
  let query = supabase
    .from("profiles")
    .select("id, full_name, email, student_id, department, faculty_name")
    .eq("role", ROLES.STUDENT)
    .order("full_name", { ascending: true })
    .limit(200);

  if (term) {
    query = query.or(
      `full_name.ilike.%${term}%,student_id.ilike.%${term}%`
    );
  }

  const { data: students } = await query;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Students</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Student accounts registered in the system.
        </p>
      </div>

      <form method="get" role="search" className="flex max-w-md items-end gap-3">
        <div className="w-full space-y-2">
          <Label htmlFor="student-search">Search students</Label>
          <div className="relative">
            <Search
              className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden="true"
            />
            <Input
              id="student-search"
              name="q"
              type="search"
              defaultValue={term}
              placeholder="Name or student ID"
              className="h-11 pl-9"
            />
          </div>
        </div>
        <button
          type="submit"
          className="inline-flex h-11 shrink-0 cursor-pointer items-center rounded-lg border border-input bg-background px-4 text-sm font-medium transition-colors hover:bg-accent focus-visible:outline-2 focus-visible:outline-ring"
        >
          Search
        </button>
      </form>

      {!students || students.length === 0 ? (
        <div className="rounded-lg border border-dashed p-8 text-center">
          <p className="font-medium">
            {term ? `No students match "${term}"` : "No students registered yet"}
          </p>
          <p className="mx-auto mt-1 max-w-sm text-sm text-muted-foreground">
            {term
              ? "Try a different search term."
              : "Students appear here after they create an account with the student role."}
          </p>
        </div>
      ) : (
        <div className="rounded-lg border bg-background">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead className="hidden md:table-cell">Email</TableHead>
                <TableHead className="hidden lg:table-cell">Student ID</TableHead>
                <TableHead>Department</TableHead>
                <TableHead className="hidden lg:table-cell">Faculty</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {students.map((student) => (
                <TableRow key={student.id}>
                  <TableCell className="font-medium">{student.full_name}</TableCell>
                  <TableCell className="hidden md:table-cell">{student.email}</TableCell>
                  <TableCell className="hidden lg:table-cell">
                    {student.student_id ?? "-"}
                  </TableCell>
                  <TableCell>{student.department ?? "-"}</TableCell>
                  <TableCell className="hidden lg:table-cell">
                    {student.faculty_name ?? "-"}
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

export default function StudentsPage(props: PageProps) {
  return (
    <Suspense
      fallback={
        <div className="space-y-6">
          <PageHeaderSkeleton />
          <TableSkeleton />
        </div>
      }
    >
      <StudentsList {...props} />
    </Suspense>
  );
}
