"use client";

import { useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ChevronDown, LogOut, User } from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { signOutAction } from "@/lib/actions/auth.actions";
import { getInitials } from "@/lib/utils";
import { ROUTES } from "@/lib/constants";
import type { Profile } from "@/types";

function roleLabel(role: Profile["role"]): string {
  if (role === "admin") return "Administrator";
  if (role === "faculty") return "Faculty member";
  return "Student";
}

export function UserMenu({ profile }: { profile: Profile }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  function handleSignOut() {
    startTransition(async () => {
      await signOutAction();
      router.refresh();
    });
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button
            type="button"
            variant="ghost"
            className="h-11 gap-2 px-2"
            aria-label="Account menu"
          />
        }
      >
        <Avatar size="sm" aria-hidden="true">
          <AvatarFallback>{getInitials(profile.full_name)}</AvatarFallback>
        </Avatar>
        <span className="hidden max-w-40 flex-col items-start sm:flex">
          <span className="w-full truncate text-sm font-medium">
            {profile.full_name}
          </span>
          <span className="text-xs text-muted-foreground">
            {roleLabel(profile.role)}
          </span>
        </span>
        <ChevronDown className="text-muted-foreground" aria-hidden="true" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56">
        <DropdownMenuLabel>
          <span className="block truncate">{profile.full_name}</span>
          <span className="block truncate text-xs font-normal text-muted-foreground">
            {profile.email}
          </span>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem render={<Link href={ROUTES.PROFILE} />}>
          <User aria-hidden="true" />
          My profile
        </DropdownMenuItem>
        <DropdownMenuItem onClick={handleSignOut} disabled={isPending}>
          <LogOut aria-hidden="true" />
          {isPending ? "Signing out..." : "Sign out"}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
