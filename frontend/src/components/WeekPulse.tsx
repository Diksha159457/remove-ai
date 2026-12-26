import { Check, Circle, ArrowRight, CalendarDays } from 'lucide-react'
import type { WorkoutSession } from '../types/api'

function dayKey(date: Date) {
  return [date.getFullYear(), date.getMonth(), date.getDate()].join('-')
}

function movementDays(history: WorkoutSession[], now: number) {
  return Array.from({ length: 7 }, (_, i) => {
    const date = new Date(now)
    date.setDate(date.getDate() - (6 - i))
    const sessions = history.filter(w => dayKey(new Date(w.completed_at)) === dayKey(date))
    return { date, key: dayKey(date), sessions, minutes: Math.round(sessions.reduce((n, w) => n + w.duration_seconds, 0) / 60 * 10) / 10 }
  })
}

export default function WeekPulse({ now, history, onProgress, unavailable = false }: { now: number, history: WorkoutSession[], onProgress?: () => void, unavailable?: boolean }) {
  const days = movementDays(history, now)
  const active = days.filter(d => d.sessions.length).length
  return <section className="surface week-pulse">
    <div className="panel-heading"><div><h2>Your week in motion</h2><p>Last 7 days · recorded movement</p></div><CalendarDays size={21} className="text-accent"/></div>
    {unavailable ? <p className="muted small">Movement history is not available yet.</p> : <>
      <div className="week-summary"><strong>{active}</strong><span>{active === 1 ? 'day' : 'days'} with movement</span></div>
      <div className="day-grid" aria-label="Movement in the last seven days">{days.map((day, i) => <div key={day.key} className={`day-cell ${day.sessions.length ? 'moved' : ''} ${i === 6 ? 'is-today' : ''}`} aria-label={`${day.date.toLocaleDateString()}: ${day.sessions.length ? day.minutes + ' minutes moved' : 'no movement recorded'}`}><span>{day.date.toLocaleDateString(undefined,{weekday:'short'}).slice(0,2)}</span><span className="day-mark">{day.sessions.length ? <Check size={17}/> : <Circle size={12}/>}</span><small>{i === 6 ? 'Today' : day.date.getDate()}</small></div>)}</div>
      <p className="week-note">{active ? 'Every day you move is a win. No streak to lose.' : 'Your first little step starts your story.'}</p>
    </>}
    {onProgress && <button className="text-link" onClick={onProgress}>Your movement journey <ArrowRight size={16}/></button>}
  </section>
}
