import { create } from "zustand";
import type { AuthUser } from "@/lib/types";

interface AuthState {
  user: AuthUser | null;
  token: string | null;
  isHydrated: boolean;

  setAuth: (user: AuthUser, token: string) => void;
  loadFromStorage: () => void;
  logout: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  token: null,
  isHydrated: false,

  setAuth: (user, token) => {
    localStorage.setItem("token", token);
    localStorage.setItem("user", JSON.stringify(user));

    set({ user, token });
  },

  loadFromStorage: () => {
    const token = localStorage.getItem("token");
    const userRaw = localStorage.getItem("user");

    if (token && userRaw) {
      try {
        set({
          token,
          user: JSON.parse(userRaw) as AuthUser,
          isHydrated: true,
        });
        return;
      } catch {
        // Corrupt stored user — clear it and treat as signed out.
        localStorage.removeItem("user");
        localStorage.removeItem("token");
      }
    }
    set({ isHydrated: true });
  },

  logout: () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");

    set({
      user: null,
      token: null,
    });
  },
}));
