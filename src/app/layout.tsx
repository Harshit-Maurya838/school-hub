import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import localFont from "next/font/local";
import { ServiceWorker } from "@/components/common/ServiceWorker";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

/** Inter for the digits 0-9 only; every other character falls through to Geist. */
const interDigits = localFont({
  src: "./fonts/inter-digits.woff2",
  weight: "100 900",
  variable: "--font-digits",
  // A metric fallback would cover letters too and hide Geist.
  adjustFontFallback: false,
  declarations: [{ prop: "unicode-range", value: "U+30-39" }],
});

const siteUrl = process.env.APP_URL || "http://localhost:3000";

export const viewport: Viewport = {
  themeColor: "#f8fafc",
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
};

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Academix AI | School Management for K-12 Schools",
    template: "%s | Academix AI",
  },
  description:
    "Academix AI is an enterprise-grade multi-tenant school management platform featuring academic years, attendance tracking, examinations, student profiles, and fee collections.",
  applicationName: "Academix AI",
  authors: [{ name: "Academix AI Team" }],
  generator: "Next.js",
  keywords: [
    "Academix AI",
    "School Management System",
    "Education SaaS",
    "School ERP",
    "Student Information System",
    "Attendance Tracking",
    "Academic Management",
    "Fee Collections",
    "Exam Marks Entry",
    "Multi-tenant Education",
  ],
  referrer: "origin-when-cross-origin",
  creator: "Academix AI",
  publisher: "Academix AI",
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: siteUrl,
    siteName: "Academix AI",
    title: "Academix AI | School Management for K-12 Schools",
    description:
      "Enterprise-grade multi-tenant school management platform for academic administration, attendance registers, examinations, and fee collections.",
  },
  twitter: {
    card: "summary_large_image",
    title: "Academix AI | School Management for K-12 Schools",
    description:
      "Enterprise-grade multi-tenant school management platform for academic administration, attendance registers, examinations, and fee collections.",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      className={`${interDigits.variable} ${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col">
        {children}
        <ServiceWorker />
      </body>
    </html>
  );
}
