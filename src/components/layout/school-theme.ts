"use client";

import { useSyncExternalStore } from "react";

/** Workspace tints picked from the sidebar palette: swatch, faint tint (toolbar buttons), toolbar border, active nav row, page canvas, header accent text. */
export const SCHOOL_THEMES = [
  {
    id: "blue",
    label: "Blue",
    swatch: "bg-blue-600",
    soft: "bg-blue-500/10",
    border: "border-blue-300",
    active: "bg-blue-100",
    page: "bg-blue-50",
    text: "text-blue-600",
  },
  {
    id: "cyan",
    label: "Cyan",
    swatch: "bg-cyan-500",
    soft: "bg-cyan-500/10",
    border: "border-cyan-300",
    active: "bg-cyan-100",
    page: "bg-cyan-50",
    text: "text-cyan-700",
  },
  {
    id: "pink",
    label: "Pink",
    swatch: "bg-pink-600",
    soft: "bg-pink-500/10",
    border: "border-pink-300",
    active: "bg-pink-100",
    page: "bg-pink-50",
    text: "text-pink-600",
  },
  {
    id: "fuchsia",
    label: "Fuchsia",
    swatch: "bg-fuchsia-600",
    soft: "bg-fuchsia-500/10",
    border: "border-fuchsia-300",
    active: "bg-fuchsia-100",
    page: "bg-fuchsia-50",
    text: "text-fuchsia-600",
  },
  {
    id: "coral",
    label: "Coral",
    swatch: "bg-red-400",
    soft: "bg-red-500/10",
    border: "border-red-300",
    active: "bg-red-100",
    page: "bg-red-50",
    text: "text-red-600",
  },
  {
    id: "rose",
    label: "Rose",
    swatch: "bg-rose-600",
    soft: "bg-rose-500/10",
    border: "border-rose-300",
    active: "bg-rose-100",
    page: "bg-rose-50",
    text: "text-rose-600",
  },
  {
    id: "orange",
    label: "Orange",
    swatch: "bg-orange-500",
    soft: "bg-orange-500/10",
    border: "border-orange-300",
    active: "bg-orange-100",
    page: "bg-orange-50",
    text: "text-orange-600",
  },
  {
    id: "teal",
    label: "Teal",
    swatch: "bg-teal-600",
    soft: "bg-teal-500/10",
    border: "border-teal-300",
    active: "bg-teal-100",
    page: "bg-teal-50",
    text: "text-teal-700",
  },
  {
    id: "lime",
    label: "Lime",
    swatch: "bg-lime-500",
    soft: "bg-lime-500/10",
    border: "border-lime-300",
    active: "bg-lime-100",
    page: "bg-lime-50",
    text: "text-lime-700",
  },
  {
    id: "sky",
    label: "Sky",
    swatch: "bg-sky-500",
    soft: "bg-sky-500/10",
    border: "border-sky-300",
    active: "bg-sky-100",
    page: "bg-sky-50",
    text: "text-sky-700",
  },
  {
    id: "indigo",
    label: "Indigo",
    swatch: "bg-indigo-600",
    soft: "bg-indigo-500/10",
    border: "border-indigo-300",
    active: "bg-indigo-100",
    page: "bg-indigo-50",
    text: "text-indigo-600",
  },
  {
    id: "violet",
    label: "Violet",
    swatch: "bg-violet-500",
    soft: "bg-violet-500/10",
    border: "border-violet-300",
    active: "bg-violet-100",
    page: "bg-violet-50",
    text: "text-violet-600",
  },
  {
    id: "emerald",
    label: "Emerald",
    swatch: "bg-emerald-500",
    soft: "bg-emerald-500/10",
    border: "border-emerald-300",
    active: "bg-emerald-100",
    page: "bg-emerald-50",
    text: "text-emerald-700",
  },
  {
    id: "purple",
    label: "Purple",
    swatch: "bg-violet-600",
    soft: "bg-purple-500/10",
    border: "border-purple-300",
    active: "bg-purple-100",
    page: "bg-purple-50",
    text: "text-purple-600",
  },
  {
    id: "green",
    label: "Green",
    swatch: "bg-emerald-600",
    soft: "bg-green-500/10",
    border: "border-green-300",
    active: "bg-green-100",
    page: "bg-green-50",
    text: "text-green-700",
  },
  {
    id: "slate",
    label: "Slate",
    swatch: "bg-slate-600",
    soft: "bg-slate-500/10",
    border: "border-slate-300",
    active: "bg-slate-100",
    page: "bg-slate-50",
    text: "text-slate-600",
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

/** Current workspace tint; the first (blue) during SSR to keep hydration stable. */
export function useSchoolTheme(): SchoolTheme {
  return useSyncExternalStore(subscribe, readTheme, () => SCHOOL_THEMES[0]);
}
