"use client";

import { useEffect } from "react";
import { Button } from "@/components/ui/button";

export default function DashboardError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="space-y-4" role="alert">
      <h1 className="text-xl font-semibold tracking-tight">
        Something went wrong
      </h1>
      <p className="max-w-md text-sm text-muted-foreground">
        This page could not be loaded. Your data is safe. Try again, and if the
        problem continues, sign out and sign in again.
      </p>
      <Button type="button" className="h-11" onClick={reset}>
        Try again
      </Button>
    </div>
  );
}
