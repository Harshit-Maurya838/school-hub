"use client";

import { useSyncExternalStore } from "react";

/** Workspace tints picked from the sidebar palette: swatch, active nav row, page canvas, header accent text, profile button. */
export const SCHOOL_THEMES = [
  {
    id: "slate",
    label: "Slate",
    swatch: "bg-slate-400",
    active: "bg-slate-200",
    page: "bg-slate-50",
    text: "text-slate-500",
    button: "bg-slate-700 hover:bg-slate-800",
  },
  {
    id: "orange",
    label: "Orange",
    swatch: "bg-orange-500",
    active: "bg-orange-100",
    page: "bg-orange-50",
    text: "text-orange-600",
    button: "bg-orange-700 hover:bg-orange-800",
  },
  {
    id: "blue",
    label: "Blue",
    swatch: "bg-blue-600",
    active: "bg-blue-100",
    page: "bg-blue-50",
    text: "text-blue-600",
    button: "bg-blue-700 hover:bg-blue-800",
  },
  {
    id: "emerald",
    label: "Emerald",
    swatch: "bg-emerald-500",
    active: "bg-emerald-100",
    page: "bg-emerald-50",
    text: "text-emerald-600",
    button: "bg-emerald-700 hover:bg-emerald-800",
  },
  {
    id: "rose",
    label: "Rose",
    swatch: "bg-rose-500",
    active: "bg-rose-100",
    page: "bg-rose-50",
    text: "text-rose-600",
    button: "bg-rose-600 hover:bg-rose-700",
  },
  {
    id: "violet",
    label: "Violet",
    swatch: "bg-violet-500",
    active: "bg-violet-100",
    page: "bg-violet-50",
    text: "text-violet-600",
    button: "bg-violet-700 hover:bg-violet-800",
  },
  {
    id: "amber",
    label: "Amber",
    swatch: "bg-amber-500",
    active: "bg-amber-100",
    page: "bg-amber-50",
    text: "text-amber-600",
    button: "bg-amber-700 hover:bg-amber-800",
  },
  {
    id: "cyan",
    label: "Cyan",
    swatch: "bg-cyan-500",
    active: "bg-cyan-100",
    page: "bg-cyan-50",
    text: "text-cyan-600",
    button: "bg-cyan-700 hover:bg-cyan-800",
  },
  {
    id: "ink",
    label: "Ink",
    swatch: "bg-slate-900",
    active: "bg-slate-300",
    page: "bg-slate-200",
    text: "text-slate-900",
    button: "bg-slate-900 hover:bg-black",
  },
  {
    id: "cream",
    label: "Cream",
    swatch: "bg-amber-200",
    active: "bg-yellow-100",
    page: "bg-yellow-50",
    text: "text-amber-700",
    button: "bg-yellow-800 hover:bg-yellow-900",
  },
] as const;

type SchoolTheme = (typeof SCHOOL_THEMES)[number];

const STORAGE_KEY = "cg-school-theme";
const listeners = new Set<() => void>();
// Holds the choice for the visit even when storage is blocked.
let current: SchoolTheme | null = null;

function readTheme(): SchoolTheme {
  if (current) return current;
  let saved: string | null = null;
  try {
    saved = window.localStorage.getItem(STORAGE_KEY);
  } catch (err) {
    console.error("Unable to read theme preference", err);
  }
  return (current = SCHOOL_THEMES.find((theme) => theme.id === saved) ?? SCHOOL_THEMES[0]);
}

function subscribe(callback: () => void) {
  listeners.add(callback);
  return () => listeners.delete(callback);
}

export function setSchoolTheme(theme: SchoolTheme) {
  current = theme;
  try {
    window.localStorage.setItem(STORAGE_KEY, theme.id);
  } catch (err) {
    console.error("Unable to save theme preference", err);
  }
  listeners.forEach((l) => l());
}

/** Current workspace tint; slate during SSR to keep hydration stable. */
export function useSchoolTheme(): SchoolTheme {
  return useSyncExternalStore(subscribe, readTheme, () => SCHOOL_THEMES[0]);
}
