"use client";

import { useCallback, useRef, useState } from "react";
import {
  Upload,
  FileText,
  Trash2,
  CalendarDays,
  FileSearch,
  Eye,
} from "lucide-react";
import { api, getErrorMessage } from "@/lib/api";
import type { ResumeRecord, UploadResumeResponse } from "@/lib/types";
import { getResumes, addResume, removeResume } from "@/lib/registry";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { EmptyState } from "@/components/ui/EmptyState";
import { toastSuccess, toastError } from "@/components/ui/Toaster";
import { formatDateTime, cn } from "@/lib/utils";

export default function ResumesPage() {
  const [resumes, setResumes] = useState<ResumeRecord[]>(() =>
    typeof window !== "undefined" ? getResumes() : []
  );
  const [dragging, setDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [preview, setPreview] = useState<ResumeRecord | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<ResumeRecord | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const handleFile = useCallback(
    async (file: File | null) => {
      if (!file) return;
      if (file.type !== "application/pdf") {
        toastError("Only PDF files are supported.");
        return;
      }
      if (file.size > 5 * 1024 * 1024) {
        toastError("File size must be under 5 MB.");
        return;
      }

      const formData = new FormData();
      formData.append("resume", file);

      try {
        setUploading(true);
        setProgress(0);

        const res = await api.post<{ success: boolean; data: UploadResumeResponse }>(
          "/resumes/upload",
          formData,
          {
            headers: { "Content-Type": "multipart/form-data" },
            onUploadProgress: (evt) => {
              if (evt.total) {
                setProgress(Math.round((evt.loaded * 100) / evt.total));
              }
            },
          }
        );

        const data = res.data.data;
        const record: ResumeRecord = {
          id: data.resume_id,
          original_filename: data.original_filename,
          uploaded_at: new Date().toISOString(),
          parsed_preview: data.parsed_text,
        };
        addResume(record);
        setResumes(getResumes());
        toastSuccess(`"${data.original_filename}" uploaded successfully`);
      } catch (err: unknown) {
        toastError(getErrorMessage(err));
      } finally {
        setUploading(false);
        setProgress(0);
        if (fileRef.current) fileRef.current.value = "";
      }
    },
    []
  );

  const onDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setDragging(false);
      const file = e.dataTransfer.files?.[0] ?? null;
      handleFile(file);
    },
    [handleFile]
  );

  const handleDelete = (record: ResumeRecord) => {
    const updated = removeResume(record.id);
    setResumes(updated);
    setConfirmDelete(null);
    toastSuccess("Resume removed from your list.");
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="animate-fade-in">
        <h2 className="text-xl font-semibold text-[var(--text)]">My Resumes</h2>
        <p className="text-sm text-[var(--text-secondary)] mt-1">
          Upload PDF resumes to analyze them against job descriptions.
        </p>
      </div>

      {/* Upload zone */}
      <div
        className={cn(
          "relative rounded-[var(--radius-lg)] border-2 border-dashed p-10 text-center transition-colors duration-150 cursor-pointer",
          dragging
            ? "border-[var(--primary)] bg-[var(--primary-muted)]"
            : "border-[var(--border-strong)] hover:border-[var(--primary)] hover:bg-[var(--surface)]"
        )}
        onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={onDrop}
        onClick={() => !uploading && fileRef.current?.click()}
        role="button"
        aria-label="Upload PDF resume"
        tabIndex={0}
        onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") fileRef.current?.click(); }}
      >
        <input
          ref={fileRef}
          type="file"
          accept="application/pdf"
          className="sr-only"
          onChange={(e) => handleFile(e.target.files?.[0] ?? null)}
          disabled={uploading}
        />

        {uploading ? (
          <div className="space-y-4">
            <div className="text-sm text-[var(--text-secondary)] mb-2">Uploading…</div>
            <div className="mx-auto max-w-xs h-1.5 rounded-full bg-[var(--surface-3)] overflow-hidden">
              <div
                className="h-full rounded-full bg-[var(--primary)] transition-all duration-200"
                style={{ width: `${progress}%` }}
              />
            </div>
            <p className="text-xs text-[var(--text-muted)]">{progress}%</p>
          </div>
        ) : (
          <>
            <div
              className="mx-auto w-14 h-14 rounded-2xl grid place-items-center mb-4"
              style={{ background: "var(--surface-2)", border: "1px solid var(--border)" }}
            >
              <Upload className="w-6 h-6 text-[var(--text-muted)]" />
            </div>
            <p className="text-sm font-medium text-[var(--text)]">
              Drag & drop a PDF here, or{" "}
              <span className="text-[var(--primary)]">browse files</span>
            </p>
            <p className="text-xs text-[var(--text-muted)] mt-1.5">
              PDF only · Max 5 MB
            </p>
          </>
        )}
      </div>

      {/* Resume list */}
      {resumes.length === 0 ? (
        <div className="card">
          <EmptyState
            icon={FileSearch}
            title="No resumes uploaded"
            description="Upload your PDF resume above to get started. All parsing happens automatically."
          />
        </div>
      ) : (
        <section className="card overflow-hidden">
          <div className="px-5 py-4 border-b border-[var(--border)]">
            <h3 className="text-sm font-semibold text-[var(--text)]">
              Uploaded resumes{" "}
              <span className="ml-1.5 text-xs text-[var(--text-muted)] font-normal">
                ({resumes.length})
              </span>
            </h3>
          </div>
          <ul className="divide-y divide-[var(--border)]">
            {resumes.map((r) => (
              <li
                key={r.id}
                className="flex items-center gap-4 px-5 py-4"
              >
                <span
                  className="w-10 h-10 rounded-lg grid place-items-center shrink-0"
                  style={{ background: "var(--surface-2)", border: "1px solid var(--border)" }}
                >
                  <FileText className="w-4 h-4 text-[var(--primary)]" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-sm text-[var(--text)] truncate">
                    {r.original_filename}
                  </p>
                  <p className="flex items-center gap-1 text-xs text-[var(--text-muted)] mt-0.5">
                    <CalendarDays className="w-3 h-3" />
                    {formatDateTime(r.uploaded_at)}
                    <span className="chip ml-2">ID {r.id}</span>
                  </p>
                </div>
                <div className="flex items-center gap-1.5">
                  {r.parsed_preview && (
                    <button
                      className="btn btn-ghost btn-sm p-1.5 text-[var(--text-muted)] hover:text-[var(--text)]"
                      onClick={() => setPreview(r)}
                      aria-label="Preview parsed text"
                    >
                      <Eye className="w-3.5 h-3.5" />
                    </button>
                  )}
                  <button
                    className="btn btn-ghost btn-sm p-1.5 text-[var(--text-muted)] hover:text-[var(--danger)]"
                    onClick={() => setConfirmDelete(r)}
                    aria-label={`Remove ${r.original_filename}`}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* Parsed preview modal */}
      <Modal
        open={!!preview}
        onClose={() => setPreview(null)}
        title="Parsed text preview"
        size="lg"
      >
        <div className="space-y-3">
          <p className="text-xs text-[var(--text-muted)] leading-relaxed">
            First 300 characters extracted from the PDF — used for AI analysis.
          </p>
          <pre className="text-xs text-[var(--text-secondary)] whitespace-pre-wrap leading-relaxed bg-[var(--surface-2)] rounded-[var(--radius-md)] p-4 max-h-64 overflow-y-auto">
            {preview?.parsed_preview ?? ""}
          </pre>
        </div>
        <div className="flex justify-end mt-5">
          <Button variant="secondary" onClick={() => setPreview(null)}>
            Close
          </Button>
        </div>
      </Modal>

      {/* Delete confirmation */}
      <Modal
        open={!!confirmDelete}
        onClose={() => setConfirmDelete(null)}
        title="Remove resume"
        size="sm"
      >
        <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
          Remove{" "}
          <span className="text-[var(--text)] font-medium">
            {confirmDelete?.original_filename}
          </span>{" "}
          from your list? The file remains on the server.
        </p>
        <div className="flex justify-end gap-2.5 mt-6">
          <Button variant="secondary" onClick={() => setConfirmDelete(null)}>
            Cancel
          </Button>
          <Button
            variant="danger"
            onClick={() => confirmDelete && handleDelete(confirmDelete)}
          >
            <Trash2 className="w-3.5 h-3.5" /> Remove
          </Button>
        </div>
      </Modal>
    </div>
  );
}
