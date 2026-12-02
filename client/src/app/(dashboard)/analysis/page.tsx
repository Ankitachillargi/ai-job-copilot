"use client";

import { useEffect, useState, type FormEvent } from "react";
import {
  Sparkles,
  FileText,
  Briefcase,
  ChevronDown,
  Lightbulb,
  XCircle,
  ArrowRight,
  RefreshCw,
  FileSearch,
} from "lucide-react";
import { apiPost, apiGet, getErrorMessage } from "@/lib/api";
import type { Job, ResumeRecord, AnalysisResult, HistoryEntry } from "@/lib/types";
import { getResumes, addHistory } from "@/lib/registry";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { ScoreRing } from "@/components/ui/ScoreRing";
import { toastError, toastSuccess } from "@/components/ui/Toaster";
import { cn } from "@/lib/utils";

const ANALYSIS_STEPS = [
  "Reading your resume",
  "Comparing against the job description",
  "Identifying skill gaps",
  "Generating recommendations",
];

export default function AnalysisPage() {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [resumes, setResumes] = useState<ResumeRecord[]>([]);
  const [loadingSetup, setLoadingSetup] = useState(true);

  const [resumeId, setResumeId] = useState<number | "">("");
  const [jobId, setJobId] = useState<number | "">("");
  const [running, setRunning] = useState(false);
  const [step, setStep] = useState(0);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [resultJob, setResultJob] = useState<Job | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Preselect the most recent resume/job when data loads.
  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      setLoadingSetup(true);
      try {
        const [jobList] = await Promise.all([
          apiGet<Job[]>("/jobs").catch(() => [] as Job[]),
        ]);
        const resumeList = getResumes();
        if (cancelled) return;
        setJobs(jobList);
        setResumes(resumeList);
        if (jobList.length === 1) setJobId(jobList[0].id);
        if (resumeList.length === 1) setResumeId(resumeList[0].id);
      } finally {
        if (!cancelled) setLoadingSetup(false);
      }
    };
    load();
    return () => {
      cancelled = true;
    };
  }, []);

  // Animate the loading steps.
  useEffect(() => {
    if (!running) return;
    const t = setInterval(() => {
      setStep((s) => Math.min(s + 1, ANALYSIS_STEPS.length - 1));
    }, 1400);
    return () => clearInterval(t);
  }, [running]);

  const selectedResume = resumes.find((r) => r.id === resumeId);
  const selectedJob = jobs.find((j) => j.id === jobId);

  const runAnalysis = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setResult(null);
    if (!resumeId || !jobId) {
      setError("Please select both a resume and a job.");
      return;
    }

    setRunning(true);
    setStep(0);

    try {
      const res = await apiPost<AnalysisResult>(`/jobs/${jobId}/analyze`, {
        resume_id: resumeId,
      });

      setResult(res);
      setResultJob(selectedJob ?? null);

      // Record the real result in local history.
      if (selectedJob && selectedResume) {
        const entry: HistoryEntry = {
          id: `${resumeId}-${jobId}`,
          job_id: selectedJob.id,
          job_title: selectedJob.title,
          company: selectedJob.company,
          resume_id: selectedResume.id,
          resume_name: selectedResume.original_filename,
          match_score: res.match_score,
          missing_skills: res.missing_skills,
          recommendations: res.recommendations,
          analyzed_at: new Date().toISOString(),
        };
        addHistory(entry);
      }

      toastSuccess(`Analysis complete — ${res.match_score}% match`);
    } catch (err: unknown) {
      const msg = getErrorMessage(err);
      setError(msg);
      toastError(msg);
    } finally {
      setRunning(false);
    }
  };

  const reset = () => {
    setResult(null);
    setError(null);
  };

  const readyToRun = resumeId !== "" && jobId !== "";

  // ---------- RESULT VIEW ----------
  if (result) {
    return (
      <div className="space-y-6 max-w-4xl">
        <div className="flex items-start justify-between gap-4 animate-fade-in">
          <div>
            <h2 className="text-xl font-semibold text-[var(--text)] flex items-center gap-2.5">
              <Sparkles className="w-5 h-5 text-[var(--primary)]" />
              Analysis Result
            </h2>
            <p className="text-sm text-[var(--text-secondary)] mt-1">
              {selectedResume?.original_filename ?? `Resume #${result.resume_id}`}{" "}
              vs {resultJob ? `${resultJob.title} · ${resultJob.company}` : `Job #${result.job_id}`}
            </p>
          </div>
          <Button variant="secondary" onClick={reset}>
            <RefreshCw className="w-3.5 h-3.5" /> New analysis
          </Button>
        </div>

        <div className="card p-6 sm:p-8 flex flex-col sm:flex-row items-center gap-8 animate-fade-in">
          <ScoreRing score={result.match_score} size={148} />
          <div className="flex-1 text-center sm:text-left">
            <h3 className="text-base font-semibold text-[var(--text)] mb-2">
              {result.match_score >= 70
                ? "Strong match"
                : result.match_score >= 40
                ? "Moderate match"
                : "Weak match"}
            </h3>
            <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
              {result.match_score >= 70
                ? "Your resume aligns well with this role. Focus on the few gaps below before applying."
                : result.match_score >= 40
                ? "There's meaningful overlap, but several key skills are missing. Address them to improve your chances."
                : "This resume doesn't yet align with the role's core requirements. Consider targeted upskilling."}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Missing skills */}
          <section className="card p-5 animate-fade-in">
            <h3 className="flex items-center gap-2 text-sm font-semibold text-[var(--text)] mb-4">
              <XCircle className="w-4 h-4 text-[var(--danger)]" />
              Missing Skills ({result.missing_skills.length})
            </h3>
            {result.missing_skills.length === 0 ? (
              <p className="text-sm text-[var(--text-secondary)]">
                No specific skill gaps were identified for this role.
              </p>
            ) : (
              <div className="flex flex-wrap gap-2">
                {result.missing_skills.map((skill, i) => (
                  <span key={i} className="chip chip-warning">
                    {skill}
                  </span>
                ))}
              </div>
            )}
          </section>

          {/* Recommendations */}
          <section className="card p-5 animate-fade-in">
            <h3 className="flex items-center gap-2 text-sm font-semibold text-[var(--text)] mb-4">
              <Lightbulb className="w-4 h-4 text-[var(--warning)]" />
              Recommendations ({result.recommendations.length})
            </h3>
            {result.recommendations.length === 0 ? (
              <p className="text-sm text-[var(--text-secondary)]">
                No recommendations were returned.
              </p>
            ) : (
              <ol className="space-y-3">
                {result.recommendations.map((rec, i) => (
                  <li key={i} className="flex gap-3 text-sm leading-relaxed">
                    <span
                      className="w-5 h-5 rounded-full grid place-items-center text-[10px] font-semibold shrink-0 mt-0.5"
                      style={{
                        background: "var(--primary-muted)",
                        color: "#a5b4fc",
                      }}
                    >
                      {i + 1}
                    </span>
                    <span className="text-[var(--text-secondary)]">{rec}</span>
                  </li>
                ))}
              </ol>
            )}
          </section>
        </div>
      </div>
    );
  }

  // ---------- SELECTION VIEW ----------
  return (
    <div className="max-w-2xl space-y-6">
      <div className="animate-fade-in">
        <h2 className="text-xl font-semibold text-[var(--text)] flex items-center gap-2.5">
          <Sparkles className="w-5 h-5 text-[var(--primary)]" />
          AI Resume Analysis
        </h2>
        <p className="text-sm text-[var(--text-secondary)] mt-1">
          Pick a resume and a job — the AI will score the match and suggest
          improvements.
        </p>
      </div>

      {loadingSetup ? (
        <div className="card p-8 space-y-4 animate-pulse">
          <div className="h-4 w-1/3 rounded bg-[var(--surface-3)]" />
          <div className="h-10 rounded bg-[var(--surface-3)]" />
          <div className="h-4 w-1/3 rounded bg-[var(--surface-3)]" />
          <div className="h-10 rounded bg-[var(--surface-3)]" />
        </div>
      ) : resumes.length === 0 || jobs.length === 0 ? (
        <div className="card">
          <EmptyState
            icon={FileSearch}
            title="Almost ready"
            description={
              resumes.length === 0 && jobs.length === 0
                ? "Upload at least one resume and add at least one job to run an analysis."
                : resumes.length === 0
                ? "Upload at least one resume to run an analysis."
                : "Add at least one job listing to run an analysis."
            }
            action={
              <div className="flex gap-2.5">
                {resumes.length === 0 && (
                  <a href="/resumes" className="btn btn-primary btn-sm">
                    <FileText className="w-3.5 h-3.5" /> Upload resume
                  </a>
                )}
                {jobs.length === 0 && (
                  <a href="/jobs" className="btn btn-primary btn-sm">
                    <Briefcase className="w-3.5 h-3.5" /> Add job
                  </a>
                )}
              </div>
            }
          />
        </div>
      ) : (
        <form onSubmit={runAnalysis} className="card p-6 sm:p-8 space-y-6 animate-fade-in">
          {/* Resume select */}
          <div className="flex flex-col gap-1.5">
            <label htmlFor="resume-select" className="label">
              <FileText className="w-3 h-3 inline mr-1" />
              Choose a resume
            </label>
            <div className="relative">
              <FileText className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--text-muted)] pointer-events-none" />
              <select
                id="resume-select"
                className="input pl-9 appearance-none cursor-pointer pr-9"
                value={resumeId}
                onChange={(e) => setResumeId(Number(e.target.value))}
              >
                <option value="">Select a resume…</option>
                {resumes.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.original_filename}
                  </option>
                ))}
              </select>
              <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-[var(--text-muted)] pointer-events-none" />
            </div>
          </div>

          {/* Job select */}
          <div className="flex flex-col gap-1.5">
            <label htmlFor="job-select" className="label">
              <Briefcase className="w-3 h-3 inline mr-1" />
              Choose a job listing
            </label>
            <div className="relative">
              <Briefcase className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--text-muted)] pointer-events-none" />
              <select
                id="job-select"
                className="input pl-9 appearance-none cursor-pointer pr-9"
                value={jobId}
                onChange={(e) => setJobId(Number(e.target.value))}
              >
                <option value="">Select a job…</option>
                {jobs.map((j) => (
                  <option key={j.id} value={j.id}>
                    {j.title} — {j.company}
                  </option>
                ))}
              </select>
              <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-[var(--text-muted)] pointer-events-none" />
            </div>
          </div>

          {error && (
            <p className="text-xs text-[var(--danger)] px-1">{error}</p>
          )}

          <Button
            type="submit"
            loading={running}
            disabled={!readyToRun && !running}
            className="w-full"
          >
            {running ? "Analyzing…" : "Run analysis"}
            {!running && <ArrowRight className="w-3.5 h-3.5" />}
          </Button>
        </form>
      )}

      {/* Loading overlay */}
      {running && (
        <div className="card p-8 animate-fade-in">
          <div className="flex flex-col items-center gap-2 py-6">
            <div className="relative">
              <Sparkles className="w-8 h-8 text-[var(--primary)] animate-pulse" />
            </div>
            <p className="text-sm text-[var(--text)] font-medium mt-2">
              Analyzing your resume
            </p>
            <ul className="mt-4 space-y-2 w-full max-w-xs">
              {ANALYSIS_STEPS.map((s, i) => (
                <li
                  key={s}
                  className={cn(
                    "flex items-center gap-2.5 text-xs transition-opacity duration-300",
                    i <= step ? "opacity-100" : "opacity-40"
                  )}
                >
                  <span
                    className={cn(
                      "w-4 h-4 rounded-full grid place-items-center border shrink-0",
                      i < step
                        ? "bg-[var(--success-muted)] border-[var(--success)]"
                        : i === step
                        ? "border-[var(--primary)] animate-pulse"
                        : "border-[var(--border-strong)]"
                    )}
                  >
                    {i < step && (
                      <svg className="w-2.5 h-2.5 text-[var(--success)]" viewBox="0 0 10 10" fill="none">
                        <path d="M1.5 5.5L4 8L8.5 2.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    )}
                  </span>
                  <span className={i === step ? "text-[var(--text)]" : "text-[var(--text-muted)]"}>
                    {s}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </div>
  );
}
