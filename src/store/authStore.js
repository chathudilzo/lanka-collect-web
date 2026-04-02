import { LogOut } from "lucide-react";
import { create } from "zustand";

const useAuthStore = create((set) => ({
  user: JSON.parse(localStorage.getItem("user")) || null,
  token: localStorage.getItem("token") || null,

  activeBranch: localStorage.getItem("activeBranch") || null,

  login: (userData, tokenData) => {
    localStorage.setItem("user", JSON.stringify(userData));
    localStorage.setItem("token", tokenData);
    localStorage.setItem("activeBranch", userData.branchId);
    set({
      user: userData,
      token: tokenData,
      activeBranch: userData.branchId,
    });
  },

  LogOut: () => {
    localStorage.removeItem("user");
    localStorage.removeItem("token");
    localStorage.removeItem("activeBranch");

    set({ user: null, token: null });
  },

  setActiveBranch: (branchId) => {
    localStorage.setItem("activeBranch", branchId);
    set({ activeBranch: branchId });
  },
}));

export default useAuthStore;
