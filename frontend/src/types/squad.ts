export interface Squad {
  id: string
  owner_id: string
  name: string
  invite_code: string
  target_minutes: number
  created_at: string
}

export interface SquadMember {
  label: string
  is_you: boolean
  is_owner: boolean
  seconds: number
  minutes: number
}

export interface SquadDetails {
  id: string
  name: string
  invite_code: string
  is_owner: boolean
  target_minutes: number
  member_count: number
  total_seconds: number
  total_minutes: number
  remaining_minutes: number
  progress_percent: number
  week_start: string
  week_end: string
  members: SquadMember[]
}

export interface CreateSquadRequest {
  name: string
  target_minutes: number
}
