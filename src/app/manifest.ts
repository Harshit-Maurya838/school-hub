import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Academix AI School Management",
    short_name: "Academix AI",
    description: "Enterprise-grade multi-tenant school management platform",
    id: "/",
    // Sends signed-in users straight to their workspace.
    start_url: "/auth",
    display: "standalone",
    background_color: "#f8fafc",
    theme_color: "#047857",
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      // The mark sits inside the maskable safe zone, so one file serves both purposes.
      { src: "/icon-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
