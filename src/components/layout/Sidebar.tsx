"use client";

import React, { useCallback, useEffect, useRef, useState, useTransition } from "react";
import Link from "@/components/common/RouterLink";
import { usePathname, useRouter } from "next/navigation";
import {
  Award,
  BookOpen,
  CalendarCheck,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Contact,
  LayoutGrid,
  Menu,
  Palette,
  Settings,
  Shield,
  Users,
  Wallet,
  X,
} from "lucide-react";
import { getRoleDisplayName } from "@/modules/auth/services/role-ui";
import { BrandEmblem, BrandWordmark } from "@/components/common/Brand";
import { useT } from "@/lib/i18n";
import { focusRing, useDismiss } from "./topbar/TopBarWidgets";
import { SCHOOL_THEMES, setSchoolTheme, useSchoolTheme } from "./school-theme";
// Deep import: the module index also exports server services.
import { AcademicSessionModal } from "@/modules/academics/components/AcademicSessionModal";

const toolButtonClass = `h-8 w-9 shrink-0 cursor-pointer items-center justify-center rounded-md border text-slate-800 transition-colors hover:bg-black/5 ${focusRing}`;
const historyButtonClass = `flex flex-1 cursor-pointer items-center justify-center gap-1 text-[11px] font-semibold tracking-wide whitespace-nowrap uppercase transition-colors hover:bg-black/5 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:bg-transparent ${focusRing} focus-visible:ring-inset`;

// Navigation API (not yet in lib.dom): only the same-origin session entries this tab can reach.
type NavEntry = { url: string | null; index: number };
type NavApi = EventTarget & { entries(): NavEntry[]; currentEntry: NavEntry | null };

/** Whether Back / Fwd stay inside this school's portal; both off where the browser cannot tell. */
function usePortalHistory(schoolSlug: string) {
  const [canGo, setCanGo] = useState({ back: false, forward: false });
  useEffect(() => {
    const nav = (window as unknown as { navigation?: NavApi }).navigation;
    if (!nav) return;
    const inPortal = (entry?: NavEntry) =>
      !!entry?.url && new URL(entry.url).pathname.startsWith(`/school/${schoolSlug}`);
    const update = () => {
      const entries = nav.entries();
      const i = nav.currentEntry?.index ?? -1;
      setCanGo({ back: inPortal(entries[i - 1]), forward: inPortal(entries[i + 1]) });
    };
    // The router changes history inside useInsertionEffect, where setState is not allowed.
    const onChange = () => queueMicrotask(update);
    update();
    nav.addEventListener("currententrychange", onChange);
    return () => nav.removeEventListener("currententrychange", onChange);
  }, [schoolSlug]);
  return canGo;
}

export interface SidebarProps {
  schoolSlug: string;
  isCollapsed: boolean;
  setIsCollapsed: (collapsed: boolean) => void;
  isMobileOpen?: boolean;
  setIsMobileOpen?: (open: boolean) => void;
  userRole?: string;
}

