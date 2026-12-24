import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  ArrowRight, ArrowLeft, Zap, Target,
  Dumbbell, House, Trees, Check,
  Activity, Clock
} from 'lucide-react'
import { useAppStore } from '../store/useAppStore'
import type { UserProfile, Goal, Location } from '../types'

export default function Onboarding() {
  const [step, setStep] = useState(0)
  const [profile, setProfile] = useState<UserProfile>({
    goal: 'habit',
    duration: 10,
    location: 'home',
  })

  const completeOnboarding = useAppStore(
    (state) => state.completeOnboarding
  )

  const goals = [
    {
      id: 'habit',
      title: 'Build a habit',
      description: 'Show up consistently.',
      icon: Target,
    },
    {
      id: 'strength',
      title: 'Get stronger',
      description: 'Improve at my own pace.',
      icon: Dumbbell,
    },
    {
      id: 'energy',
      title: 'Feel better',
      description: 'Move more, feel energized.',
      icon: Zap,
    },
  ] as const

  const locations = [
    { id: 'home', title: 'At home', icon: House },
    { id: 'gym', title: 'At the gym', icon: Dumbbell },
    { id: 'outdoors', title: 'Outdoors', icon: Trees },
  ] as const

  return (
    <main className="min-h-dvh flex flex-col px-6 py-8">

      <header className="flex items-center justify-between">
        <span className="text-2xl font-extrabold tracking-tighter">
          RE<span className="text-accent">:</span>MOVE.
        </span>

        {step > 0 && (
          <span className="text-xs text-muted">
            STEP {step} OF 3
          </span>
        )}
      </header>

      {step > 0 && (
        <div className="flex gap-2 mt-7">
          {[1, 2, 3].map((item) => (
            <div
              key={item}
              className={`h-1 flex-1 rounded-full ${
                item <= step
                  ? 'bg-accent'
                  : 'bg-white/10'
              }`}
            />
          ))}
        </div>
      )}

      <AnimatePresence mode="wait">
        <motion.section
          key={step}
          initial={{ opacity: 0, x: 18 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -18 }}
          transition={{ duration: 0.22 }}
          className="flex-1 flex flex-col justify-center py-8"
        >

          {step === 0 && (
            <>
              <div className="relative h-64 flex items-center justify-center">
                <div className="absolute w-48 h-48 rounded-full bg-accent/10 blur-3xl" />

                <motion.div
                  animate={{ scale: [1, 1.04, 1] }}
                  transition={{
                    duration: 4,
                    repeat: Infinity,
                  }}
                  className="relative w-44 h-44 rounded-full border border-accent/30 flex items-center justify-center"
                >
                  <div className="w-36 h-36 rounded-full border border-accent/20 flex items-center justify-center">
                    <Activity
                      size={76}
                      strokeWidth={1.5}
                      className="text-accent"
                    />
                  </div>
                </motion.div>
              </div>

              <p className="text-accent text-xs font-bold tracking-widest mb-4">
                EVERY REP MOVES YOU FORWARD
              </p>

              <h1 className="text-5xl font-extrabold leading-[1.08] tracking-tight">
                Never start
                <br />
                over.
                <br />
                <span className="text-accent">
                  Move forward.
                </span>
              </h1>

              <p className="text-muted leading-relaxed mt-5">
                Your fitness journey, your pace.
                Small steps, real progress and friends
                who move with you.
              </p>
            </>
          )}

          {step === 1 && (
            <>
              <h1 className="text-4xl font-extrabold mb-3">
                What brings
                <br />
                <span className="text-accent">you here?</span>
              </h1>

              <p className="text-muted mb-8">
                No wrong answers. Just your journey.
              </p>

              <div className="space-y-3">
                {goals.map((goal) => (
                  <button
                    key={goal.id}
                    onClick={() =>
                      setProfile({
                        ...profile,
                        goal: goal.id as Goal,
                      })
                    }
                    className={`glass-card w-full p-5 flex items-center gap-4 text-left ${
                      profile.goal === goal.id
                        ? '!border-accent'
                        : ''
                    }`}
                  >
                    <goal.icon className="text-accent" size={26} />

                    <div className="flex-1">
                      <p className="font-bold">{goal.title}</p>
                      <p className="text-sm text-muted mt-1">
                        {goal.description}
                      </p>
                    </div>

                    {profile.goal === goal.id && (
                      <Check className="text-accent" size={20} />
                    )}
                  </button>
                ))}
              </div>
            </>
          )}

          {step === 2 && (
            <>
              <Clock className="text-accent mb-6" size={38} />

              <h1 className="text-4xl font-extrabold">
                A little time
                <br />
                <span className="text-accent">is enough.</span>
              </h1>

              <p className="text-muted mt-4 mb-8">
                How much time can you usually make for yourself?
              </p>

              <div className="grid grid-cols-2 gap-3">
                {[5, 10, 15, 20].map((minutes) => (
                  <button
                    key={minutes}
                    onClick={() =>
                      setProfile({ ...profile, duration: minutes })
                    }
                    className={`glass-card p-6 text-left ${
                      profile.duration === minutes
                        ? '!border-accent'
                        : ''
                    }`}
                  >
                    <span className="text-4xl font-extrabold">
                      {minutes}
                    </span>
                    <p className="text-muted text-sm mt-1">
                      minutes
                    </p>
                  </button>
                ))}
              </div>
            </>
          )}

          {step === 3 && (
            <>
              <h1 className="text-4xl font-extrabold">
                Your space.
                <br />
                <span className="text-accent">Your pace.</span>
              </h1>

              <p className="text-muted mt-4 mb-8">
                Where do you feel comfortable moving?
              </p>

              <div className="space-y-3">
                {locations.map((location) => (
                  <button
                    key={location.id}
                    onClick={() =>
                      setProfile({
                        ...profile,
                        location: location.id as Location,
                      })
                    }
                    className={`glass-card w-full p-5 flex items-center gap-4 ${
                      profile.location === location.id
                        ? '!border-accent'
                        : ''
                    }`}
                  >
                    <location.icon className="text-accent" size={26} />
                    <span className="flex-1 text-left font-bold">
                      {location.title}
                    </span>

                    {profile.location === location.id && (
                      <Check className="text-accent" size={20} />
                    )}
                  </button>
                ))}
              </div>
            </>
          )}
        </motion.section>
      </AnimatePresence>

      <footer className="space-y-3 pb-3">
        <button
          className="primary-button flex items-center justify-center gap-2"
          onClick={() =>
            step === 3
              ? completeOnboarding(profile)
              : setStep(step + 1)
          }
        >
          {step === 0
            ? "Let's move"
            : step === 3
              ? 'Start my journey'
              : 'Continue'}

          <ArrowRight size={19} />
        </button>

        {step > 0 ? (
          <button
            className="secondary-button flex items-center justify-center gap-2"
            onClick={() => setStep(step - 1)}
          >
            <ArrowLeft size={17} />
            Back
          </button>
        ) : (
          <p className="text-center text-xs text-muted py-2">
            No account needed. No pressure.
          </p>
        )}
      </footer>
    </main>
  )
}
