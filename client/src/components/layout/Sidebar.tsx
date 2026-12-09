"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  FileText,
  Briefcase,
  Sparkles,
  History,
  User,
  Settings,
  PanelLeftClose,
  PanelLeftOpen,
  Sparkle,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface NavItem {
  label: string;
  href: string;
  icon: typeof LayoutDashboard;
  soon?: boolean;
}

//Nav Item list
const nav: NavItem[] = [
  { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { label: "My Resumes", href: "/resumes", icon: FileText },
  { label: "Job Listings", href: "/jobs", icon: Briefcase },
  { label: "AI Analysis", href: "/analysis", icon: Sparkles },
  { label: "Match History", href: "/history", icon: History },
  { label: "Profile", href: "/profile", icon: User },
  { label: "Settings", href: "/settings", icon: Settings },
];

export function Sidebar({
  collapsed,
  onToggle,
  mobileOpen,
  onMobileClose,
}: {
  collapsed: boolean;
  onToggle: () => void;
  mobileOpen: boolean;
  onMobileClose: () => void;
}) {
  const pathname = usePathname();

  const navContent = (
    <div className="flex flex-col h-full">
      {/* Brand */}
      <div
        className={cn(
          "flex items-center gap-2.5 h-16 px-4 shrink-0",
          collapsed && "lg:justify-center lg:px-0"
        )}
      >
        <div
          className="w-8 h-8 rounded-lg grid place-items-center shrink-0"
          style={{ background: "var(--primary)" }}
        >
          <Sparkle className="w-4 h-4 text-white" />
        </div>

        {!collapsed && (
          <div className="leading-tight">
            <p className="text-sm font-semibold text-[var(--text)]">Job Copilot</p>
            <p className="text-[10px] text-[var(--text-muted)] tracking-wide uppercase">
              AI Career Suite
            </p>
          </div>
        )}
      </div>

      {/* Nav */}
      <nav className="flex-1 px-2.5 py-3 space-y-0.5 overflow-y-auto" aria-label="Main">
        {!collapsed && (
          <p className="px-2.5 pb-2 pt-1 text-[10px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
            Workspace
          </p>
        )}
        {nav.map((item) => {
          const active =
            pathname === item.href || pathname.startsWith(item.href + "/");
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onMobileClose}
              className={cn(
                "flex items-center gap-3 px-2.5 py-2 rounded-[var(--radius-md)] text-sm transition-colors duration-150",
                collapsed && "lg:justify-center lg:px-0",
                active
                  ? "text-[var(--text)] font-medium"
                  : "text-[var(--text-secondary)] hover:text-[var(--text)]"
              )}
              style={active ? { background: "var(--primary-muted)" } : undefined}
              title={collapsed ? item.label : undefined}
            >
              <item.icon
                className={cn("w-4 h-4 shrink-0", active && "text-[var(--primary)]")}
              />
              {!collapsed && <span>{item.label}</span>}
              {!collapsed && active && (
                <span className="ml-auto w-1.5 h-1.5 rounded-full bg-[var(--primary)]" />
              )}
            </Link>
          );
        })}
      </nav>

      {/* Collapse control (desktop) */}
      <div className="p-2.5 border-t border-[var(--border)] hidden lg:block">
        <button
          onClick={onToggle}
          className="btn btn-ghost w-full gap-3 text-[var(--text-muted)] hover:text-[var(--text-secondary)]"
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
        >
          {collapsed ? (
            <PanelLeftOpen className="w-4 h-4" />
          ) : (
            <PanelLeftClose className="w-4 h-4" />
          )}
          {!collapsed && <span className="text-xs">Collapse</span>}
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop sidebar */}
      <aside
        className={cn(
          "hidden lg:flex flex-col shrink-0 h-screen sticky top-0 border-r border-[var(--border)] bg-[var(--surface)] transition-[width] duration-200",
          collapsed ? "w-16" : "w-60"
        )}
      >
        {navContent}
      </aside>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 z-40">
          <div
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            onClick={onMobileClose}
          />
          <aside className="absolute left-0 top-0 h-full w-64 bg-[var(--surface)] border-r border-[var(--border)] animate-slide-in-right flex flex-col">
            {navContent}
          </aside>
        </div>
      )}
    </>
  );
}
