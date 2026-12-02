"use client";

import { type FormEvent, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Sparkle, ArrowRight, CheckCircle2 } from "lucide-react";
import { registerUser } from "@/lib/queries/auth";
import { getErrorMessage } from "@/lib/api";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { toastSuccess, toastError } from "@/components/ui/Toaster";

export default function RegisterPage() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const validate = (): string | null => {
    if (!email.trim()) return "Please enter your email.";
    if (!/^\S+@\S+\.\S+$/.test(email)) return "Please enter a valid email address.";
    if (password.length < 8) return "Password must be at least 8 characters.";
    if (password !== confirm) return "Passwords do not match.";
    return null;
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const problem = validate();
    setError(problem);
    if (problem) return;

    try {
      setLoading(true);
      await registerUser({ email: email.trim(), password });
      toastSuccess("Account created. You can now sign in.");
      router.push("/login");
    } catch (err: unknown) {
      const msg = getErrorMessage(err);
      setError(msg);
      toastError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen grid place-items-center bg-[var(--bg)] px-4">
      <div className="w-full max-w-sm animate-fade-in">
        <div className="flex flex-col items-center mb-8">
          <div
            className="w-11 h-11 rounded-xl grid place-items-center mb-4"
            style={{ background: "var(--primary)" }}
          >
            <Sparkle className="w-5 h-5 text-white" />
          </div>
          <h1 className="text-xl font-semibold text-[var(--text)]">
            Create your account
          </h1>
          <p className="text-sm text-[var(--text-secondary)] mt-1.5">
            Start analyzing resumes with AI
          </p>
        </div>

        <div className="card p-6">
          <form onSubmit={handleSubmit} noValidate>
            <div className="space-y-4">
              <Input
                label="Email"
                type="email"
                placeholder="you@example.com"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                error={error ?? undefined}
              />
              <Input
                label="Password"
                type="password"
                placeholder="At least 8 characters"
                autoComplete="new-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
              <Input
                label="Confirm password"
                type="password"
                placeholder="Repeat your password"
                autoComplete="new-password"
                value={confirm}
                onChange={(e) => setConfirm(e.target.value)}
              />
            </div>

            <Button type="submit" loading={loading} className="w-full mt-6">
              Create account
              {!loading && <ArrowRight className="w-3.5 h-3.5" />}
            </Button>
          </form>

          <div className="flex items-start gap-2 mt-5 px-1">
            <CheckCircle2 className="w-3.5 h-3.5 text-[var(--success)] mt-0.5 shrink-0" />
            <p className="text-[11px] leading-relaxed text-[var(--text-muted)]">
              Your password is stored securely with bcrypt hashing.
            </p>
          </div>
        </div>

        <p className="text-center text-sm text-[var(--text-secondary)] mt-5">
          Already have an account?{" "}
          <Link
            href="/login"
            className="text-[var(--primary)] hover:text-[var(--primary-hover)] font-medium transition-colors"
          >
            Sign in
          </Link>
        </p>
      </div>
    </main>
  );
}
