"use client";

import React, { useState, useSyncExternalStore } from "react";
import Link from "@/components/common/RouterLink";
import { CalendarCheck2, ChevronDown, CreditCard, Menu, Search, Shield } from "lucide-react";
import { canManageSettings } from "@/modules/auth/services/role-ui";
import {
  CalendarTool,
  FullscreenButton,
  LanguageTool,
  PerLanguage,
  StableText,
  ToolDivider,
  captionClass,
  focusRing,
} from "./topbar/TopBarWidgets";
import { ProfileMenu, getInitials, type ManagementContact } from "./topbar/ProfileMenu";
import { translate, useT } from "@/lib/i18n";
import { useSchoolTheme } from "./school-theme";
// Deep import: the module index also exports server services.
import { AcademicSessionModal } from "@/modules/academics/components/AcademicSessionModal";

const noopSubscribe = () => () => {};
const isApplePlatform = () => /Mac|iPhone|iPad/.test(navigator.platform);

const menuItemClass = `flex w-full cursor-pointer items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 hover:text-slate-900 ${focusRing}`;

export interface HeaderProps {
  schoolSlug: string;
  schoolName: string;
  schoolCode: string;
  udiseCode?: string | null;
  medium?: string | null;
  currentSession: string;
  userName: string;
  userRole: string;
  userEmail: string;
  management: ManagementContact[];
  onToggleMobileMenu: () => void;
  onOpenSearch: () => void;
}

/**
 * Full-width school top bar.
 * Left: school identity. Then search, pushed right. Right (in order): medium ·
 * session · language · profile (with school management) · full screen · logout.
 */
