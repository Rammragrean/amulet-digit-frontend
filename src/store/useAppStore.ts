import { create } from 'zustand'
import { persist } from 'zustand/middleware'

interface UserProfile {
  id: string
  line_uid: string
  display_name: string | null
  avatar_url: string | null
  unlocked_gurus: { guru_id: string; draw_id: string; expires_at: string }[]
  dream_quota: { used_today: boolean; free_per_day: number }
}

interface AppStore {
  // User state
  lineUid: string | null
  profile: UserProfile | null
  setLineUid: (uid: string) => void
  setProfile: (profile: UserProfile) => void
  clearUser: () => void

  // UI state
  isLoading: boolean
  setLoading: (v: boolean) => void
  error: string | null
  setError: (msg: string | null) => void
}

export const useAppStore = create<AppStore>()(
  persist(
    (set) => ({
      lineUid: null,
      profile: null,
      setLineUid: (uid) => set({ lineUid: uid }),
      setProfile: (profile) => set({ profile }),
      clearUser: () => set({ lineUid: null, profile: null }),

      isLoading: false,
      setLoading: (v) => set({ isLoading: v }),
      error: null,
      setError: (msg) => set({ error: msg }),
    }),
    {
      name: 'amulet-digit-store',
      partialize: (s) => ({ lineUid: s.lineUid }),
    },
  ),
)
