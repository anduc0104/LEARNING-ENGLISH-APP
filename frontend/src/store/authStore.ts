import { create } from "zustand";
import { api } from "../services/api";
import type { User } from "../types";

const USER_KEY = "lingualoop_user";

interface AuthState {
  user: User | null;
  hydrated: boolean;
  loadMe: () => Promise<void>;
  updateProfile: (payload: Partial<Pick<User, "fullName" | "avatarUrl">>) => Promise<void>;
}

const storedUser = localStorage.getItem(USER_KEY);

export const useAuthStore = create<AuthState>((set) => ({
  user: storedUser ? JSON.parse(storedUser) : null,
  hydrated: false,
  loadMe: async () => {
    try {
      const { data } = await api.get("/auth/me");
      localStorage.setItem(USER_KEY, JSON.stringify(data.user));
      set({ user: data.user, hydrated: true });
    } catch {
      set({ hydrated: true });
    }
  },
  updateProfile: async (payload) => {
    const { data } = await api.put("/auth/profile", payload);
    localStorage.setItem(USER_KEY, JSON.stringify(data.user));
    set({ user: data.user });
  }
}));
