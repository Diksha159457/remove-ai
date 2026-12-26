import axios from 'axios'
import { getAccessToken } from './supabase'
import type { UserProfile } from '../types'
import type { Mission, MissionCheckIn } from '../types/api'

const api = axios.create({
  baseURL: import.meta.env.PROD ? '/api' : (import.meta.env.VITE_API_URL || '/api'),
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
})

api.interceptors.request.use(async (config) => {
  const token = await getAccessToken()

  config.headers.Authorization = `Bearer ${token}`

  return config
})

export async function saveProfile(
  profile: UserProfile,
): Promise<UserProfile> {
  const response = await api.put('/profiles/me', profile)
  return response.data
}

export async function getProfile(): Promise<UserProfile | null> {
  try {
    const response = await api.get('/profiles/me')
    return response.data
  } catch (error) {
    if (
      axios.isAxiosError(error) &&
      error.response?.status === 404
    ) {
      return null
    }

    throw error
  }
}

export async function generateMission(
  checkIn: MissionCheckIn,
): Promise<Mission> {
  const response = await api.post<Mission>(
    '/missions/generate',
    checkIn,
  )

  return response.data
}

export function getErrorMessage(error: unknown): string {
  if (axios.isAxiosError(error)) {
    if (error.code === 'ECONNABORTED') {
      return 'Your connection is taking longer than expected. Please try again.'
    }

    if (!error.response) {
      return 'Unable to connect. Check your internet connection.'
    }

    if (error.response.status === 401) return 'Session could not be verified (401). Retry your connection.'
    if (error.response.status === 404) return 'API endpoint not found (404). Check the backend URL.'
    if (error.response.status >= 500) return `Server error (${error.response.status}). Please retry.`
    if (error.response.status === 429) {
      return 'Too many requests. Please try again shortly.'
    }
  }

  if (error instanceof Error) {
    if (/timeout|timed out|fetch|network/i.test(error.message)) {
      return 'Connection interrupted. Please check your internet and retry.'
    }
  }

  return 'Unable to complete the request. Please try again.'
}

export async function completeMission(missionId: string) {
  const response = await api.post('/workouts/complete', {
    mission_id: missionId,
  })

  return response.data
}

export async function getWorkoutStats(): Promise<
  import('../types/api').WorkoutStats
> {
  const response = await api.get('/workouts/stats')
  return response.data
}

export async function getWorkoutHistory(): Promise<
  import('../types/api').WorkoutSession[]
> {
  const response = await api.get('/workouts/history')
  return response.data.workouts
}

export async function createSquad(
  payload: import('../types/squad').CreateSquadRequest,
): Promise<import('../types/squad').Squad> {
  const response = await api.post('/squads', payload)
  return response.data
}

export async function joinSquad(
  inviteCode: string,
): Promise<import('../types/squad').Squad> {
  const response = await api.post('/squads/join', {
    invite_code: inviteCode.trim().toUpperCase(),
  })

  return response.data
}

export async function getMySquads(): Promise<
  import('../types/squad').Squad[]
> {
  const response = await api.get('/squads/me')
  return response.data.squads
}

export async function getSquadDetails(
  squadId: string,
): Promise<import('../types/squad').SquadDetails> {
  const response = await api.get(`/squads/${squadId}`)
  return response.data
}

export async function leaveSquad(squadId: string) {
  const response = await api.delete(
    `/squads/${squadId}/leave`,
  )

  return response.data
}