export function Header({
  schoolSlug,
  schoolName,
  udiseCode,
  medium,
  currentSession,
  userName,
  userRole,
  userEmail,
  management,
  onToggleMobileMenu,
  onOpenSearch,
}: HeaderProps) {
  const [isSessionOpen, setIsSessionOpen] = useState(false);
  const canManageSessions = canManageSettings(userRole);
  const { t } = useT();
  const theme = useSchoolTheme();
  const isApple = useSyncExternalStore(noopSubscribe, isApplePlatform, () => false);

  return (
    <>
      <header className="fixed inset-x-0 top-0 z-40 flex h-16 items-center justify-between gap-3 border-b border-slate-200 bg-white/95 px-3 backdrop-blur-md sm:px-5">
        {/* Left: school identity */}
        <div className="flex min-w-0 items-center gap-2.5 lg:shrink-0">
          <button
            onClick={onToggleMobileMenu}
            className={`cursor-pointer rounded-xl p-2 text-slate-600 hover:bg-slate-100 hover:text-slate-900 md:hidden ${focusRing}`}
            aria-label={t("Open navigation menu")}
            type="button"
          >
            <Menu className="h-5 w-5" aria-hidden="true" />
          </button>

          <Link
            href={`/school/${schoolSlug}`}
            className={`flex min-w-0 items-center gap-3 rounded-xl ${focusRing}`}
          >
            <span
              className="hidden h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 to-blue-600 text-sm font-bold text-white sm:flex"
              aria-hidden="true"
            >
              {getInitials(schoolName, "S")}
            </span>
            <span className="flex min-w-0 flex-col leading-tight">
              <span className="text-base font-extrabold text-slate-900 lg:whitespace-nowrap">
                {schoolName}
              </span>
              <span className={`truncate text-[11px] font-medium ${theme.text}`}>
                <PerLanguage className="truncate">
                  {(l) =>
                    `${translate("UDISE", l.code)}: ${udiseCode || translate("Not set", l.code)}`
                  }
                </PerLanguage>
              </span>
            </span>
          </Link>
        </div>

        {/* Right of centre: search, next to the tools */}
        <button
          type="button"
          onClick={onOpenSearch}
          aria-label={t("Search")}
          aria-keyshortcuts={isApple ? "Meta+K" : "Control+K"}
          title={isApple ? "⌘K" : "Ctrl K"}
          className={`ml-auto flex h-9 shrink-0 cursor-pointer items-center gap-2.5 rounded-lg px-2 text-sm text-slate-500 transition-colors hover:bg-slate-50 lg:w-full lg:max-w-64 lg:min-w-0 lg:shrink lg:border lg:border-slate-200 lg:bg-slate-50 lg:px-3 lg:hover:border-slate-300 ${focusRing}`}
        >
          <Search className="h-5 w-5 shrink-0 lg:h-4 lg:w-4" aria-hidden="true" />
          <span className="hidden truncate lg:inline">{t("Search students, staff, classes…")}</span>
        </button>

        {/* Right: tools */}
        <div className="flex shrink-0 items-center gap-1 sm:gap-1.5">
          {medium && (
            <>
              <ToolDivider className="hidden xl:block" />
              <div className="hidden flex-col px-1.5 leading-tight xl:flex">
                <span className={captionClass}>
                  <StableText text="Medium" />
                </span>
                <span className="text-[13px] font-semibold whitespace-nowrap text-emerald-700">
                  <StableText text={medium} />
                </span>
              </div>
            </>
          )}

          <ToolDivider className="hidden lg:block" />
          <div className="hidden flex-col px-1.5 leading-tight lg:flex">
            <span className={`${captionClass} flex items-center gap-1`}>
              <StableText text="Session" />
              <CalendarTool iconOnly />
            </span>
            {canManageSessions ? (
              <button
                type="button"
                onClick={() => setIsSessionOpen(true)}
                aria-haspopup="dialog"
                aria-label={t("Change session")}
                className={`-mx-1 flex cursor-pointer items-center gap-1 rounded-md px-1 text-[13px] font-semibold whitespace-nowrap text-slate-900 transition-colors hover:bg-slate-50 ${focusRing}`}
              >
                <StableText text={currentSession} />
                <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            ) : (
              <span className="text-[13px] font-semibold whitespace-nowrap text-slate-900">
                <StableText text={currentSession} />
              </span>
            )}
          </div>

          <ToolDivider />
          <LanguageTool />
          <ToolDivider />
          <ProfileMenu
            userName={userName}
            userEmail={userEmail}
            userRole={userRole}
            management={management}
            logoutRedirectTo={`/auth?callbackUrl=/school/${schoolSlug}`}
            actions={(close) => (
              <>
                <p className="px-3 pt-1 pb-2 text-[11px] font-semibold text-emerald-800 lg:hidden">
                  {t("Session")} {currentSession}
                </p>
                {userRole === "SUPER_ADMIN" && (
                  <Link href="/platform" onClick={close} className={menuItemClass}>
                    <Shield className="h-4 w-4 text-slate-500" aria-hidden="true" />
                    <span>{t("Platform Console")}</span>
                  </Link>
                )}
                {userRole === "TEACHER" && (
                  <Link
                    href={`/school/${schoolSlug}/attendance`}
                    onClick={close}
                    className={menuItemClass}
                  >
                    <CalendarCheck2 className="h-4 w-4 text-slate-500" aria-hidden="true" />
                    <span>{t("Take Attendance")}</span>
                  </Link>
                )}
                {userRole === "ACCOUNTANT" && (
                  <Link
                    href={`/school/${schoolSlug}/fees`}
                    onClick={close}
                    className={menuItemClass}
                  >
                    <CreditCard className="h-4 w-4 text-slate-500" aria-hidden="true" />
                    <span>{t("Fees Management")}</span>
                  </Link>
                )}
              </>
            )}
          />

          <ToolDivider />
          <FullscreenButton />
          {/* Logout now lives in the profile menu (ProfileMenu). Re-add LogoutIconButton to the import to restore:
<LogoutIconButton redirectTo={`/auth?callbackUrl=/school/${schoolSlug}`} /> */}
        </div>
      </header>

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

export default Header;
