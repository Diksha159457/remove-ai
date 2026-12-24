export type Goal = 'habit' | 'strength' | 'energy'
export type Location = 'home' | 'gym' | 'outdoors'
export type Energy = 'low' | 'medium' | 'high'

export interface UserProfile {
  goal: Goal
  duration: number
  location: Location
}
