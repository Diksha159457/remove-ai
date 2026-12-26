import Placard from './Placard'
import { useEffect, useState, useRef } from 'react'
import { Play, Pause, X, Check, LoaderCircle, ArrowRight } from 'lucide-react'
import type { Mission } from '../types/api'
import { getErrorMessage } from '../lib/api'

interface Props {
  plan: Mission
  onClose: () => void
  onComplete: () => Promise<void>
}

export default function WorkoutPlayer({
  plan,
  onClose,
  onComplete,
}: Props) {
  const [index, setIndex] = useState(0)
  const [remaining, setRemaining] = useState(
    plan.exercises[0]?.duration_seconds ?? 0
  )
  const [running, setRunning] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const saveLock = useRef(false)

  const exercise = plan.exercises[index]
  const nextExercise = plan.exercises[index + 1]

  const finished =
    index === plan.exercises.length - 1 &&
    remaining === 0

  useEffect(() => {
    if (!running || remaining <= 0) return

    const timer = window.setTimeout(() => {
      setRemaining((value) => Math.max(0, value - 1))
    }, 1000)

    return () => window.clearTimeout(timer)
  }, [running, remaining])

  function advance() {
    if (remaining !== 0 || !nextExercise) return

    setRunning(false)
    setIndex(index + 1)
    setRemaining(nextExercise.duration_seconds)
  }

  async function finish() {
    if (!finished || saveLock.current) return

    saveLock.current = true
    setSaving(true)
    setError('')

    try {
      await onComplete()
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      saveLock.current = false
      setSaving(false)
    }
  }

  function close() {
    if (saving) return

    if (window.confirm(
      'Leave this session? Unfinished sessions will not be recorded.'
    )) {
      onClose()
    }
  }

  if (!exercise) {
    return (
      <main className="p-6 space-y-4">
        <p>No movement is scheduled for this mission.</p>
        <button className="secondary-button" onClick={onClose}>
          Back
        </button>
      </main>
    )
  }

  const minutes = Math.floor(remaining / 60)
  const seconds = remaining % 60

  const progress =
    1 - remaining / exercise.duration_seconds

  return (
    <main className="focus-page">
      <header className="focus-header"><span className="wordmark">RE<span>:</span>MOVE.</span><button className="secondary-button compact" aria-label="Exit workout" disabled={saving} onClick={close}><X size={18}/> Exit session</button></header>
      <div className="player-grid">
        <section className="surface player-card">
          <div className="player-title"><p className="eyebrow">Exercise {index + 1} of {plan.exercises.length}</p><span className="source-label">{exercise.intensity}</span></div>
          <div className="player-steps">{plan.exercises.map((_, i) => <span key={i} className={i <= index ? 'active' : ''}/>)}</div>
          <h1>{exercise.name}</h1><p className="muted player-instructions">{exercise.instructions}</p>
          <div className="timer-ring" style={{ background: `conic-gradient(var(--accent) ${progress * 360}deg, var(--line) 0deg)` }}><div className="timer-inner"><strong>{String(minutes).padStart(2, '0')}:{String(seconds).padStart(2, '0')}</strong><span>{remaining === 0 ? 'Exercise complete' : 'Time remaining'}</span></div></div>
          {error && <p role="alert" className="error-text">{error} Your session has not been confirmed as saved.</p>}
          {remaining > 0 ? <button className="primary-button" onClick={() => setRunning(value => !value)}>{running ? <Pause size={20}/> : <Play size={20}/>} {running ? 'Pause' : 'Start moving'}</button> : finished ? <button className="primary-button" disabled={saving} onClick={finish}>{saving ? <LoaderCircle className="animate-spin"/> : <Check size={20}/>} {saving ? 'Saving progress…' : error ? 'Retry saving' : 'Finish session'}</button> : <button className="primary-button" onClick={advance}>Next exercise <ArrowRight size={19}/></button>}
          <p className="safety-note">{plan.safety_note}</p>
        </section>
        <aside className="dashboard-stack">
          <Placard title="YOUR PACE." accent="YOUR RULES." tone="lime" className="player-placard"/>
          <section className="surface player-queue"><div className="panel-heading"><div><h2>{plan.title}</h2><p>{plan.duration_seconds / 60} min session</p></div></div>
            {plan.exercises.map((item,i) => <div key={`${item.exercise_id}-${i}`} className={`queue-row ${i === index ? 'current' : ''}`}><span>{i < index ? <Check size={16}/> : String(i + 1).padStart(2, '0')}</span><strong>{item.name}</strong><small>{item.duration_seconds}s</small></div>)}
            {nextExercise && <p className="muted small">Up next: {nextExercise.name}</p>}
          </section>
        </aside>
      </div>
    </main>
  )
}
