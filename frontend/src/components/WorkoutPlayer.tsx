import { useEffect, useState, useRef } from 'react'
import { Play, Pause, X, Check, LoaderCircle } from 'lucide-react'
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
    <main className="rm-focus-screen rm-workout-screen flex flex-col">

      <header className="flex justify-between items-center">
        <span className="font-extrabold text-accent text-sm">
          MOVEMENT SESSION
        </span>
        <button
          aria-label="Exit workout"
          disabled={saving}
          onClick={close}
        >
          <X />
        </button>
      </header>

      <div className="mt-6">
        <div className="flex justify-between text-xs text-muted">
          <span>
            EXERCISE {index + 1} OF {plan.exercises.length}
          </span>
          <span className="capitalize">{exercise.intensity}</span>
        </div>

        <div className="flex gap-1 mt-3">
          {plan.exercises.map((_, i) => (
            <div
              key={i}
              className={`h-1 flex-1 rounded-full ${
                i <= index ? 'bg-accent' : 'bg-white/10'
              }`}
            />
          ))}
        </div>
      </div>

      <section className="flex-1 flex flex-col justify-center items-center py-8">

        <h1 className="text-3xl font-extrabold text-center">
          {exercise.name}
        </h1>

        <p className="text-muted text-center mt-3 text-sm">
          {exercise.instructions}
        </p>

        <div
          className="rm-timer-ring rounded-full flex items-center justify-center mt-8"
          style={{
            background: `conic-gradient(
              #B7FF00 ${progress * 360}deg,
              #263629 0deg
            )`,
          }}
        >
          <div className="rm-timer-inner rounded-full bg-background flex flex-col items-center justify-center">
            <span className="text-6xl font-extrabold tabular-nums">
              {String(minutes).padStart(2, '0')}:
              {String(seconds).padStart(2, '0')}
            </span>
            <span className="text-muted mt-2">
              {remaining === 0
                ? 'Exercise complete'
                : 'Time remaining'}
            </span>
          </div>
        </div>

        <p className="text-accent mt-6 font-bold">
          Every minute counts.
        </p>

      </section>

      {nextExercise && (
        <section className="glass-card p-4 mb-4">
          <p className="text-xs text-muted">UP NEXT</p>
          <p className="font-bold mt-1">
            {nextExercise.name} · {nextExercise.duration_seconds}s
          </p>
        </section>
      )}

      <footer className="space-y-3">

        {error && (
          <p role="alert" className="text-sm text-red-400">
            {error} Your session has not been confirmed as saved.
          </p>
        )}

        {remaining > 0 ? (
          <button
            className="primary-button flex items-center justify-center gap-2"
            onClick={() => setRunning((value) => !value)}
          >
            {running ? <Pause size={20} /> : <Play size={20} />}
            {running ? 'Pause' : 'Start moving'}
          </button>
        ) : finished ? (
          <button
            disabled={saving}
            className="primary-button flex items-center justify-center gap-2"
            onClick={finish}
          >
            {saving
              ? <LoaderCircle className="animate-spin" />
              : <Check size={20} />}
            {saving
              ? 'Saving progress...'
              : error
                ? 'Retry saving'
                : 'Finish session'}
          </button>
        ) : (
          <button className="primary-button" onClick={advance}>
            Next exercise
          </button>
        )}

        <p className="text-center text-xs text-muted">
          {plan.safety_note}
        </p>

      </footer>
    </main>
  )
}
