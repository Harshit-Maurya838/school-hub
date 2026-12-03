"use client";

import React, { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { useRouter } from "next/navigation";
import { LANGUAGES, setLanguage, translate, useT } from "@/lib/i18n";
import { Modal } from "@/components/common/Modal";
import {
  CalendarDays,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Loader2,
  LogIn,
  Maximize,
  Minimize,
  Power,
  X,
} from "lucide-react";

// ---------------------------------------------------------------------------
// Shared primitives
// ---------------------------------------------------------------------------

export const focusRing =
  "focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:outline-none";

/** Borderless two-line top-bar column: small grey caption over a bold value. */
export const columnButtonClass = `cursor-pointer flex-col rounded-lg px-1.5 py-1 leading-tight transition-colors hover:bg-slate-50 ${focusRing}`;
export const captionClass = "text-[11px] font-medium text-slate-500";

export function ToolDivider({ className = "hidden sm:block" }: { className?: string }) {
  // my-[3px] matches the profile button's 3px corner radius, so the rule ends where its straight edge does.
  return (
    <span
      className={`my-[3px] w-px shrink-0 self-stretch bg-slate-300 ${className}`}
      aria-hidden="true"
    />
  );
}

/** Stacks every language's version in one cell, so switching language never changes the width. */
export function PerLanguage({
  className = "whitespace-nowrap",
  children,
}: {
  className?: string;
  children: (language: (typeof LANGUAGES)[number]) => React.ReactNode;
}) {
  const { language } = useT();
  return (
    <span className="grid min-w-0">
      {LANGUAGES.map((l) => (
        <span
          key={l.code}
          lang={l.code} // also pins the fallback font, so widths match in both languages
          aria-hidden={l.code !== language}
          className={`col-start-1 row-start-1 ${className} ${l.code === language ? "" : "invisible"}`}
        >
          {children(l)}
        </span>
      ))}
    </span>
  );
}

export function StableText({ text }: { text: string }) {
  return <PerLanguage>{(l) => translate(text, l.code)}</PerLanguage>;
}

/** Closes a popover on outside pointer-down or Escape. */
export function useDismiss(
  ref: React.RefObject<HTMLElement | null>,
  open: boolean,
  close: () => void
) {
  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: PointerEvent) => {
      // Clicks inside a modal opened from this popover (portaled to <body>) are not "outside".
      if ((e.target as Element).closest?.('[aria-modal="true"]')) return;
      if (ref.current && !ref.current.contains(e.target as Node)) close();
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [ref, open, close]);
}

interface ToolPopoverProps {
  id: string;
  label: string;
  title: string;
  icon: React.ComponentType<{ className?: string }>;
  trigger: React.ReactNode;
  className?: string;
  panelClassName?: string;
  /** Replaces the default column-style trigger classes. */
  buttonClassName?: string;
  children: (close: () => void) => React.ReactNode;
}

