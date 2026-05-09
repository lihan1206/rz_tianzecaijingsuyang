import { create } from "zustand";

interface Profile {
  id: number;
  email: string | null;
  phone: string | null;
  name: string;
  is_admin: boolean;
}

interface AuthState {
  token: string;
  profile: Profile | null;
  setToken: (token: string) => void;
  setProfile: (profile: Profile | null) => void;
  logout: () => void;
}

const savedToken = localStorage.getItem("tianze_token") ?? "";

export const useAuthStore = create<AuthState>((set) => ({
  token: savedToken,
  profile: null,
  setToken: (token) => {
    localStorage.setItem("tianze_token", token);
    set({ token });
  },
  setProfile: (profile) => set({ profile }),
  logout: () => {
    localStorage.removeItem("tianze_token");
    set({ token: "", profile: null });
  },
}));
