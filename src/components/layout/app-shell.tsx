"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  CalendarPlus,
  CalendarRange,
  GraduationCap,
  LayoutDashboard,
  Menu,
  User,
  Users,
  X,
} from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { ThemeToggle } from "@/components/theme-toggle";
import { NotificationsDropdown } from "@/components/layout/notifications-dropdown";
import { UserMenu } from "@/components/layout/user-menu";
import { APP_NAME, ROUTES, ROLES } from "@/lib/constants";
import { cn, getInitials } from "@/lib/utils";
import type { Profile } from "@/types";

type NavItem = {
  href: string;
  label: string;
  icon: typeof LayoutDashboard;
  roles?: readonly string[];
};

const NAV_ITEMS: NavItem[] = [
  { href: ROUTES.DASHBOARD, label: "Dashboard", icon: LayoutDashboard },
  { href: ROUTES.CONSULTATIONS, label: "Consultations", icon: CalendarRange },
  {
    href: ROUTES.NEW_CONSULTATION,
    label: "New request",
    icon: CalendarPlus,
    roles: [ROLES.STUDENT],
  },
  {
    href: ROUTES.FACULTY,
    label: "Faculty",
    icon: GraduationCap,
    roles: [ROLES.ADMIN],
  },
  {
    href: ROUTES.STUDENTS,
    label: "Students",
    icon: Users,
    roles: [ROLES.ADMIN],
  },
  { href: ROUTES.PROFILE, label: "My profile", icon: User },
];

function isActive(pathname: string, href: string): boolean {
  if (href === ROUTES.DASHBOARD) return pathname === href;
  return pathname === href || pathname.startsWith(`${href}/`);
}

function NavList({
  profile,
  onNavigate,
}: {
  profile: Profile;
  onNavigate?: () => void;
}) {
  const pathname = usePathname();
  const items = NAV_ITEMS.filter(
    (item) => !item.roles || item.roles.includes(profile.role)
  );

  return (
    <nav aria-label="Primary" className="space-y-1">
      {items.map((item) => {
        const Icon = item.icon;
        const active = isActive(pathname, item.href);
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onNavigate}
            aria-current={active ? "page" : undefined}
            className={cn(
              "flex min-h-11 items-center gap-3 rounded-lg px-3 text-sm font-medium transition-colors",
              "hover:bg-accent hover:text-accent-foreground",
              "focus-visible:outline-2 focus-visible:outline-ring",
              active
                ? "bg-primary text-primary-foreground hover:bg-primary/90 hover:text-primary-foreground"
                : "text-muted-foreground"
            )}
          >
            <Icon className="size-4 shrink-0" aria-hidden="true" />
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}

function SidebarContent({
  profile,
  onNavigate,
}: {
  profile: Profile;
  onNavigate?: () => void;
}) {
  return (
    <div className="flex h-full flex-col gap-4 p-4">
      <Link
        href={ROUTES.DASHBOARD}
        onClick={onNavigate}
        className="flex min-h-11 items-center gap-2 rounded-lg px-1 focus-visible:outline-2 focus-visible:outline-ring"
      >
        <span className="flex size-9 items-center justify-center rounded-lg bg-primary text-primary-foreground">
          <GraduationCap className="size-5" aria-hidden="true" />
        </span>
        <span className="text-base font-semibold tracking-tight">{APP_NAME}</span>
      </Link>

      <Separator />

      <NavList profile={profile} onNavigate={onNavigate} />

      <div className="mt-auto flex items-center gap-3 rounded-lg bg-muted/60 px-3 py-3">
        <Avatar aria-hidden="true">
          <AvatarFallback>{getInitials(profile.full_name)}</AvatarFallback>
        </Avatar>
        <div className="min-w-0">
          <p className="truncate text-sm font-medium">{profile.full_name}</p>
          <p className="truncate text-xs text-muted-foreground">{profile.email}</p>
        </div>
      </div>
    </div>
  );
}

export function AppShell({
  profile,
  children,
}: {
  profile: Profile;
  children: ReactNode;
}) {
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  return (
    <div className="min-h-screen bg-muted/40">
      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 border-r border-border bg-background lg:block">
        <SidebarContent profile={profile} />
      </aside>

      <div className="lg:pl-64">
        <header className="sticky top-0 z-20 border-b border-border bg-background/95 backdrop-blur">
          <div className="flex h-16 items-center gap-2 px-4 sm:px-6">
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="min-h-11 min-w-11 lg:hidden"
              aria-label={mobileNavOpen ? "Close menu" : "Open menu"}
              aria-expanded={mobileNavOpen}
              onClick={() => setMobileNavOpen((open) => !open)}
            >
              {mobileNavOpen ? (
                <X aria-hidden="true" />
              ) : (
                <Menu aria-hidden="true" />
              )}
            </Button>

            <Link
              href={ROUTES.DASHBOARD}
              className="flex items-center gap-2 rounded-lg focus-visible:outline-2 focus-visible:outline-ring lg:hidden"
            >
              <span className="flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                <GraduationCap className="size-4" aria-hidden="true" />
              </span>
              <span className="font-semibold tracking-tight">{APP_NAME}</span>
            </Link>

            <div className="ml-auto flex items-center gap-1">
              <NotificationsDropdown userId={profile.id} />
              <ThemeToggle />
              <UserMenu profile={profile} />
            </div>
          </div>

          {mobileNavOpen ? (
            <div className="border-t border-border bg-background px-4 py-3 lg:hidden">
              <NavList
                profile={profile}
                onNavigate={() => setMobileNavOpen(false)}
              />
            </div>
          ) : null}
        </header>

        <main className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 sm:py-8">
          {children}
        </main>
      </div>
    </div>
  );
}