/** Top-bar button that toggles an anchored panel with a titled header. */
export function ToolPopover({
  id,
  label,
  title,
  icon: Icon,
  trigger,
  className = "",
  panelClassName = "w-72",
  buttonClassName = `${columnButtonClass} flex items-end text-right`,
  children,
}: ToolPopoverProps) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const close = useCallback(() => setOpen(false), []);
  useDismiss(ref, open, close);

  return (
    <div className={`relative ${className}`} ref={ref}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className={buttonClassName}
        aria-label={label}
        title={label}
        aria-expanded={open}
        aria-controls={id}
      >
        {trigger}
      </button>

      {open && (
        <div
          id={id}
          role="dialog"
          aria-label={title}
          className={`absolute right-0 z-50 mt-2 max-w-[calc(100vw-2rem)] overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl ${panelClassName}`}
        >
          <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
            <p className="flex items-center gap-2 text-xs font-bold tracking-wide text-slate-800 uppercase">
              <Icon className="h-4 w-4 text-emerald-700" aria-hidden="true" />
              {title}
            </p>
            <button
              type="button"
              onClick={close}
              className={`cursor-pointer rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 ${focusRing}`}
              aria-label={`Close ${title}`}
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
          {children(close)}
        </div>
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Calendar
// ---------------------------------------------------------------------------

const WEEKDAYS = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];

/** Re-renders once a minute; renders nothing on the server to avoid hydration drift. */
function subscribeMinute(callback: () => void) {
  const id = window.setInterval(callback, 15_000);
  return () => window.clearInterval(id);
}
function getMinuteSnapshot() {
  return Math.floor(Date.now() / 60_000);
}
function useCurrentMinute(): Date | null {
  const minute = useSyncExternalStore(subscribeMinute, getMinuteSnapshot, () => null);
  return minute === null ? null : new Date(minute * 60_000);
}

function MonthGrid({ today }: { today: Date }) {
  const { t, locale } = useT();
  const [cursor, setCursor] = useState(() => new Date(today.getFullYear(), today.getMonth(), 1));
  const year = cursor.getFullYear();
  const month = cursor.getMonth();
  const firstWeekday = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const cells: (number | null)[] = [
    ...Array.from({ length: firstWeekday }, () => null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ];
  const isCurrentMonth = today.getFullYear() === year && today.getMonth() === month;

  const shift = (delta: number) => setCursor(new Date(year, month + delta, 1));

  const navClass = `cursor-pointer rounded-lg border border-slate-200 p-1 text-slate-600 hover:bg-slate-50 ${focusRing}`;

  return (
    <div className="p-4">
      <div className="mb-3 flex items-center justify-between">
        <p className="text-sm font-bold text-slate-900" aria-live="polite">
          {cursor.toLocaleDateString(locale, { month: "long", year: "numeric" })}
        </p>
        <div className="flex items-center gap-1.5">
          {!isCurrentMonth && (
            <button
              type="button"
              onClick={() => setCursor(new Date(today.getFullYear(), today.getMonth(), 1))}
              className={`cursor-pointer rounded-lg px-2 py-1 text-[11px] font-semibold text-emerald-700 hover:bg-emerald-50 ${focusRing}`}
            >
              {t("Today")}
            </button>
          )}
          <button
            type="button"
            onClick={() => shift(-1)}
            className={navClass}
            aria-label={t("Previous month")}
          >
            <ChevronLeft className="h-4 w-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => shift(1)}
            className={navClass}
            aria-label={t("Next month")}
          >
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-7 gap-1 text-center">
        {WEEKDAYS.map((d) => (
          <span key={d} className="py-1 text-[11px] font-bold text-slate-400 uppercase">
            {d}
          </span>
        ))}
        {cells.map((day, i) => {
          if (day === null) return <span key={`blank-${i}`} />;
          const isToday = isCurrentMonth && day === today.getDate();
          const isSunday = (firstWeekday + day - 1) % 7 === 0;
          return (
            <span
              key={day}
              aria-current={isToday ? "date" : undefined}
              className={`flex h-8 items-center justify-center rounded-lg text-xs font-semibold ${
                isToday
                  ? "bg-emerald-700 text-white"
                  : isSunday
                    ? "text-rose-600"
                    : "text-slate-700"
              }`}
            >
              {day}
            </span>
          );
        })}
      </div>
    </div>
  );
}

export function CalendarTool({
  className,
  iconOnly = false,
}: {
  className?: string;
  /** Just a small calendar icon (used beside the Session label). */
  iconOnly?: boolean;
}) {
  const { t, locale } = useT();
  const now = useCurrentMinute();
  const trigger = iconOnly ? (
    <CalendarDays className="h-3.5 w-3.5" aria-hidden="true" />
  ) : (
    <>
      {now && (
        <span className="hidden text-[13px] font-semibold whitespace-nowrap text-slate-900 xl:block">
          <PerLanguage>
            {(l) =>
              now.toLocaleDateString(l.locale, {
                weekday: "long",
                day: "numeric",
                month: "short",
                year: "numeric",
              })
            }
          </PerLanguage>
        </span>
      )}
      <span className="flex items-center gap-1.5">
        {now && (
          <span className="hidden text-xs text-slate-500 uppercase xl:inline">
            {now.toLocaleTimeString(locale, { hour: "2-digit", minute: "2-digit" })}
          </span>
        )}
        <CalendarDays className="h-5 w-5 text-indigo-600 xl:h-3.5 xl:w-3.5" aria-hidden="true" />
      </span>
    </>
  );

  return (
    <ToolPopover
      id="topbar-calendar"
      label={t("Open calendar")}
      title={t("Calendar")}
      icon={CalendarDays}
      trigger={trigger}
      className={className}
      panelClassName="w-80"
      buttonClassName={
        iconOnly
          ? `flex cursor-pointer items-center rounded p-0.5 text-indigo-600 transition-colors hover:bg-indigo-50 hover:text-indigo-800 ${focusRing}`
          : undefined
      }
    >
      {() => (now ? <MonthGrid today={now} /> : null)}
    </ToolPopover>
  );
}

// ---------------------------------------------------------------------------
// Language
// ---------------------------------------------------------------------------

/** Minimal language switch: shows the current language, dropdown lists only the choices. */
export function LanguageTool({ className = "" }: { className?: string }) {
  const { t, language } = useT();
  const current = LANGUAGES.find((l) => l.code === language) ?? LANGUAGES[0];
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const close = useCallback(() => setOpen(false), []);
  useDismiss(ref, open, close);

  useEffect(() => {
    document.documentElement.lang = current.code;
  }, [current.code]);

  return (
    <div className={`relative ${className}`} ref={ref}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label={`${t("Language")}: ${current.native}`}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls="topbar-language"
        className={`${columnButtonClass} flex items-start text-left`}
      >
        <span className={`hidden sm:block ${captionClass}`}>
          <StableText text="Language" />
        </span>
        <span className="flex items-center gap-1 text-[13px] font-semibold text-indigo-700">
          <PerLanguage>{(l) => l.native}</PerLanguage>
          <ChevronDown
            className={`h-3.5 w-3.5 transition-transform ${open ? "rotate-180" : ""}`}
            aria-hidden="true"
          />
        </span>
      </button>

      {open && (
        <ul
          id="topbar-language"
          role="listbox"
          aria-label={t("Choose language")}
          className="absolute right-0 z-50 mt-2 w-32 rounded-xl border border-slate-200 bg-white p-1 shadow-lg"
        >
          {LANGUAGES.map((l) => {
            const selected = l.code === current.code;
            return (
              <li key={l.code}>
                <button
                  type="button"
                  role="option"
                  lang={l.code}
                  aria-selected={selected}
                  onClick={() => {
                    setLanguage(l.code);
                    close();
                  }}
                  className={`w-full cursor-pointer rounded-lg px-3 py-2 text-left text-sm font-semibold transition-colors ${focusRing} ${
                    selected ? "bg-emerald-50 text-emerald-800" : "text-slate-700 hover:bg-slate-50"
                  }`}
                >
                  {l.native}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Full screen
// ---------------------------------------------------------------------------

function subscribeFullscreen(callback: () => void) {
  document.addEventListener("fullscreenchange", callback);
  return () => document.removeEventListener("fullscreenchange", callback);
}
const isFullscreen = () => document.fullscreenElement !== null;
const isFullscreenSupported = () => document.fullscreenEnabled ?? false;

/** Toggles browser full screen; renders nothing where the browser does not allow it. */
export function FullscreenButton() {
  const { t } = useT();
  const active = useSyncExternalStore(subscribeFullscreen, isFullscreen, () => false);
  const supported = useSyncExternalStore(subscribeFullscreen, isFullscreenSupported, () => true);
  if (!supported) return null;

  const label = t(active ? "Exit full screen" : "Full screen");
  const Icon = active ? Minimize : Maximize;

  const toggle = async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await document.documentElement.requestFullscreen();
    } catch (err) {
      console.error("Unable to toggle full screen", err);
    }
  };

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={label}
      title={label}
      className={`hidden shrink-0 cursor-pointer rounded-lg p-2 text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 sm:inline-flex ${focusRing}`}
    >
      <Icon className="h-5 w-5" aria-hidden="true" />
    </button>
  );
}

// ---------------------------------------------------------------------------
// Logout
// ---------------------------------------------------------------------------

export function LogoutIconButton({
  redirectTo = "/auth",
  variant = "icon",
}: {
  redirectTo?: string;
  /** "inline": compact text link, used inside the profile menu. */
  variant?: "icon" | "inline";
}) {
  const router = useRouter();
  const { t } = useT();
  const [loggingOut, setLoggingOut] = useState(false);
  const [confirming, setConfirming] = useState(false);

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      await fetch("/api/v1/auth/logout", { method: "POST" });
      router.push(redirectTo);
      router.refresh();
    } catch (err) {
      console.error("Sign-out failed", err);
      setLoggingOut(false);
    }
  };

  return (
    <>
      {variant === "inline" ? (
        <button
          type="button"
          onClick={() => setConfirming(true)}
          disabled={loggingOut}
          className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-2 py-1 text-xs font-bold text-rose-600 hover:bg-rose-50 hover:text-rose-700 disabled:opacity-60 ${focusRing}`}
        >
          {loggingOut ? (
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
          ) : (
            <LogIn className="h-4 w-4" aria-hidden="true" />
          )}
          {t(loggingOut ? "Signing out" : "Logout")}
        </button>
      ) : (
        <button
          type="button"
          onClick={() => setConfirming(true)}
          disabled={loggingOut}
          aria-label={t(loggingOut ? "Signing out" : "Logout")}
          className="inline-flex shrink-0 cursor-pointer flex-col items-center gap-0.5 rounded-lg px-2 py-1 text-rose-600 transition-colors hover:text-rose-700 focus-visible:ring-2 focus-visible:ring-rose-500 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-60"
        >
          <span className="text-xs font-semibold">
            <StableText text="Logout" />
          </span>
          {loggingOut ? (
            <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
          ) : (
            <Power className="h-5 w-5" strokeWidth={2.2} aria-hidden="true" />
          )}
        </button>
      )}
      <Modal
        isOpen={confirming}
        onClose={() => !loggingOut && setConfirming(false)}
        title={t("Sign out")}
        maxWidth="max-w-sm"
      >
        <p className="text-sm text-slate-600">{t("Are you sure you want to sign out?")}</p>
        <div className="mt-5 flex justify-end gap-2">
          <button
            type="button"
            onClick={() => setConfirming(false)}
            disabled={loggingOut}
            className={`cursor-pointer rounded-xl border border-slate-200 px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 disabled:opacity-60 ${focusRing}`}
          >
            {t("Cancel")}
          </button>
          <button
            type="button"
            onClick={handleLogout}
            disabled={loggingOut}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-rose-600 px-4 py-2 text-xs font-bold text-white hover:bg-rose-700 focus-visible:ring-2 focus-visible:ring-rose-500 focus-visible:ring-offset-2 focus-visible:outline-none disabled:opacity-60"
          >
            {loggingOut && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
            {t(loggingOut ? "Signing out" : "Logout")}
          </button>
        </div>
      </Modal>
    </>
  );
}