export function Sidebar({
  schoolSlug,
  isCollapsed,
  setIsCollapsed,
  isMobileOpen = false,
  setIsMobileOpen,
  userRole = "SCHOOL_ADMIN",
}: SidebarProps) {
  const router = useRouter();
  const { t } = useT();
  const rawPathname = usePathname() || "";
  const [pendingHref, setPendingHref] = useState<string | null>(null);
  const [prevPathname, setPrevPathname] = useState(rawPathname);
  const [, startNavTransition] = useTransition();
  const [isSessionOpen, setIsSessionOpen] = useState(false);
  const [isPaletteOpen, setIsPaletteOpen] = useState(false);
  const paletteRef = useRef<HTMLDivElement>(null);
  const closePalette = useCallback(() => setIsPaletteOpen(false), []);
  useDismiss(paletteRef, isPaletteOpen, closePalette);
  const theme = useSchoolTheme();
  const canGo = usePortalHistory(schoolSlug);
  const showLabels = !isCollapsed || isMobileOpen;

  if (rawPathname !== prevPathname) {
    setPrevPathname(rawPathname);
    setPendingHref(null);
  }

  const pathname = pendingHref ?? rawPathname;
  const roleName = t(getRoleDisplayName(userRole));

  const isSuperAdmin = userRole === "SUPER_ADMIN";
  const isTeacher = userRole === "TEACHER";
  const isAccountant = userRole === "ACCOUNTANT";

  // Build role-specific main modules
  const allMainModules = [
    {
      id: "dashboard",
      label: "School Dashboard",
      icon: LayoutGrid,
      href: `/school/${schoolSlug}`,
      roles: ["SUPER_ADMIN", "SCHOOL_ADMIN", "TEACHER", "ACCOUNTANT", "PARENT", "STUDENT"],
      isActive:
        pathname === `/school/${schoolSlug}` || pathname === `/school/${schoolSlug}/dashboard`,
    },
    {
      id: "settings",
      label: "School Profile",
      icon: Settings,
      href: `/school/${schoolSlug}/settings`,
      roles: ["SUPER_ADMIN", "SCHOOL_ADMIN"],
      isActive:
        pathname.startsWith(`/school/${schoolSlug}/settings`) &&
        !pathname.startsWith(`/school/${schoolSlug}/settings/academic`),
    },
    {
      id: "attendance",
      label: isTeacher ? "Take Attendance" : "Daily Attendance",
      icon: CalendarCheck,
      href: `/school/${schoolSlug}/attendance`,
      roles: ["SUPER_ADMIN", "SCHOOL_ADMIN", "TEACHER"],
      isActive: pathname.startsWith(`/school/${schoolSlug}/attendance`),
    },
    {
      id: "students",
      label: isTeacher
        ? "Student Roster"
        : isAccountant
          ? "Student Billing Roll"
          : "Manage Students",
      icon: Users,
      href: `/school/${schoolSlug}/students`,
      roles: ["SUPER_ADMIN", "SCHOOL_ADMIN", "TEACHER", "ACCOUNTANT"],
      isActive: pathname.startsWith(`/school/${schoolSlug}/students`),
    },
    {
      id: "classes",
      label: isTeacher ? "Curriculum & Classes" : "Class & Subjects",
      icon: BookOpen,
      href: `/school/${schoolSlug}/academics`,
      roles: ["SUPER_ADMIN", "SCHOOL_ADMIN", "TEACHER"],
      isActive:
        pathname.startsWith(`/school/${schoolSlug}/academics`) &&
        !pathname.startsWith(`/school/${schoolSlug}/academics/sessions`),
    },
    {
      id: "staff",
      label: "Staff Directory",
      icon: Contact,
      href: `/school/${schoolSlug}/staff`,
      roles: ["SUPER_ADMIN", "SCHOOL_ADMIN"],
      isActive: pathname.startsWith(`/school/${schoolSlug}/staff`),
    },
    {
      id: "fees",
      label: "Fees Management",
      icon: Wallet,
      href: `/school/${schoolSlug}/fees`,
      roles: ["SUPER_ADMIN", "SCHOOL_ADMIN", "ACCOUNTANT"],
      isActive: pathname.startsWith(`/school/${schoolSlug}/fees`),
    },
  ];

  const mainModules = allMainModules.filter((m) => m.roles.includes(userRole));

  const allExamModules = [
    {
      id: "exams",
      label: isTeacher ? "Marks & Exams" : "Exam & Results",
      icon: Award,
      href: `/school/${schoolSlug}/exams`,
      roles: ["SUPER_ADMIN", "SCHOOL_ADMIN", "TEACHER"],
      isActive: pathname.startsWith(`/school/${schoolSlug}/exams`),
    },
  ];

  const examModules = allExamModules.filter((m) => m.roles.includes(userRole));

  const canManageSessions = userRole === "SUPER_ADMIN" || userRole === "SCHOOL_ADMIN";

  // Escape closes the mobile drawer
  useEffect(() => {
    if (!isMobileOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsMobileOpen?.(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isMobileOpen, setIsMobileOpen]);

  // Pre-warm router cache for accessible modules so sidebar navigation is instant
  useEffect(() => {
    const accessibleHrefs = [
      `/school/${schoolSlug}`,
      `/school/${schoolSlug}/attendance`,
      `/school/${schoolSlug}/students`,
      `/school/${schoolSlug}/academics`,
      `/school/${schoolSlug}/staff`,
      `/school/${schoolSlug}/fees`,
      `/school/${schoolSlug}/exams`,
      `/school/${schoolSlug}/settings/academic`,
      `/school/${schoolSlug}/settings`,
    ];
    accessibleHrefs.forEach((href) => router.prefetch(href));
  }, [router, schoolSlug]);

  const rowClass = (isActive = false) =>
    `relative flex w-full cursor-pointer items-center gap-3 border-b px-3 text-left text-sm transition-colors duration-150 focus-visible:ring-inset ${focusRing} ${
      isActive
        ? `${theme.active} ${theme.text} border-transparent font-semibold`
        : `${theme.text} border-slate-200 hover:bg-slate-50`
    } ${isCollapsed ? "h-10.5 md:h-10 md:justify-center" : "h-10.5"}`;

  const renderRowContent = (
    Icon: React.ComponentType<{ className?: string; strokeWidth?: number }>,
    label: string,
    isActive = false
  ) => (
    <>
      <Icon
        className={`h-4 w-4 shrink-0 ${isActive ? "" : "opacity-80"}`}
        strokeWidth={1.9}
        aria-hidden="true"
      />
      {showLabels && <span className="flex-1 truncate">{t(label)}</span>}
      {isActive && (
        <span
          className="absolute top-0 right-0 -bottom-px w-1 rounded-l-sm bg-slate-900"
          aria-hidden="true"
        />
      )}
    </>
  );

  const renderNavItem = (item: (typeof allMainModules)[number]) => (
    <Link
      key={item.id}
      href={item.href}
      prefetch={true}
      onMouseEnter={() => router.prefetch(item.href)}
      onTouchStart={() => router.prefetch(item.href)}
      onClick={() => {
        startNavTransition(() => {
          setPendingHref(item.href);
        });
        setIsMobileOpen?.(false);
      }}
      title={showLabels ? undefined : t(item.label)}
      aria-current={item.isActive ? "page" : undefined}
      className={rowClass(item.isActive)}
    >
      {renderRowContent(item.icon, item.label, item.isActive)}
    </Link>
  );

  // A 2px rule opens every group after the first; -mt-px lays it over the previous row's border.
  const groupClass = "not-first:-mt-px not-first:border-t-2 not-first:border-slate-300";

  return (
    <>
      {/* Mobile Backdrop */}
      {isMobileOpen && (
        <div
          className="fixed inset-x-0 top-16 bottom-0 z-30 bg-slate-900/50 backdrop-blur-xs md:hidden"
          onClick={() => setIsMobileOpen?.(false)}
        />
      )}

      {/* Sidebar Container */}
      <aside
        className={`fixed top-16 left-0 z-30 flex h-[calc(100dvh-4rem)] flex-col border-r border-slate-200 bg-white transition-all duration-300 ease-in-out ${
          isCollapsed ? "w-64 md:w-18" : "w-64"
        } ${isMobileOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"}`}
      >
        {/* Toolbar: menu toggle, history, palette */}
        <div
          className={`relative flex shrink-0 items-center border-b-2 border-slate-300 px-2.5 ${
            showLabels ? "h-12 justify-between gap-2" : "flex-col gap-2 py-2.5"
          }`}
          ref={paletteRef}
        >
          <button
            onClick={() => {
              closePalette();
              setIsCollapsed(!isCollapsed);
            }}
            className={`hidden md:flex ${toolButtonClass} ${theme.border} ${theme.soft}`}
            aria-label={t(isCollapsed ? "Expand Sidebar" : "Collapse Sidebar")}
            aria-expanded={!isCollapsed}
            type="button"
          >
            <Menu className="h-4.5 w-4.5" aria-hidden="true" />
          </button>
          <button
            onClick={() => setIsMobileOpen?.(false)}
            className={`flex md:hidden ${toolButtonClass} ${theme.border} ${theme.soft}`}
            aria-label={t("Close menu")}
            type="button"
          >
            <X className="h-4.5 w-4.5" aria-hidden="true" />
          </button>

          <div
            className={`flex h-8 divide-x overflow-hidden rounded-md border ${theme.border} ${theme.soft} ${theme.text} ${
              showLabels ? "min-w-0 flex-1" : "w-full"
            }`}
          >
            <button
              type="button"
              onClick={() => router.back()}
              disabled={!canGo.back}
              className={`${historyButtonClass} ${theme.border}`}
              aria-label={t("Go back")}
              title={t("Go back")}
            >
              {showLabels ? (
                <>
                  <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
                  {t("Back")}
                </>
              ) : (
                <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              )}
            </button>
            <button
              type="button"
              onClick={() => router.forward()}
              disabled={!canGo.forward}
              className={`${historyButtonClass} ${theme.border}`}
              aria-label={t("Go forward")}
              title={t("Go forward")}
            >
              {showLabels ? (
                <>
                  {t("Fwd")}
                  <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                </>
              ) : (
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              )}
            </button>
          </div>

          {showLabels && (
            <button
              type="button"
              onClick={() => setIsPaletteOpen((open) => !open)}
              className={`flex ${toolButtonClass} ${theme.border} ${theme.soft}`}
              aria-label={t("Choose colour")}
              title={t("Choose colour")}
              aria-expanded={isPaletteOpen}
              aria-controls="sidebar-palette"
            >
              <Palette className="h-4.5 w-4.5" aria-hidden="true" />
            </button>
          )}

          {showLabels && isPaletteOpen && (
            <div
              id="sidebar-palette"
              role="group"
              aria-label={t("Choose colour")}
              className={`absolute inset-x-2 top-full z-10 mt-2 grid grid-cols-4 justify-items-center gap-3 rounded-2xl border bg-white p-4 shadow-xl ${theme.border}`}
            >
              {SCHOOL_THEMES.map((option) => (
                <button
                  key={option.id}
                  type="button"
                  onClick={() => setSchoolTheme(option)}
                  aria-label={t(option.label)}
                  title={t(option.label)}
                  aria-pressed={option.id === theme.id}
                  className={`flex h-9 w-9 cursor-pointer items-center justify-center rounded-full transition-transform duration-150 hover:scale-110 motion-reduce:transition-none ${option.swatch} ${focusRing}`}
                >
                  {option.id === theme.id && (
                    <span className="h-3 w-3 rounded-full bg-white" aria-hidden="true" />
                  )}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Nav Content */}
        <div className="flex-1 overflow-y-auto">
          {/* Platform Admin Console Shortcut */}
          {isSuperAdmin && (
            <div className={groupClass}>
              <Link
                href="/platform"
                onClick={() => setIsMobileOpen?.(false)}
                className={rowClass()}
                title={showLabels ? undefined : t("Platform Console")}
              >
                {renderRowContent(Shield, "Platform Console")}
              </Link>
            </div>
          )}

          <nav
            className={groupClass}
            aria-label={t(
              isTeacher ? "Teaching Desk" : isAccountant ? "Accounts Desk" : "Main Modules"
            )}
          >
            {mainModules.map(renderNavItem)}
          </nav>

          {examModules.length > 0 && (
            <nav className={groupClass} aria-label={t("Exam & Results")}>
              {examModules.map(renderNavItem)}
            </nav>
          )}

          {canManageSessions && (
            <div className={groupClass}>
              <button
                type="button"
                onClick={() => {
                  setIsSessionOpen(true);
                  setIsMobileOpen?.(false);
                }}
                title={showLabels ? undefined : t("Academic Session")}
                aria-haspopup="dialog"
                className={rowClass()}
              >
                {renderRowContent(CalendarDays, "Academic Session")}
              </button>
            </div>
          )}
        </div>

        {/* Sidebar Footer */}
        <div className="shrink-0 border-t border-slate-200 px-2.5">
          <Link
            href={`/school/${schoolSlug}`}
            aria-label="Academix AI dashboard"
            onClick={() => setIsMobileOpen?.(false)}
            className={`flex h-16 items-center gap-3 rounded-lg focus-visible:ring-inset ${focusRing} ${
              showLabels ? "px-1.5" : "justify-center"
            }`}
          >
            <BrandEmblem />
            {showLabels && (
              <span className="flex min-w-0 flex-col">
                <BrandWordmark />
                <span className="mt-1 truncate text-[11px] font-medium text-slate-500">
                  AI-Powered School ERP
                </span>
              </span>
            )}
          </Link>
        </div>
      </aside>

      {canManageSessions && (
        <AcademicSessionModal
          schoolSlug={schoolSlug}
          isOpen={isSessionOpen}
          onClose={() => setIsSessionOpen(false)}
        />
      )}
    </>
  );
}

export default Sidebar;
