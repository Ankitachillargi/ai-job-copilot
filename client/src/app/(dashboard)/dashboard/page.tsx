"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Briefcase,
  FileText,
  Sparkles,
  Gauge,
  ArrowUpRight,
  Plus,
  Upload,
  History as HistoryIcon,
  Inbox,
} from "lucide-react";
import { apiGet, getErrorMessage } from "@/lib/api";
import type { Job, HistoryEntry, ResumeRecord } from "@/lib/types";
import { getResumes, getHistory } from "@/lib/registry";
import { formatDate } from "@/lib/utils";
import { SkeletonCard, Skeleton } from "@/components/ui/Skeleton";
import { EmptyState } from "@/components/ui/EmptyState";
import { useAuthStore } from "@/store/authStore";

function StatCard({
  icon: Icon,
  label,
  value,
  hint,
}: {
  icon: typeof Briefcase;
  label: string;
  value: string | number;
  hint?: string;
}) {
  return (
    <div className="card p-5 flex flex-col gap-3 animate-fade-in">
      <div className="flex items-center justify-between">
        <p className="text-xs font-medium text-[var(--text-secondary)]">{label}</p>
        <Icon className="w-4 h-4 text-[var(--text-muted)]" />
      </div>
      <p className="text-2xl font-semibold text-[var(--text)] tabular-nums">
        {value}
      </p>
      {hint && <p className="text-[11px] text-[var(--text-muted)]">{hint}</p>}
    </div>
  );
}

function QuickAction({
  icon: Icon,
  label,
  href,
}: {
  icon: typeof Briefcase;
  label: string;
  href: string;
}) {
  return (
    <Link
      href={href}
      className="group card p-4 flex items-center gap-3 hover:border-[var(--border-strong)] transition-colors"
    >
      <span
        className="w-9 h-9 rounded-lg grid place-items-center shrink-0"
        style={{ background: "var(--primary-muted)" }}
      >
        <Icon className="w-4 h-4 text-[var(--primary)]" />
      </span>
      <span className="flex-1 text-sm font-medium text-[var(--text)]">
        {label}
      </span>
      <ArrowUpRight className="w-4 h-4 text-[var(--text-muted)] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
    </Link>
  );
}

