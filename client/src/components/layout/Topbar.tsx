"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import { Menu, LogOut, User as UserIcon, ChevronDown } from "lucide-react";
import { useAuthStore } from "@/store/authStore";
import { getErrorMessage } from "@/lib/api";

//Routes 

const pageTitles: Record<string, { title: string; crumb: string }> = {
  "/dashboard": { title: "Dashboard", crumb: "Workspace" },
  "/resumes": { title: "My Resumes", crumb: "Workspace" },
  "/jobs": { title: "Job Listings", crumb: "Workspace" },
  "/analysis": { title: "AI Analysis", crumb: "AI Copilot" },
  "/history": { title: "Match History", crumb: "AI Copilot" },
  "/profile": { title: "Profile", crumb: "Account" },
  "/settings": { title: "Settings", crumb: "Account" },
};

export function Topbar({ onMobileMenu }: { onMobileMenu: () => void }) {
  const pathname = usePathname();
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const logout = useAuthStore((s) => s.logout);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  const meta = pageTitles[pathname] ?? {
    title: "Job Copilot",
    crumb: "Workspace",
  };

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", onDocClick);
    return () => document.removeEventListener("mousedown", onDocClick);
  }, []);

  const handleLogout = () => {
    logout();
    router.push("/login");
  };

  const email = (user as { email?: string } | null)?.email ?? "Account";
  const initials = email
    .split("@")[0]
    .slice(0, 2)
    .toUpperCase();

  return (
    <header className="sticky top-0 z-30 flex items-center gap-3 h-16 px-4 lg:px-6 border-b border-[var(--border)] bg-[var(--bg)]/85 backdrop-blur-md">
      <button
        className="lg:hidden btn btn-ghost p-2 text-[var(--text-secondary)]"
        onClick={onMobileMenu}
        aria-label="Open navigation"
      >
        <Menu className="w-5 h-5" />
      </button>

      <div className="min-w-0">
        <p className="text-[11px] text-[var(--text-muted)] hidden sm:block">
          {meta.crumb} <span className="mx-1">/</span>
          <span className="text-[var(--text-secondary)]">{meta.title}</span>
        </p>
        <h1 className="text-[15px] font-semibold text-[var(--text)] truncate">
          {meta.title}
        </h1>
      </div>

      <div className="flex-1" />

      {/* Profile menu */}
      <div className="relative" ref={menuRef}>
        <button
          onClick={() => setMenuOpen((v) => !v)}
          className="flex items-center gap-2.5 p-1.5 pr-2.5 rounded-[var(--radius-md)] hover:bg-[var(--surface-2)] transition-colors"
          aria-haspopup="menu"
          aria-expanded={menuOpen}
        >
          <span
            className="w-8 h-8 rounded-full grid place-items-center text-xs font-semibold text-white shrink-0"
            style={{ background: "var(--primary)" }}
          >
            {initials || <UserIcon className="w-4 h-4" />}
          </span>
          <span className="text-xs text-[var(--text-secondary)] hidden md:block max-w-[160px] truncate">
            {email}
          </span>
          <ChevronDown className="w-3.5 h-3.5 text-[var(--text-muted)]" />
        </button>

        {menuOpen && (
          <div
            className="absolute right-0 mt-2 w-52 card py-1.5 animate-scale-in shadow-[var(--shadow-lg)]"
            role="menu"
          >
            <button
              className="flex w-full items-center gap-2.5 px-3.5 py-2 text-sm text-[var(--text-secondary)] hover:text-[var(--text)] hover:bg-[var(--surface-2)] transition-colors"
              onClick={() => {
                setMenuOpen(false);
                router.push("/profile");
              }}
              role="menuitem"
            >
              <UserIcon className="w-3.5 h-3.5" /> Profile
            </button>
            <button
              className="flex w-full items-center gap-2.5 px-3.5 py-2 text-sm text-[var(--danger)] hover:bg-[var(--danger-muted)] transition-colors"
              onClick={handleLogout}
              role="menuitem"
            >
              <LogOut className="w-3.5 h-3.5" /> Log out
            </button>
          </div>
        )}
      </div>
    </header>
  );
}

// Re-export so pages can surface auth errors consistently.
export { getErrorMessage };
