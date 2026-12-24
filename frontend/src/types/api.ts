export type MissionSource = 'ai' | 'fallback' | 'rest'

export type MissionIntensity = 'gentle' | 'moderate'

export interface MissionExercise {
  exercise_id: string
  name: string
  instructions: string
  duration_seconds: number
  intensity: MissionIntensity
}

export interface SquadMissionContext {
  squad_id: string
  squad_name: string
  suggested_minutes: number
  remaining_minutes: number
  days_remaining: number
  message: string
}

export interface Mission {
  squad_context?: SquadMissionContext | null
  mission_id: string
  title: string
  description: string
  duration_seconds: number
  intensity: MissionIntensity
  exercises: MissionExercise[]
  source: MissionSource
  model: string | null
  latency_ms: number
  input_tokens: number
  output_tokens: number
  adaptation_reason: string
  safety_note: string
}

export interface MissionCheckIn {
  squad_id?: string
  energy: 'low' | 'medium' | 'high'
  comeback_reason?: 'busy' | 'tired' | 'bored' | 'break'
  needs_rest?: boolean
}

export interface WorkoutSession {
  id: string
  mission_id: string | null
  title: string
  duration_seconds: number
  energy: 'low' | 'medium' | 'high'
  comeback_reason: string | null
  completed_at: string
}

export interface WorkoutStats {
  completed_sessions: number
  total_seconds: number
  total_minutes: number
}