export default function DashboardPage() {
  const user = useAuthStore((s) => s.user);
  const email = (user as { email?: string } | null)?.email ?? "there";

  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [jobs, setJobs] = useState<Job[]>([]);
  const [resumes, setResumes] = useState<ResumeRecord[]>([]);
  const [history, setHistory] = useState<HistoryEntry[]>([]);

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      setLoading(true);
      setLoadError(null);
      try {
        const jobList = await apiGet<Job[]>("/jobs");
        if (!cancelled) setJobs(jobList);
        // Registry is sync (localStorage); re-read on mount.
        if (!cancelled) {
          setResumes(getResumes());
          setHistory(getHistory());
        }
      } catch (err: unknown) {
        if (!cancelled) setLoadError(getErrorMessage(err));
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    load();
    return () => {
      cancelled = true;
    };
  }, []);

  const avgScore = history.length
    ? Math.round(history.reduce((s, h) => s + h.match_score, 0) / history.length)
    : null;

  const recentJobs = jobs.slice(0, 4);
  const recentHistory = history.slice(0, 4);

  const hour = new Date().getHours();
  const greeting =
    hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";

  return (
    <div className="space-y-8">
      {/* Welcome */}
      <div className="animate-fade-in">
        <h2 className="text-2xl font-semibold text-[var(--text)]">
          {greeting}, {email.split("@")[0]}
        </h2>
        <p className="text-sm text-[var(--text-secondary)] mt-1">
          Here&apos;s an overview of your job search workspace.
        </p>
      </div>

      {/* Quick actions */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <QuickAction icon={Upload} label="Upload a resume" href="/resumes" />
        <QuickAction icon={Plus} label="Add a job listing" href="/jobs" />
        <QuickAction icon={Sparkles} label="Run AI analysis" href="/analysis" />
      </div>

      {/* Stats */}
      {loading ? (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <SkeletonCard key={i} />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard
            icon={FileText}
            label="Resumes uploaded"
            value={resumes.length}
            hint={resumes.length ? `Latest: ${formatDate(resumes[0].uploaded_at)}` : "No uploads yet"}
          />
          <StatCard
            icon={Briefcase}
            label="Jobs created"
            value={jobs.length}
            hint={jobs.length ? `Latest: ${formatDate(jobs[0].created_at)}` : "No jobs yet"}
          />
          <StatCard
            icon={Sparkles}
            label="AI analyses"
            value={history.length}
            hint={history.length ? `Latest: ${formatDate(history[0].analyzed_at)}` : "None yet"}
          />
          <StatCard
            icon={Gauge}
            label="Average match"
            value={avgScore !== null ? `${avgScore}%` : "—"}
            hint={avgScore !== null ? `Across ${history.length} analyses` : "Run an analysis to see scores"}
          />
        </div>
      )}

      {/* Content grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent jobs */}
        <section className="card">
          <div className="flex items-center justify-between px-5 py-4 border-b border-[var(--border)]">
            <h3 className="text-sm font-semibold text-[var(--text)]">Recent jobs</h3>
            <Link
              href="/jobs"
              className="text-xs text-[var(--text-secondary)] hover:text-[var(--text)] transition-colors flex items-center gap-1"
            >
              View all <ArrowUpRight className="w-3 h-3" />
            </Link>
          </div>
          {loading ? (
            <div className="px-5 py-4 space-y-4">
              {Array.from({ length: 3 }).map((_, i) => (
                <Skeleton key={i} className="h-4 w-full" />
              ))}
            </div>
          ) : loadError ? (
            <EmptyState
              icon={Inbox}
              title="Couldn't load jobs"
              description={loadError}
            />
          ) : recentJobs.length === 0 ? (
            <EmptyState
              icon={Briefcase}
              title="No jobs yet"
              description="Add your first job description to start matching."
              action={
                <Link href="/jobs" className="btn btn-primary btn-sm">
                  <Plus className="w-3.5 h-3.5" /> Add job
                </Link>
              }
            />
          ) : (
            <ul className="px-5 py-2 divide-y divide-[var(--border)]">
              {recentJobs.map((job) => (
                <li key={job.id} className="flex items-center gap-3 py-3">
                  <span
                    className="w-8 h-8 rounded-lg grid place-items-center text-[11px] font-semibold text-[var(--text-secondary)] shrink-0"
                    style={{ background: "var(--surface-2)" }}
                  >
                    {job.company.slice(0, 2).toUpperCase()}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm text-[var(--text)] truncate">{job.title}</p>
                    <p className="text-xs text-[var(--text-muted)] truncate">
                      {job.company}
                    </p>
                  </div>
                  <span className="text-[11px] text-[var(--text-muted)] shrink-0">
                    {job.created_at ? formatDate(job.created_at) : ""}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>

        {/* Recent analyses */}
        <section className="card">
          <div className="flex items-center justify-between px-5 py-4 border-b border-[var(--border)]">
            <h3 className="text-sm font-semibold text-[var(--text)]">
              Recent analyses
            </h3>
            <Link
              href="/history"
              className="text-xs text-[var(--text-secondary)] hover:text-[var(--text)] transition-colors flex items-center gap-1"
            >
              View all <ArrowUpRight className="w-3 h-3" />
            </Link>
          </div>
          {recentHistory.length === 0 ? (
            <EmptyState
              icon={HistoryIcon}
              title="No analyses yet"
              description="Upload a resume and run your first AI match analysis."
              action={
                <Link href="/analysis" className="btn btn-primary btn-sm">
                  <Sparkles className="w-3.5 h-3.5" /> Run analysis
                </Link>
              }
            />
          ) : (
            <ul className="px-5 py-2 divide-y divide-[var(--border)]">
              {recentHistory.map((h) => (
                <li key={h.id} className="flex items-center gap-3 py-3">
                  <div className="min-w-0 flex-1">
                    <p className="text-sm text-[var(--text)] truncate">
                      {h.job_title}
                    </p>
                    <p className="text-xs text-[var(--text-muted)] truncate">
                      vs {h.resume_name}
                    </p>
                  </div>
                  <span
                    className={`chip shrink-0 ${
                      h.match_score >= 70
                        ? "chip-success"
                        : h.match_score >= 40
                        ? "chip-warning"
                        : "chip-danger"
                    }`}
                  >
                    {h.match_score}%
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
