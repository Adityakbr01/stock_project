// store/auth.ts
import { create } from "zustand";

interface User {
  id: string;
  email: string;
  name: string;
  role: string;
  avatar: string;
  createdAt: string;
  updatedAt: string;
}

interface AuthState {
  accessToken: string | null;
  user: User | null;
  loading: boolean; // ✅ new loading state
  setAccessToken: (token: string | null) => void;
  setUser: (user: User) => void;
  clearAuth: () => void;
  setLoading: (val: boolean) => void; // ✅ set loading
}

// ✅ Safe get from localStorage
const getUserFromLocalStorage = (): User | null => {
  if (typeof window !== "undefined") {
    try {
      return JSON.parse(localStorage.getItem("user") || "null");
    } catch {
      return null;
    }
  }
  return null;
};

export const useAuthStore = create<AuthState>((set) => ({
  accessToken: null,
  user: getUserFromLocalStorage(),
  loading: true, // ✅ initial loading true
  setAccessToken: (token) => set({ accessToken: token }),
  setUser: (user) => {
    set({ user, loading: false });
    if (typeof window !== "undefined") {
      localStorage.setItem("user", JSON.stringify(user));
    }
  },
  clearAuth: () => {
    set({ accessToken: null, user: null, loading: false });
    
    if (typeof window !== "undefined") {
      localStorage.removeItem("user");
      // window.location.reload();
    }
  },
  setLoading: (val) => set({ loading: val }), // ✅ helper to manually set loading
}));
