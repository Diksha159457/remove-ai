import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { UserProfile } from '../types'

interface AppState {
  onboarded: boolean
  profile: UserProfile
  completedSessions: number
  totalMinutes: number
  completeOnboarding: (profile: UserProfile) => void
  completeWorkout: (minutes: number) => void
  reset: () => void
}

const initialProfile: UserProfile = {
  goal: 'habit',
  duration: 10,
  location: 'home',
}

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      onboarded: false,
      profile: initialProfile,
      completedSessions: 0,
      totalMinutes: 0,

      completeOnboarding: (profile) =>
        set({ profile, onboarded: true }),

      completeWorkout: (minutes) =>
        set((state) => ({
          completedSessions: state.completedSessions + 1,
          totalMinutes: state.totalMinutes + minutes,
        })),

      reset: () =>
        set({
          onboarded: false,
          profile: initialProfile,
          completedSessions: 0,
          totalMinutes: 0,
        }),
    }),
    { name: 'remove-app-v1' }
  )
)
