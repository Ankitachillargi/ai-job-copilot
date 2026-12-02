import type { HistoryEntry, ResumeRecord } from "./types";

/**
 * Client-side registry of REAL backend activity.
 *
 * The backend currently has no list endpoints for resumes or analysis
 * history. To keep the UI honest (no fabricated data), we record actual
 * API results here: every entry was created by a real upload or analysis
 * call. When the backend adds GET /resumes and a history endpoint, this
 * module can be deleted in favour of those APIs.
 *
 * Storage keys are namespaced to avoid clashing with the auth keys.
 */

const RESUMES_KEY = "copilot:resumes";
const HISTORY_KEY = "copilot:history";

function read<T>(key: string): T[] {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T[]) : [];
  } catch {
    return [];
  }
}

function write<T>(key: string, value: T[]): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Storage full/unavailable: registry is best-effort.
  }
}

// ---------- Resumes ----------

export function getResumes(): ResumeRecord[] {
  return read<ResumeRecord>(RESUMES_KEY);
}

export function addResume(record: ResumeRecord): void {
  const all = getResumes();
  // De-duplicate on backend id.
  const next = [record, ...all.filter((r) => r.id !== record.id)];
  write(RESUMES_KEY, next);
}

export function removeResume(id: number): ResumeRecord[] {
  const next = getResumes().filter((r) => r.id !== id);
  write(RESUMES_KEY, next);
  return next;
}

// ---------- Analysis history ----------

export function getHistory(): HistoryEntry[] {
  return read<HistoryEntry>(HISTORY_KEY);
}

export function addHistory(entry: HistoryEntry): void {
  const all = getHistory();
  // One history entry per (resume, job) pair — replace if re-analyzed.
  const next = [
    entry,
    ...all.filter((h) => !(h.resume_id === entry.resume_id && h.job_id === entry.job_id)),
  ];
  write(HISTORY_KEY, next);
}
