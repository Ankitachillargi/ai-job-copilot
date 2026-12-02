"use client";

import { useState } from "react";
import {
  Settings as SettingsIcon,
  Bell,
  Palette,
  Server,
  Info,
  Monitor,
} from "lucide-react";
import { useAuthStore } from "@/store/authStore";
import { API_BASE_URL } from "@/lib/api";
import { cn } from "@/lib/utils";

function Toggle({
  checked,
  onChange,
  label,
  description,
  disabled,
  disabledNote,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  label: string;
  description: string;
  disabled?: boolean;
  disabledNote?: string;
}) {
  return (
    <div
      className={cn(
        "flex items-start justify-between gap-4 py-4",
        disabled && "opacity-60"
      )}
    >
      <div className="min-w-0">
        <p className="text-sm text-[var(--text)]">{label}</p>
        <p className="text-xs text-[var(--text-muted)] mt-0.5 leading-relaxed">
          {disabledNote ?? description}
        </p>
      </div>
      <button
        role="switch"
        aria-checked={checked}
        aria-label={label}
        disabled={disabled}
        onClick={() => onChange(!checked)}
        className={cn(
          "relative w-9 h-5 rounded-full shrink-0 mt-0.5 transition-colors",
          checked ? "bg-[var(--primary)]" : "bg-[var(--surface-3)]"
        )}
      >
        <span
          className={cn(
            "absolute top-0.5 w-4 h-4 rounded-full bg-white transition-transform",
            checked ? "translate-x-[18px]" : "translate-x-0.5"
          )}
        />
      </button>
    </div>
  );
}

export default function SettingsPage() {
  const user = useAuthStore((s) => s.user);
  const [theme, setTheme] = useState<"dark" | "system">(() =>
    typeof window !== "undefined" &&
    localStorage.getItem("copilot:theme") === "system"
      ? "system"
      : "dark"
  );

  const email = (user as { email?: string } | null)?.email ?? "—";

  return (
    <div className="max-w-2xl space-y-6">
      <div className="animate-fade-in">
        <h2 className="text-xl font-semibold text-[var(--text)] flex items-center gap-2.5">
          <SettingsIcon className="w-5 h-5 text-[var(--text-muted)]" />
          Settings
        </h2>
        <p className="text-sm text-[var(--text-secondary)] mt-1">
          Preferences for your workspace.
        </p>
      </div>

      {/* Appearance */}
      <section className="card p-6 animate-fade-in">
        <h3 className="flex items-center gap-2 text-sm font-semibold text-[var(--text)] mb-1">
          <Palette className="w-4 h-4 text-[var(--text-muted)]" />
          Appearance
        </h3>
        <p className="text-xs text-[var(--text-muted)] mb-3">
          The interface is optimized for dark mode.
        </p>

        <div className="flex gap-2.5">
          {(
            [
              { value: "dark", label: "Dark", icon: Monitor },
              { value: "system", label: "System", icon: Monitor },
            ] as const
          ).map((opt) => (
            <button
              key={opt.value}
              onClick={() => {
                setTheme(opt.value);
                localStorage.setItem("copilot:theme", opt.value);
              }}
              className={cn(
                "flex-1 rounded-[var(--radius-md)] border p-3 text-xs transition-colors",
                theme === opt.value
                  ? "border-[var(--primary)] text-[var(--text)] bg-[var(--primary-muted)]"
                  : "border-[var(--border)] text-[var(--text-secondary)] hover:border-[var(--border-strong)]"
              )}
            >
              {opt.label}
            </button>
          ))}
        </div>
        <p className="text-[11px] text-[var(--text-muted)] mt-2.5 leading-relaxed">
          System mode follows your OS preference where supported.
        </p>
      </section>

      {/* Notifications */}
      <section className="card p-6 animate-fade-in">
        <h3 className="flex items-center gap-2 text-sm font-semibold text-[var(--text)] mb-1">
          <Bell className="w-4 h-4 text-[var(--text-muted)]" />
          Notifications
        </h3>
        <div className="divide-y divide-[var(--border)]">
          <Toggle
            checked={false}
            onChange={() => {}}
            disabled
            disabledNote="Email notifications require backend support — coming soon."
            label="Email updates"
            description="Get notified about new analyses"
          />
          <Toggle
            checked
            onChange={() => {}}
            disabled
            disabledNote="In-app toasts are always enabled for actions like uploads and analyses."
            label="In-app toasts"
            description="Action feedback"
          />
        </div>
      </section>

      {/* Connection */}
      <section className="card p-6 animate-fade-in">
        <h3 className="flex items-center gap-2 text-sm font-semibold text-[var(--text)] mb-4">
          <Server className="w-4 h-4 text-[var(--text-muted)]" />
          Connection
        </h3>
        <dl className="space-y-3 text-xs">
          <div className="flex justify-between gap-4">
            <dt className="text-[var(--text-muted)]">API server</dt>
            <dd className="text-[var(--text-secondary)] font-mono">
              {API_BASE_URL}
            </dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="text-[var(--text-muted)]">Signed in as</dt>
            <dd className="text-[var(--text-secondary)] truncate max-w-[220px]">
              {email}
            </dd>
          </div>
        </dl>
        <p className="text-[11px] text-[var(--text-muted)] mt-4 leading-relaxed">
          To point the app at a different API server, set{" "}
          <code className="font-mono text-[var(--text-secondary)]">
            NEXT_PUBLIC_API_URL
          </code>{" "}
          before building the client.
        </p>
      </section>

      {/* About */}
      <section className="card p-6 animate-fade-in">
        <div className="flex items-center gap-2.5 text-xs text-[var(--text-muted)]">
          <Info className="w-3.5 h-3.5" />
          <span>AI Job Copilot · Frontend v2.0 · Next.js 16</span>
        </div>
      </section>
    </div>
  );
}
