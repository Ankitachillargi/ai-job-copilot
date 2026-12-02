"use client";

import { type FormEvent, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Sparkle, ArrowRight } from "lucide-react";
import { loginUser } from "@/lib/queries/auth";
import { getErrorMessage } from "@/lib/api";
import { useAuthStore } from "@/store/authStore";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { toastError } from "@/components/ui/Toaster";

export default function LoginPage() {
  const router = useRouter();
  const setAuth = useAuthStore((s) => s.setAuth);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!email.trim() || !password) {
      setError("Please enter your email and password.");
      return;
    }

    try {
      setLoading(true);
      const res = await loginUser({ email: email.trim(), password });
      const { user, token } = res.data;
      setAuth(user, token);
      router.push("/dashboard");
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
        {/* Brand */}
        <div className="flex flex-col items-center mb-8">
          <div
            className="w-11 h-11 rounded-xl grid place-items-center mb-4"
            style={{ background: "var(--primary)" }}
          >
            <Sparkle className="w-5 h-5 text-white" />
          </div>
          <h1 className="text-xl font-semibold text-[var(--text)]">Welcome back</h1>
          <p className="text-sm text-[var(--text-secondary)] mt-1.5">
            Sign in to continue to your workspace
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
                placeholder="••••••••"
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>

            <Button type="submit" loading={loading} className="w-full mt-6">
              Sign in
              {!loading && <ArrowRight className="w-3.5 h-3.5" />}
            </Button>
          </form>
        </div>

        <p className="text-center text-sm text-[var(--text-secondary)] mt-5">
          Don&apos;t have an account?{" "}
          <Link
            href="/register"
            className="text-[var(--primary)] hover:text-[var(--primary-hover)] font-medium transition-colors"
          >
            Create one
          </Link>
        </p>
      </div>
    </main>
  );
}
