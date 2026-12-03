"use client";

import React, { useCallback, useRef, useState } from "react";
import { Camera, ChevronDown, Landmark, Mail, Phone, User } from "lucide-react";
import { getRoleDisplayName } from "@/modules/auth/services/role-ui";
import { LogoutIconButton, StableText, focusRing, useDismiss } from "./TopBarWidgets";
import { useT } from "@/lib/i18n";

export interface ManagementContact {
  /** e.g. "Principal", "Management / Trust", "School Admin" */
  title: string;
  name: string;
  email?: string | null;
  phone?: string | null;
}

export interface ProfileMenuProps {
  userName: string;
  userEmail: string;
  userRole: string;
  /** School leadership shown under the user's details; omit for platform users. */
  management?: ManagementContact[];
  managementHeading?: string;
  /** Extra actions rendered at the bottom of the panel. Receives a close callback. */
  actions?: (close: () => void) => React.ReactNode;
  /** Where the menu's Logout sends the user. */
  logoutRedirectTo?: string;
}

export function getInitials(name: string, fallback = "U"): string {
  return (
    name
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase())
      .join("") || fallback
  );
}

export function ProfileMenu({
  userName,
  userEmail,
  userRole,
  management,
  managementHeading = "School Management",
  actions,
  logoutRedirectTo,
}: ProfileMenuProps) {
  const { t } = useT();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const close = useCallback(() => setOpen(false), []);
  useDismiss(ref, open, close);

  const roleName = t(getRoleDisplayName(userRole));
  const initials = getInitials(userName);

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className={`flex cursor-pointer items-center gap-2.5 rounded-[3px] bg-[#1D5C88] px-2.5 py-1.5 text-left text-white transition-colors lg:px-3.5 ${focusRing} focus-visible:ring-offset-2`}
        aria-label={`Account menu for ${userName}`}
        aria-expanded={open}
        aria-controls="topbar-profile-menu"
      >
        <User className="h-5 w-5 shrink-0" aria-hidden="true" />
        <span className="hidden min-w-0 flex-col leading-tight lg:flex">
          <span className="max-w-40 truncate text-[13px] font-bold tracking-wide uppercase">
            {userName}
          </span>
          <span className="text-[10px] font-semibold tracking-wider text-white/75 uppercase">
            <StableText text={getRoleDisplayName(userRole)} />
          </span>
        </span>
        <ChevronDown
          className={`h-4 w-4 shrink-0 text-white/75 transition-transform ${open ? "rotate-180" : ""}`}
          aria-hidden="true"
        />
      </button>

      {open && (
        <div
          id="topbar-profile-menu"
          role="dialog"
          aria-label={t("Account")}
          className="absolute right-0 z-50 mt-2 w-80 max-w-[calc(100vw-2rem)] overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl"
        >
          {/* Identity */}
          <div className="border-b border-slate-100 p-4">
            <div className="flex items-start gap-3">
              <span
                className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-slate-900 text-sm font-bold text-white"
                aria-hidden="true"
              >
                {initials}
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex items-start justify-between gap-2">
                  <p className="truncate text-sm font-bold text-slate-900">{userName}</p>
                  <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-800">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-600" aria-hidden="true" />
                    {roleName}
                  </span>
                </div>
                {userEmail && <p className="truncate text-xs text-slate-600">{userEmail}</p>}
              </div>
            </div>
            <div className="mt-2 flex items-center justify-center gap-2">
              {/* shortcut: placeholder until an account page exists; wire to its route then. */}
              <button
                type="button"
                disabled
                title={t("Coming soon")}
                className="inline-flex cursor-not-allowed items-center gap-1.5 rounded-lg px-2 py-1 text-xs font-bold text-slate-700 opacity-70"
              >
                <User className="h-4 w-4" aria-hidden="true" />
                {t("My Account")}
              </button>
              <span className="h-5 w-px bg-slate-200" aria-hidden="true" />
              <LogoutIconButton variant="inline" redirectTo={logoutRedirectTo} />
            </div>
          </div>

          {/* School management */}
          {management && (
            <div className="max-h-[50vh] overflow-y-auto p-3">
              <div className="mb-2 flex items-center justify-between gap-2 px-1">
                <p className="flex items-center gap-1.5 text-[11px] font-bold tracking-wider text-slate-600 uppercase">
                  <Landmark className="h-3.5 w-3.5 text-indigo-800" aria-hidden="true" />
                  {t(managementHeading)}
                </p>
                <span className="inline-flex items-center gap-1 rounded-full border border-amber-200 bg-amber-50 px-2 py-0.5 text-[10px] font-bold text-amber-800">
                  <span className="h-1.5 w-1.5 rounded-full bg-amber-500" aria-hidden="true" />
                  {t("Read Only")}
                </span>
              </div>
              {management.length === 0 ? (
                <p className="rounded-xl border border-dashed border-slate-200 px-3 py-4 text-center text-[11px] text-slate-500">
                  {t("Leadership details have not been added to the school profile yet.")}
                </p>
              ) : (
                <ul className="space-y-2">
                  {management.map((m, i) => (
                    <li
                      key={`${m.title}-${i}`}
                      className="flex items-start gap-3 rounded-xl bg-slate-100 px-3 py-2.5"
                    >
                      <div className="min-w-0 flex-1">
                        <p className="text-[10px] font-semibold tracking-wide text-slate-500 uppercase">
                          {t(m.title)}
                        </p>
                        {m.name ? (
                          <p className="truncate text-[13px] font-bold text-slate-900">{m.name}</p>
                        ) : (
                          <p className="text-xs text-slate-400 italic">
                            {t("Not added yet. Fill it in School Profile.")}
                          </p>
                        )}
                        {m.phone && (
                          <a
                            href={`tel:${m.phone}`}
                            className={`mt-0.5 flex items-center gap-1.5 rounded text-[11px] text-slate-700 hover:text-indigo-800 ${focusRing}`}
                          >
                            <Phone className="h-3 w-3 shrink-0 text-rose-600" aria-hidden="true" />
                            <span>{m.phone}</span>
                          </a>
                        )}
                        {m.email && (
                          <a
                            href={`mailto:${m.email}`}
                            className={`mt-0.5 flex items-center gap-1.5 truncate rounded text-[11px] text-slate-700 hover:text-indigo-800 ${focusRing}`}
                          >
                            <Mail className="h-3 w-3 shrink-0 text-slate-500" aria-hidden="true" />
                            <span className="truncate">{m.email}</span>
                          </a>
                        )}
                      </div>
                      {/* shortcut: no leadership photos are stored yet, so this is a placeholder tile. */}
                      <span
                        className="flex h-12 w-12 shrink-0 flex-col items-center justify-center gap-0.5 rounded-lg bg-white text-[9px] font-medium text-slate-500"
                        aria-hidden="true"
                      >
                        <Camera className="h-4 w-4 text-slate-700" />
                        {t("Photo")}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}

          {actions && <div className="border-t border-slate-100 p-2">{actions(close)}</div>}
        </div>
      )}
    </div>
  );
}
