import { create } from "zustand";

type AppStore = {
  sidebarOpen: boolean;
  activeOrganizationId: string | null;
  setSidebarOpen: (open: boolean) => void;
  setActiveOrganizationId: (id: string) => void;
};

export const useAppStore = create<AppStore>((set) => ({
  sidebarOpen: false,
  activeOrganizationId: null,
  setSidebarOpen: (sidebarOpen) => set({ sidebarOpen }),
  setActiveOrganizationId: (activeOrganizationId) => set({ activeOrganizationId })
}));
