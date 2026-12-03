import Link from "@/components/common/RouterLink";
import type { LucideIcon } from "lucide-react";
import { ArrowRight, Building2, GraduationCap } from "lucide-react";

export interface SetupStep {
  title: string;
  description: string;
  /** 0–100 */
  percent: number;
  href: string;
}

const ICONS: LucideIcon[] = [Building2, GraduationCap];

/** Admin onboarding banner: the setup steps left before admissions can start. */
export function SetupWelcomeCard({ steps }: { steps: SetupStep[] }) {
  return (
    <section
      aria-labelledby="setup-welcome-heading"
      className="rounded-2xl bg-linear-to-r from-blue-700 via-blue-800 to-slate-900 p-5 text-white shadow-lg sm:p-7"
    >
      <h2 id="setup-welcome-heading" className="text-2xl font-extrabold tracking-tight">
        Welcome to ACADEMIX <span className="text-amber-300">AI</span>
      </h2>
      <p className="mt-1 text-sm text-blue-100">
        {steps.every((s) => s.percent >= 100)
          ? "Setup is complete. You are ready for admissions."
          : `Complete these ${steps.length} steps to start admissions.`}
      </p>

      <div className="mt-5 grid grid-cols-1 gap-4 lg:grid-cols-2">
        {steps.map((step, i) => {
          const Icon = ICONS[i % ICONS.length];
          const done = step.percent >= 100;
          return (
            <Link
              key={step.title}
              href={step.href}
              className="group rounded-xl border border-white/15 bg-white/5 p-4 transition-colors hover:bg-white/10 focus-visible:ring-2 focus-visible:ring-white focus-visible:outline-none sm:p-5"
            >
              <div className="flex items-start gap-3.5">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-amber-100 text-amber-700">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <div className="min-w-0 flex-1">
                  <h3 className="text-lg font-bold">
                    {i + 1}. {step.title}
                  </h3>
                  <p className="mt-0.5 text-[13px] text-blue-100">{step.description}</p>
                </div>
                <span
                  className={`shrink-0 rounded-md px-2.5 py-1 text-xs font-bold ${
                    done ? "bg-emerald-400 text-emerald-950" : "bg-amber-300 text-amber-950"
                  }`}
                >
                  {done ? "Complete" : "Pending"}
                </span>
              </div>

              <div className="mt-6 flex items-center gap-4">
                <div
                  role="progressbar"
                  aria-label={`${step.title} progress`}
                  aria-valuenow={step.percent}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  className="relative h-2.5 flex-1 rounded-full bg-slate-900/40"
                >
                  <div
                    className="h-full rounded-full bg-emerald-400"
                    style={{ width: `${step.percent}%` }}
                  />
                  <span
                    className="absolute top-1/2 -translate-x-full -translate-y-1/2 rounded-full border border-emerald-300 bg-emerald-600 px-2.5 py-0.5 text-xs font-bold"
                    style={{ left: `max(${step.percent}%, 3.5rem)` }}
                  >
                    {step.percent}%
                  </span>
                </div>
                <ArrowRight
                  className="h-4 w-4 shrink-0 transition-transform group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
