"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { LogOut, Mail, ShieldCheck, User as UserIcon } from "lucide-react";
import { useAuthStore } from "@/store/authStore";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Modal } from "@/components/ui/Modal";

export default function ProfilePage() {
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const logout = useAuthStore((s) => s.logout);
  const [confirmLogout, setConfirmLogout] = useState(false);

  const email = (user as { email?: string } | null)?.email ?? "—";
  const initials = email.split("@")[0].slice(0, 2).toUpperCase();

  const handleLogout = () => {
    logout();
    router.push("/login");
  };

  return (
    <div className="max-w-2xl space-y-6">
      <div className="animate-fade-in">
        <h2 className="text-xl font-semibold text-[var(--text)]">Profile</h2>
        <p className="text-sm text-[var(--text-secondary)] mt-1">
          Your account information.
        </p>
      </div>

      {/* Identity card */}
      <section className="card p-6 flex flex-col sm:flex-row items-center sm:items-start gap-5 animate-fade-in">
        <span
          className="w-16 h-16 rounded-2xl grid place-items-center text-lg font-semibold text-white shrink-0"
          style={{ background: "var(--primary)" }}
        >
          {initials || <UserIcon className="w-6 h-6" />}
        </span>
        <div className="text-center sm:text-left">
          <h3 className="text-base font-semibold text-[var(--text)]">
            {email.split("@")[0]}
          </h3>
          <p className="flex items-center gap-1.5 justify-center sm:justify-start text-sm text-[var(--text-secondary)] mt-1">
            <Mail className="w-3.5 h-3.5 text-[var(--text-muted)]" />
            {email}
          </p>
          <span className="chip chip-success mt-3">
            <ShieldCheck className="w-3 h-3" />
            Active session
          </span>
        </div>
      </section>

      {/* Read-only account details (backend has no profile-update endpoint) */}
      <section className="card p-6 animate-fade-in">
        <h3 className="text-sm font-semibold text-[var(--text)] mb-4">
          Account details
        </h3>
        <div className="space-y-4 max-w-sm">
          <Input label="Email" value={email} disabled />
          <p className="text-[11px] text-[var(--text-muted)] leading-relaxed px-0.5">
            Profile editing isn&apos;t available yet — the backend has no
            profile-update endpoint. This view shows your authenticated
            account data.
          </p>
        </div>
      </section>

      {/* Danger zone */}
      <section className="card p-6 animate-fade-in">
        <h3 className="text-sm font-semibold text-[var(--danger)] mb-2">
          Session
        </h3>
        <p className="text-xs text-[var(--text-secondary)] mb-4">
          Sign out of this device. You can sign back in at any time.
        </p>
        <Button variant="danger" onClick={() => setConfirmLogout(true)}>
          <LogOut className="w-3.5 h-3.5" /> Log out
        </Button>
      </section>

      <Modal
        open={confirmLogout}
        onClose={() => setConfirmLogout(false)}
        title="Log out"
        size="sm"
      >
        <p className="text-sm text-[var(--text-secondary)]">
          Are you sure you want to log out?
        </p>
        <div className="flex justify-end gap-2.5 mt-6">
          <Button variant="secondary" onClick={() => setConfirmLogout(false)}>
            Cancel
          </Button>
          <Button variant="danger" onClick={handleLogout}>
            Log out
          </Button>
        </div>
      </Modal>
    </div>
  );
}
