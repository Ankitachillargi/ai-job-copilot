"use client";

import { useEffect } from "react";
import { useAuthStore } from "@/store/authStore";

/** Runs once on app mount: restores auth state from localStorage. */
export function AuthHydrator() {
  const loadFromStorage = useAuthStore((s) => s.loadFromStorage);

  useEffect(() => {
    loadFromStorage();
  }, [loadFromStorage]);

  return null;
}
