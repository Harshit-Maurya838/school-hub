"use client";

import React, { useState } from "react";
import { Sidebar } from "./Sidebar";
import { Header } from "./Header";
import { useSchoolTheme } from "./school-theme";
import { GlobalSearchModal } from "../common/GlobalSearchModal";
import type { ManagementContact } from "./topbar/ProfileMenu";

export interface SchoolLayoutClientProps {
  schoolSlug: string;
  schoolName: string;
  schoolCode: string;
  udiseCode?: string | null;
  medium?: string | null;
  management?: ManagementContact[];
  userName: string;
  userRole: string;
  userEmail: string;
  currentSession?: string;
  children: React.ReactNode;
}

export function SchoolLayoutClient({
  schoolSlug,
  schoolName,
  schoolCode,
  udiseCode,
  medium,
  management = [],
  userName,
  userRole,
  userEmail,
  currentSession = "2026-27",
  children,
}: SchoolLayoutClientProps) {
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const theme = useSchoolTheme();

  return (
    <div className={`min-h-screen ${theme.page} font-sans text-slate-800 antialiased`}>
      {/* 1. Full-width top bar */}
      <Header
        schoolSlug={schoolSlug}
        schoolName={schoolName}
        schoolCode={schoolCode}
        udiseCode={udiseCode}
        medium={medium}
        currentSession={currentSession}
        userName={userName}
        userRole={userRole}
        userEmail={userEmail}
        management={management}
        onToggleMobileMenu={() => setIsMobileOpen(true)}
        onOpenSearch={() => setIsSearchOpen(true)}
      />

      {/* 2. Sidebar below the top bar */}
      <Sidebar
        schoolSlug={schoolSlug}
        isCollapsed={isSidebarCollapsed}
        setIsCollapsed={setIsSidebarCollapsed}
        isMobileOpen={isMobileOpen}
        setIsMobileOpen={setIsMobileOpen}
        userRole={userRole}
      />

      {/* 3. Page content */}
      <div
        className={`flex min-w-0 flex-col pt-16 transition-[margin] duration-300 ease-in-out ${
          isSidebarCollapsed ? "md:ml-18" : "md:ml-64"
        }`}
      >
        <main className="mx-auto w-full max-w-7xl flex-1 space-y-6 p-4 pb-24 sm:p-6 lg:p-8">
          {children}
        </main>
      </div>

      {/* Global Search Dialog (Cmd+K) */}
      <GlobalSearchModal
        isOpen={isSearchOpen}
        onClose={() => setIsSearchOpen(false)}
        onOpen={() => setIsSearchOpen(true)}
        schoolSlug={schoolSlug}
        userRole={userRole}
      />
    </div>
  );
}

export default SchoolLayoutClient;
