import type { Energy, UserProfile } from '../types'

export type ComebackReason =
  | 'busy'
  | 'tired'
  | 'bored'
  | 'break'

export interface WorkoutPlan {
  title: string
  duration: number
  description: string
  source: 'rules'
}

export function generatePlan(
  profile: UserProfile,
  energy: Energy,
  reason?: ComebackReason
): WorkoutPlan {
  let duration = profile.duration
  let title = 'Your daily movement'
  let description = 'A comfortable session at your own pace.'

  if (energy === 'low') {
    duration = Math.min(duration, 5)
    title = 'Gentle reset'
    description = 'Keep it light today. Rest is also an option.'
  }

  if (energy === 'high') {
    title = 'Momentum mission'
    description = 'Bring your energy, without pushing beyond your comfort.'
  }

  if (reason === 'busy') {
    duration = Math.min(duration, 5)
    title = 'The five-minute comeback'
    description = 'A small session for a busy day.'
  }

  if (reason === 'tired') {
    duration = Math.min(duration, 3)
    title = 'Gentle movement'
    description = 'Move gently or choose to rest today.'
  }

  if (reason === 'bored') {
    title = 'Switch it up'
    description = 'Try walking or moving to your favorite song.'
  }

  if (reason === 'break') {
    duration = Math.min(duration, 5)
    title = 'Welcome back'
    description = 'No catching up required. Start comfortably.'
  }

  return {
    title,
    duration,
    description,
    source: 'rules',
  }
}
