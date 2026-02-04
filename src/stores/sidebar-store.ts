import { create } from 'zustand'

interface SidebarState {
  isOpen: boolean
  isAIPanelOpen: boolean
  aiContext: { type: string; id?: string; data?: Record<string, unknown> } | null
  toggleSidebar: () => void
  setSidebarOpen: (open: boolean) => void
  toggleAIPanel: () => void
  setAIPanelOpen: (open: boolean) => void
  setAIContext: (context: { type: string; id?: string; data?: Record<string, unknown> } | null) => void
}

export const useSidebarStore = create<SidebarState>((set) => ({
  isOpen: true,
  isAIPanelOpen: false,
  aiContext: null,
  toggleSidebar: () => set((state) => ({ isOpen: !state.isOpen })),
  setSidebarOpen: (open) => set({ isOpen: open }),
  toggleAIPanel: () => set((state) => ({ isAIPanelOpen: !state.isAIPanelOpen })),
  setAIPanelOpen: (open) => set({ isAIPanelOpen: open }),
  setAIContext: (context) => set({ aiContext: context }),
}))
