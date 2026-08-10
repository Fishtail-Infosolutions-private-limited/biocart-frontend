import { create } from "zustand";
import Cookies from "js-cookie";
import { User } from "@/lib/types";

interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  setAuth: (user: User, token: string) => void;
  updateUser: (user: User) => void;
  logout: () => void;
  initializeAuth: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  token: typeof window !== "undefined" ? Cookies.get("auth_token") || null : null,
  isAuthenticated: typeof window !== "undefined" ? Boolean(Cookies.get("auth_token")) : false,
  isLoading: true,

  setAuth: (user: User, token: string) => {
    Cookies.set("auth_token", token, { expires: 7 });
    if (user?.role) {
      Cookies.set("user_role", user.role, { expires: 7 });
    }
    if (typeof window !== "undefined") {
      localStorage.setItem("user_profile", JSON.stringify(user));
    }
    set({
      user,
      token,
      isAuthenticated: true,
      isLoading: false,
    });
  },

  updateUser: (user: User) => {
    if (user?.role) {
      Cookies.set("user_role", user.role, { expires: 7 });
    }
    if (typeof window !== "undefined") {
      localStorage.setItem("user_profile", JSON.stringify(user));
    }
    set({ user });
  },

  logout: () => {
    Cookies.remove("auth_token");
    Cookies.remove("user_role");
    if (typeof window !== "undefined") {
      localStorage.removeItem("user_profile");
    }
    set({
      user: null,
      token: null,
      isAuthenticated: false,
      isLoading: false,
    });
  },

  initializeAuth: () => {
    if (typeof window === "undefined") return;

    const token = Cookies.get("auth_token");
    const storedUser = localStorage.getItem("user_profile");

    if (token && storedUser) {
      try {
        const user = JSON.parse(storedUser) as User;
        if (user?.role) {
          Cookies.set("user_role", user.role, { expires: 7 });
        }
        set({
          user,
          token,
          isAuthenticated: true,
          isLoading: false,
        });
        return;
      } catch {
        /* invalid JSON */
      }
    }

    if (!token) {
      Cookies.remove("user_role");
      set({
        user: null,
        token: null,
        isAuthenticated: false,
        isLoading: false,
      });
    } else {
      set({ isLoading: false });
    }
  },
}));
