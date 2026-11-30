"use client";

import { useEffect } from "react";

/** Registers public/sw.js, which shows the offline page when a navigation fails. */
export function ServiceWorker() {
  useEffect(() => {
    if (!("serviceWorker" in navigator)) return;
    navigator.serviceWorker
      .register("/sw.js", { scope: "/", updateViaCache: "none" })
      .catch((err) => console.error("Unable to register the service worker", err));
  }, []);
  return null;
}
