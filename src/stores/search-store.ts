import { create } from 'zustand'

interface SearchState {
  isOpen: boolean
  query: string
  setOpen: (open: boolean) => void
  setQuery: (query: string) => void
  toggle: () => void
}

export const useSearchStore = create<SearchState>((set) => ({
  isOpen: false,
  query: '',
  setOpen: (open) => set({ isOpen: open }),
  setQuery: (query) => set({ query }),
  toggle: () => set((state) => ({ isOpen: !state.isOpen })),
}))
