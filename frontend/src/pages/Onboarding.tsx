import { useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import {
  ArrowRight, ArrowLeft, Target, Dumbbell,
  Zap, House, Trees, Check, Clock,
  Sparkles, ShieldCheck
} from 'lucide-react'
import LandingPage from '../components/LandingPage'
import { useAppStore } from '../store/useAppStore'
import type { UserProfile } from '../types'

const goals = [
  {
    id: 'habit',
    title: 'Build a habit',
    description: 'Create a routine that lasts.',
    icon: Target,
  },
  {
    id: 'strength',
    title: 'Get stronger',
    description: 'Build strength at your own pace.',
    icon: Dumbbell,
  },
  {
    id: 'energy',
    title: 'Feel better',
    description: 'Move more and feel energized.',
    icon: Zap,
  },
] as const

const locations = [
  {
    id: 'home',
    title: 'At home',
    description: 'Move in your own comfortable space.',
    icon: House,
  },
  {
    id: 'gym',
    title: 'At the gym',
    description: 'Make movement part of your gym routine.',
    icon: Dumbbell,
  },
  {
    id: 'outdoors',
    title: 'Outdoors',
    description: 'Get moving in the fresh air.',
    icon: Trees,
  },
] as const

const steps = [
  {
    label: 'Your goal',
    title: 'What brings',
    accent: 'you here?',
    description: 'Choose what matters most to you.',
    headline: 'Your journey.',
    highlight: 'Your rules.',
    message: 'Build a fitness routine around your life, not the other way around.',
    icon: Target,
  },
  {
    label: 'Your time',
    title: 'A little time',
    accent: 'is enough.',
    description: 'How much time can you usually make for yourself?',
    headline: 'Small steps.',
    highlight: 'Real progress.',
    message: 'Even a few minutes of movement can be a meaningful part of your day.',
    icon: Clock,
  },
  {
    label: 'Your space',
    title: 'Your space.',
    accent: 'Your pace.',
    description: 'Where do you feel comfortable moving?',
    headline: 'Make any space',
    highlight: 'your space.',
    message: 'Your personalized missions adapt to the environment you choose.',
    icon: House,
  },
]

export default function Onboarding() {
  const [step, setStep] = useState(0)
  const reduceMotion = useReducedMotion()

  const [profile, setProfile] = useState<UserProfile>({
    goal: 'habit',
    duration: 10,
    location: 'home',
  })

  const completeOnboarding = useAppStore(
    state => state.completeOnboarding
  )

  if (step === 0) {
    return <LandingPage onStart={() => setStep(1)} />
  }

  const current = steps[step - 1]
  const VisualIcon = current.icon

  return (
    <main className="ob-page">

      <header className="ob-header">
        <button
          className="rm-brand"
          onClick={() => setStep(0)}
          aria-label="Return to home"
        >
          RE<span>:</span>MOVE.
        </button>

        <span className="ob-header-label">
          <Sparkles size={16} />
          PERSONALIZE YOUR EXPERIENCE
        </span>
      </header>

      <div className="ob-layout">

        <aside className="ob-visual">
          <div className="ob-visual-label">
            YOUR FITNESS. YOUR RULES.
          </div>

          <motion.div
            key={step}
            className="ob-visual-center"
            initial={reduceMotion ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <div className="ob-orbit">
              <div className="ob-orbit-inner">
                <VisualIcon size={58} strokeWidth={1.5} />
              </div>
            </div>

            <h2>
              {current.headline}
              <span>{current.highlight}</span>
            </h2>

            <p>{current.message}</p>
          </motion.div>

          <div className="ob-summary">
            <div className="ob-summary-title">
              <Sparkles size={16} />
              YOUR JOURNEY
            </div>

            <div>
              <span>Goal</span>
              <strong>
                {goals.find(g => g.id === profile.goal)?.title}
              </strong>
            </div>

            <div>
              <span>Daily time</span>
              <strong>
                {step >= 2 ? `${profile.duration} minutes` : 'Up next'}
              </strong>
            </div>

            <div>
              <span>Environment</span>
              <strong>
                {step === 3
                  ? locations.find(l => l.id === profile.location)?.title
                  : 'Up next'}
              </strong>
            </div>
          </div>
        </aside>

        <section className="ob-workspace">

          <div className="ob-step-header">
            <span>GETTING STARTED</span>
            <span>STEP {step} OF 3</span>
          </div>

          <div className="ob-progress">
            {steps.map((item, index) => (
              <div
                key={item.label}
                className={index + 1 <= step ? 'active' : ''}
                aria-current={index + 1 === step ? 'step' : undefined}
              >
                <div className="ob-progress-line" />
                <span>
                  {item.label}
                  {index + 1 < step && <Check size={12} />}
                </span>
              </div>
            ))}
          </div>

          <motion.div
            key={step}
            className="ob-form"
            initial={reduceMotion ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25 }}
          >
            <h1>
              {current.title}
              <span>{current.accent}</span>
            </h1>

            <p className="ob-description">
              {current.description}
            </p>

            {step === 1 && (
              <div className="ob-options">
                {goals.map(item => (
                  <button
                    key={item.id}
                    aria-pressed={profile.goal === item.id}
                    className={`ob-option ${
                      profile.goal === item.id ? 'selected' : ''
                    }`}
                    onClick={() => setProfile({
                      ...profile, goal: item.id
                    })}
                  >
                    <div className="ob-option-icon">
                      <item.icon size={24} />
                    </div>
                    <div className="ob-option-copy">
                      <strong>{item.title}</strong>
                      <small>{item.description}</small>
                    </div>
                    {profile.goal === item.id && <Check size={20} />}
                  </button>
                ))}
              </div>
            )}

            {step === 2 && (
              <div className="ob-time-grid">
                {[5, 10, 15, 20].map(minutes => (
                  <button
                    key={minutes}
                    aria-pressed={profile.duration === minutes}
                    className={`ob-time ${
                      profile.duration === minutes ? 'selected' : ''
                    }`}
                    onClick={() => setProfile({
                      ...profile, duration: minutes
                    })}
                  >
                    <div className="ob-time-top">
                      <Clock size={20} />
                      {profile.duration === minutes && <Check size={18} />}
                    </div>
                    <strong>{minutes}</strong>
                    <span>minutes</span>
                    <small>
                      {minutes === 5 ? 'Quick reset'
                        : minutes === 10 ? 'Daily rhythm'
                        : minutes === 15 ? 'Build momentum'
                        : 'Focused movement'}
                    </small>
                  </button>
                ))}
              </div>
            )}

            {step === 3 && (
              <div className="ob-options">
                {locations.map(item => (
                  <button
                    key={item.id}
                    aria-pressed={profile.location === item.id}
                    className={`ob-option ${
                      profile.location === item.id ? 'selected' : ''
                    }`}
                    onClick={() => setProfile({
                      ...profile, location: item.id
                    })}
                  >
                    <div className="ob-option-icon">
                      <item.icon size={24} />
                    </div>
                    <div className="ob-option-copy">
                      <strong>{item.title}</strong>
                      <small>{item.description}</small>
                    </div>
                    {profile.location === item.id && <Check size={20} />}
                  </button>
                ))}
              </div>
            )}
          </motion.div>

          <footer className="ob-footer">
            <button
              className="ob-back"
              onClick={() => setStep(step - 1)}
            >
              <ArrowLeft size={18} /> Back
            </button>

            <button
              className="ob-next"
              onClick={() => {
                if (step === 3) {
                  completeOnboarding(profile)
                } else {
                  setStep(step + 1)
                }
              }}
            >
              {step === 3 ? 'Start my journey' : 'Continue'}
              <ArrowRight size={19} />
            </button>
          </footer>

          <div className="ob-privacy">
            <ShieldCheck size={15} />
            No sign-up form. Move at your own pace.
          </div>
        </section>
      </div>
    </main>
  )
}
