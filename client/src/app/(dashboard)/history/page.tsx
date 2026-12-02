"use client";

import { useState } from "react";
import {
  History as HistoryIcon,
  Search,
  Eye,
  X,
  Trash2,
  Sparkles,
} from "lucide-react";
import type { HistoryEntry } from "@/lib/types";
import { getHistory } from "@/lib/registry";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { EmptyState } from "@/components/ui/EmptyState";
import { ScoreRing } from "@/components/ui/ScoreRing";
import { Lightbulb, XCircle } from "lucide-react";
import { formatDateTime } from "@/lib/utils";

export default function HistoryPage() {
  const [entries, setEntries] = useState<HistoryEntry[]>(() =>
    typeof window !== "undefined" ? getHistory() : []
  );
  const [query, setQuery] = useState("");
  const [viewing, setViewing] = useState<HistoryEntry | null>(null);

  const filtered = entries.filter((h) => {
    if (!query.trim()) return true;
    const q = query.toLowerCase();
    return (
      h.job_title.toLowerCase().includes(q) ||
      h.company.toLowerCase().includes(q) ||
      h.resume_name.toLowerCase().includes(q)
    );
  });

  const clearAll = () => {
    localStorage.removeItem("copilot:history");
    setEntries([]);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center gap-3 justify-between animate-fade-in">
        <div>
          <h2 className="text-xl font-semibold text-[var(--text)]">Match History</h2>
          <p className="text-sm text-[var(--text-secondary)] mt-1">
            Every AI analysis you&apos;ve run, with scores and results.
          </p>
        </div>
        {entries.length > 0 && (
          <Button variant="ghost" onClick={clearAll}>
            <Trash2 className="w-3.5 h-3.5" /> Clear
          </Button>
        )}
      </div>

      {entries.length > 0 && (
        <div className="relative max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--text-muted)] pointer-events-none" />
          <input
            className="input pl-9"
            placeholder="Search by job, company, or resume…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            aria-label="Search history"
          />
          {query && (
            <button
              className="absolute right-2.5 top-1/2 -translate-y-1/2 btn btn-ghost p-1 text-[var(--text-muted)]"
              onClick={() => setQuery("")}
              aria-label="Clear search"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      )}

      {filtered.length === 0 ? (
        <div className="card">
          <EmptyState
            icon={HistoryIcon}
            title={entries.length ? "No matching analyses" : "No analyses yet"}
            description={
              entries.length
                ? "Try a different search term."
                : "Run your first AI analysis and it will appear here with its full results."
            }
            action={
              !entries.length ? (
                <a href="/analysis" className="btn btn-primary btn-sm">
                  <Sparkles className="w-3.5 h-3.5" /> Run analysis
                </a>
              ) : undefined
            }
          />
        </div>
      ) : (
        <div className="card overflow-hidden">
          <ul className="divide-y divide-[var(--border)]">
            {filtered.map((h) => (
              <li
                key={h.id}
                className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-4 px-5 py-4 hover:bg-[var(--surface-2)] transition-colors"
              >
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium text-[var(--text)] truncate">
                    {h.job_title}
                  </p>
                  <p className="text-xs text-[var(--text-muted)] mt-0.5 truncate">
                    {h.company} · vs {h.resume_name}
                  </p>
                  <p className="text-[11px] text-[var(--text-muted)] mt-1">
                    {formatDateTime(h.analyzed_at)}
                  </p>
                </div>

                <span
                  className={`chip shrink-0 self-start sm:self-center ${
                    h.match_score >= 70
                      ? "chip-success"
                      : h.match_score >= 40
                      ? "chip-warning"
                      : "chip-danger"
                  }`}
                >
                  {h.match_score}% match
                </span>

                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => setViewing(h)}
                  className="shrink-0 self-start sm:self-center"
                >
                  <Eye className="w-3.5 h-3.5" /> View
                </Button>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Result viewer */}
      <Modal
        open={!!viewing}
        onClose={() => setViewing(null)}
        title="Analysis Result"
        size="lg"
      >
        {viewing && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row items-center gap-6">
              <ScoreRing score={viewing.match_score} size={120} />
              <div className="text-center sm:text-left">
                <p className="text-sm font-medium text-[var(--text)]">
                  {viewing.job_title}
                </p>
                <p className="text-xs text-[var(--text-muted)] mt-0.5">
                  {viewing.company} · vs {viewing.resume_name}
                </p>
                <p className="text-[11px] text-[var(--text-muted)] mt-1.5">
                  {formatDateTime(viewing.analyzed_at)}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <h4 className="flex items-center gap-1.5 text-xs font-semibold text-[var(--text)] mb-2.5">
                  <XCircle className="w-3.5 h-3.5 text-[var(--danger)]" />
                  Missing skills
                </h4>
                {viewing.missing_skills.length === 0 ? (
                  <p className="text-xs text-[var(--text-secondary)]">
                    No skill gaps identified.
                  </p>
                ) : (
                  <div className="flex flex-wrap gap-1.5">
                    {viewing.missing_skills.map((s, i) => (
                      <span key={i} className="chip chip-warning">
                        {s}
                      </span>
                    ))}
                  </div>
                )}
              </div>
              <div>
                <h4 className="flex items-center gap-1.5 text-xs font-semibold text-[var(--text)] mb-2.5">
                  <Lightbulb className="w-3.5 h-3.5 text-[var(--warning)]" />
                  Recommendations
                </h4>
                <ol className="space-y-2">
                  {viewing.recommendations.map((r, i) => (
                    <li key={i} className="flex gap-2 text-xs leading-relaxed">
                      <span className="text-[var(--text-muted)] shrink-0">{i + 1}.</span>
                      <span className="text-[var(--text-secondary)]">{r}</span>
                    </li>
                  ))}
                </ol>
              </div>
            </div>

            <div className="flex justify-end">
              <Button variant="secondary" onClick={() => setViewing(null)}>
                Close
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
