"use client";

import React from "react";
import Link from "@/components/common/RouterLink";
import { BrandEmblem } from "@/components/common/Brand";
import {
  CalendarTool,
  FullscreenButton,
  LanguageTool,
  ToolDivider,
  focusRing,
} from "./topbar/TopBarWidgets";
import { ProfileMenu } from "./topbar/ProfileMenu";

export interface PlatformHeaderProps {
  userName: string;
  userEmail: string;
  userRole: string;
}

/** Platform console top bar: same structure as the school bar, without a school context. */
export function PlatformHeader({ userName, userEmail, userRole }: PlatformHeaderProps) {
  return (
    <header className="sticky top-0 z-40 flex h-16 items-center justify-between gap-3 border-b border-slate-200 bg-white/95 px-3 backdrop-blur-md sm:px-5">
      <Link href="/platform" className={`flex min-w-0 items-center gap-3 rounded-xl ${focusRing}`}>
        <BrandEmblem size="lg" />
        <span className="flex min-w-0 flex-col leading-tight">
          <span className="truncate text-sm font-black tracking-tight text-slate-900 uppercase sm:text-base">
            Academix <span className="text-blue-700">AI</span>
          </span>
          <span className="truncate font-mono text-[11px] text-slate-500">Platform console</span>
        </span>
      </Link>

      <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
        <CalendarTool className="hidden sm:block" />
        <ToolDivider />
        <LanguageTool />
        <ToolDivider />
        <ProfileMenu userName={userName} userEmail={userEmail} userRole={userRole} />
        <ToolDivider />
        <FullscreenButton />
        {/* Logout now lives in the profile menu (ProfileMenu). Re-add LogoutIconButton to the import to restore:
<LogoutIconButton /> */}
      </div>
    </header>
  );
}

export default PlatformHeader;
