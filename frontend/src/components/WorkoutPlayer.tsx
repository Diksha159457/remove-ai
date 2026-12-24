import { useEffect, useState } from 'react'
import { Play, Pause, X, Check } from 'lucide-react'
import type { WorkoutPlan } from '../lib/workout'

interface Props {
  plan: WorkoutPlan
  onClose: () => void
  onComplete: (minutes: number) => void
}

export default function WorkoutPlayer({
  plan,
  onClose,
  onComplete,
}: Props) {
  const total = plan.duration * 60
  const [remaining, setRemaining] = useState(total)
  const [running, setRunning] = useState(false)

  useEffect(() => {
    if (!running || remaining <= 0) return

    const timer = window.setTimeout(() => {
      setRemaining((value) => Math.max(0, value - 1))
    }, 1000)

    return () => window.clearTimeout(timer)
  }, [running, remaining])

  const minutes = Math.floor(remaining / 60)
  const seconds = remaining % 60
  const progress = (total - remaining) / total

  return (
    <main className="min-h-dvh px-6 py-8 flex flex-col">
      <header className="flex justify-between items-center">
        <span className="font-extrabold text-accent">
          MOVEMENT SESSION
        </span>
        <button aria-label="Exit workout" onClick={onClose}>
          <X />
        </button>
      </header>

      <section className="flex-1 flex flex-col justify-center items-center">
        <h1 className="text-3xl font-extrabold text-center">
          {plan.title}
        </h1>

        <p className="text-muted text-center mt-3">
          Walk or march gently at your own pace.
          Stop if you feel pain or dizziness.
        </p>

        <div
          className="w-64 h-64 rounded-full flex items-center justify-center mt-10"
          style={{
            background: `conic-gradient(
              #B7FF00 ${progress * 360}deg,
              #263629 0deg
            )`,
          }}
        >
          <div className="w-60 h-60 rounded-full bg-background flex flex-col items-center justify-center">
            <span className="text-6xl font-extrabold tabular-nums">
              {String(minutes).padStart(2, '0')}:
              {String(seconds).padStart(2, '0')}
            </span>
            <span className="text-muted mt-2">
              {remaining === 0
                ? 'Session complete'
                : 'Time remaining'}
            </span>
          </div>
        </div>

        <p className="text-accent mt-8 font-bold">
          Every minute counts.
        </p>
      </section>

      <footer className="space-y-3">
        {remaining > 0 && (
          <button
            className="primary-button flex items-center justify-center gap-2"
            onClick={() => setRunning(!running)}
          >
            {running ? <Pause size={20} /> : <Play size={20} />}
            {running ? 'Pause' : 'Start moving'}
          </button>
        )}

        <button
          disabled={total - remaining < 60}
          className="secondary-button flex items-center justify-center gap-2"
          onClick={() =>
            onComplete(Math.floor((total - remaining) / 60))
          }
        >
          <Check size={20} />
          Finish session
        </button>

        <p className="text-center text-xs text-muted">
          You can stop whenever you need to.
        </p>
      </footer>
    </main>
  )
}
