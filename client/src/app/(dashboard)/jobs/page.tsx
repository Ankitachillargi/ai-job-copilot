"use client";

import { useEffect, useState, type FormEvent } from "react";
import {
  Plus,
  Search,
  Briefcase,
  Trash2,
  Building2,
  CalendarDays,
  Inbox,
  X,
} from "lucide-react";
import { api, apiGet, apiPost, getErrorMessage } from "@/lib/api";
import type { Job } from "@/lib/types";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Modal } from "@/components/ui/Modal";
import { EmptyState } from "@/components/ui/EmptyState";
import { SkeletonCard } from "@/components/ui/Skeleton";
import { toastSuccess, toastError } from "@/components/ui/Toaster";
import { formatDate } from "@/lib/utils";

export default function JobsPage() {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [query, setQuery] = useState("");

  const [addOpen, setAddOpen] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState<Job | null>(null);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const [title, setTitle] = useState("");
  const [company, setCompany] = useState("");
  const [description, setDescription] = useState("");
  const [formError, setFormError] = useState<string | null>(null);

  const fetchJobs = async () => {
    setLoading(true);
    setLoadError(null);
    try {
      setJobs(await apiGet<Job[]>("/jobs"));
    } catch (err: unknown) {
      setLoadError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchJobs();
  }, []);

  const handleAddJob = async (e: FormEvent) => {
    e.preventDefault();
    setFormError(null);
    if (!title.trim() || !company.trim() || !description.trim()) {
      setFormError("Please fill in all fields.");
      return;
    }
    try {
      setSaving(true);
      await apiPost("/jobs", {
        title: title.trim(),
        company: company.trim(),
        description: description.trim(),
      });
      toastSuccess("Job added successfully");
      setAddOpen(false);
      setTitle("");
      setCompany("");
      setDescription("");
      await fetchJobs();
    } catch (err: unknown) {
      const msg = getErrorMessage(err);
      setFormError(msg);
      toastError(msg);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!confirmDelete) return;
    try {
      setDeleting(true);
      await api.delete(`/jobs/${confirmDelete.id}`);
      toastSuccess("Job deleted");
      setConfirmDelete(null);
      await fetchJobs();
    } catch (err: unknown) {
      toastError(getErrorMessage(err));
    } finally {
      setDeleting(false);
    }
  };

  const filtered = jobs.filter((j) => {
    if (!query.trim()) return true;
    const q = query.toLowerCase();
    return (
      j.title.toLowerCase().includes(q) ||
      j.company.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center gap-3 justify-between animate-fade-in">
        <div>
          <h2 className="text-xl font-semibold text-[var(--text)]">Job Listings</h2>
          <p className="text-sm text-[var(--text-secondary)] mt-1">
            Manage job descriptions and prepare them for AI matching.
          </p>
        </div>
        <Button onClick={() => setAddOpen(true)}>
          <Plus className="w-4 h-4" /> Add job
        </Button>
      </div>

      {/* Search */}
      <div className="relative max-w-md">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--text-muted)] pointer-events-none" />
        <input
          className="input pl-9"
          placeholder="Search by title or company…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          aria-label="Search jobs"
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

      {/* List */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <SkeletonCard key={i} />
          ))}
        </div>
      ) : loadError ? (
        <div className="card">
          <EmptyState
            icon={Inbox}
            title="Couldn't load jobs"
            description={loadError}
            action={<Button variant="secondary" onClick={fetchJobs}>Retry</Button>}
          />
        </div>
      ) : filtered.length === 0 ? (
        <div className="card">
          <EmptyState
            icon={Briefcase}
            title={jobs.length ? "No matching jobs" : "No jobs yet"}
            description={
              jobs.length
                ? "Try a different search term."
                : "Add your first job description to start matching it against your resumes."
            }
            action={
              !jobs.length ? (
                <Button onClick={() => setAddOpen(true)}>
                  <Plus className="w-4 h-4" /> Add your first job
                </Button>
              ) : undefined
            }
          />
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filtered.map((job) => (
            <article
              key={job.id}
              className="card p-5 flex flex-col gap-3 animate-fade-in"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <span
                    className="w-10 h-10 rounded-lg grid place-items-center shrink-0 text-xs font-semibold text-[var(--text-secondary)]"
                    style={{ background: "var(--surface-2)", border: "1px solid var(--border)" }}
                  >
                    {job.company.slice(0, 2).toUpperCase()}
                  </span>
                  <div className="min-w-0">
                    <h3 className="text-sm font-medium text-[var(--text)] truncate">
                      {job.title}
                    </h3>
                    <p className="text-xs text-[var(--text-muted)] flex items-center gap-1 mt-0.5">
                      <Building2 className="w-3 h-3" />
                      <span className="truncate">{job.company}</span>
                    </p>
                  </div>
                </div>
                <button
                  className="btn btn-ghost btn-sm p-1.5 text-[var(--text-muted)] hover:text-[var(--danger)]"
                  onClick={() => setConfirmDelete(job)}
                  aria-label={`Delete ${job.title}`}
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>

              <p className="text-xs text-[var(--text-secondary)] leading-relaxed line-clamp-3 flex-1">
                {job.description}
              </p>

              <div className="flex items-center justify-between pt-3 border-t border-[var(--border)]">
                <span className="flex items-center gap-1.5 text-[11px] text-[var(--text-muted)]">
                  <CalendarDays className="w-3 h-3" />
                  {job.created_at ? formatDate(job.created_at) : "—"}
                </span>
                <span className="chip">#{job.id}</span>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Add job modal */}
      <Modal open={addOpen} onClose={() => setAddOpen(false)} title="Add new job">
        <form onSubmit={handleAddJob} noValidate>
          <div className="space-y-4">
            <Input
              label="Job title"
              placeholder="e.g. Senior Frontend Engineer"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              error={formError ?? undefined}
              autoFocus
            />
            <Input
              label="Company"
              placeholder="e.g. Acme Inc."
              value={company}
              onChange={(e) => setCompany(e.target.value)}
            />
            <div className="flex flex-col gap-1.5">
              <label htmlFor="job-description" className="label">
                Job description
              </label>
              <textarea
                id="job-description"
                className="input min-h-[140px] py-2.5 resize-y"
                placeholder="Paste the full job description…"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </div>
          </div>
          <div className="flex justify-end gap-2.5 mt-6">
            <Button
              type="button"
              variant="secondary"
              onClick={() => setAddOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit" loading={saving}>
              Save job
            </Button>
          </div>
        </form>
      </Modal>

      {/* Delete confirmation */}
      <Modal
        open={!!confirmDelete}
        onClose={() => setConfirmDelete(null)}
        title="Delete job"
        size="sm"
      >
        <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
          Are you sure you want to delete{" "}
          <span className="text-[var(--text)] font-medium">
            {confirmDelete?.title}
          </span>
          ? This cannot be undone.
        </p>
        <div className="flex justify-end gap-2.5 mt-6">
          <Button variant="secondary" onClick={() => setConfirmDelete(null)}>
            Cancel
          </Button>
          <Button variant="danger" loading={deleting} onClick={handleDelete}>
            <Trash2 className="w-3.5 h-3.5" /> Delete
          </Button>
        </div>
      </Modal>
    </div>
  );
}
