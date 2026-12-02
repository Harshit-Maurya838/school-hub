"use client";

import { useEffect, type HTMLAttributes, type KeyboardEvent, type MouseEvent } from "react";
import { useRouter } from "next/navigation";

type RouterLinkProps = HTMLAttributes<HTMLSpanElement> & {
  href: string;
  /** Prefetch on mount (Next `<Link prefetch>`); otherwise prefetched on hover. */
  prefetch?: boolean;
};

/**
 * Internal navigation via `router.push` instead of `<a href>`, so the browser shows no
 * URL preview in the status bar on hover. Use `next/link` or `<a>` only for external links,
 * downloads, new-tab targets and SEO-crawlable public pages.
 */
export default function RouterLink({
  href,
  prefetch,
  onClick,
  onKeyDown,
  onMouseEnter,
  ...rest
}: RouterLinkProps) {
  const router = useRouter();

  useEffect(() => {
    if (prefetch) router.prefetch(href);
  }, [prefetch, href, router]);

  const go = (newTab: boolean) => {
    if (newTab) window.open(href, "_blank", "noopener");
    else router.push(href);
  };

  return (
    <span
      role="link"
      tabIndex={0}
      {...rest}
      style={{ cursor: "pointer", ...rest.style }}
      onMouseEnter={(e) => {
        router.prefetch(href);
        onMouseEnter?.(e);
      }}
      onClick={(e: MouseEvent<HTMLSpanElement>) => {
        onClick?.(e);
        if (!e.defaultPrevented) go(e.ctrlKey || e.metaKey || e.shiftKey);
      }}
      // Middle click opens a new tab, as a real link would.
      onAuxClick={(e) => {
        if (e.button === 1) go(true);
      }}
      onKeyDown={(e: KeyboardEvent<HTMLSpanElement>) => {
        onKeyDown?.(e);
        if (!e.defaultPrevented && e.key === "Enter") go(e.ctrlKey || e.metaKey);
      }}
    />
  );
}
