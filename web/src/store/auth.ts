// store/auth.ts
import { create } from "zustand";

export interface Subscription {
  _id: string;
  plan: {
    _id: string;
    name: string;
    description: string;
    price: number;
    currency: string;
    period: string;
    features: string[];
    isActive: boolean;
  };
  status: string;
  startDate: string;
  endDate: string;
  paymentId?: string;
  remainingDays?: number;
  isActive?: boolean;
}

interface User {
  id: string;
  email: string;
  name?: string;
  role: string;
  avatar?: string;
  createdAt: string;
  updatedAt: string;
  subscriptions: Subscription[];
  currentSubscription?: Subscription | null;
}

export interface UserAPIResponse {
  _id: string;
  email: string;
  username?: string;
  role: string;
  profilePicture?: string;
  createdAt: string;
  updatedAt: string;
  subscriptions: Subscription[];
  currentSubscription?: Subscription | null;
}
// ✅ Auth store state type
interface AuthState {
  accessToken: string | null;
  user: User | null;
  loading: boolean;
  setAccessToken: (token: string | null) => void;
  setUser: (userData: User) => void; // you can replace `any` with your API user type if available
  clearAuth: () => void;
  setLoading: (val: boolean) => void;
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
  loading: true,
  setAccessToken: (token: string | null) => set({ accessToken: token }),
  setUser: (userData: User) => {
    const user: User = {
      id: userData.id,
      email: userData.email,
      name: userData.name || "",
      role: userData.role,
      avatar: userData.avatar || "",
      createdAt: userData.createdAt,
      updatedAt: userData.updatedAt,
      subscriptions: userData.subscriptions || [],
      currentSubscription: userData.currentSubscription || null,
    };
    set({ user, loading: false });

    if (typeof window !== "undefined") {
      localStorage.setItem("user", JSON.stringify(user));
    }
  },
  clearAuth: () => {
    set({ accessToken: null, user: null, loading: false });
    if (typeof window !== "undefined") {
      localStorage.removeItem("user");
    }
  },
  setLoading: (val: boolean) => set({ loading: val }),
}));
