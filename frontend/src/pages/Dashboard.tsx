import { useState } from 'react'
import {
  Activity, Sparkles, Users, Clock,
  RefreshCw, House, User, ChartNoAxesColumn,
  BatteryLow, Zap, Flame, CheckCircle
} from 'lucide-react'
import { useAppStore } from '../store/useAppStore'
import { generatePlan } from '../lib/workout'
import type { ComebackReason } from '../lib/workout'
import type { Energy } from '../types'
import WorkoutPlayer from '../components/WorkoutPlayer'
import Comeback from '../components/Comeback'

type Tab = 'today' | 'squad' | 'progress' | 'profile'

const navigation = [
  { id: 'today', label: 'Today', icon: House },
  { id: 'squad', label: 'Squad', icon: Users },
  { id: 'progress', label: 'Progress', icon: ChartNoAxesColumn },
  { id: 'profile', label: 'You', icon: User },
] as const

const energyOptions = [
  { id: 'low', label: 'Low', icon: BatteryLow },
  { id: 'medium', label: 'Good', icon: Zap },
  { id: 'high', label: 'Ready', icon: Flame },
] as const

export default function Dashboard() {
  const {
    profile,
    completedSessions,
    totalMinutes,
    completeWorkout,
    reset,
  } = useAppStore()

  const [tab, setTab] = useState<Tab>('today')
  const [energy, setEnergy] = useState<Energy>('medium')
  const [reason, setReason] = useState<ComebackReason>()
  const [screen, setScreen] = useState<
    'dashboard' | 'workout' | 'comeback'
  >('dashboard')
  const [celebration, setCelebration] = useState(false)

  const plan = generatePlan(profile, energy, reason)

  if (screen === 'workout') {
    return (
      <WorkoutPlayer
        plan={plan}
        onClose={() => setScreen('dashboard')}
        onComplete={(minutes) => {
          completeWorkout(minutes)
          setScreen('dashboard')
          setCelebration(true)
          setReason(undefined)
        }}
      />
    )
  }

  if (screen === 'comeback') {
    return (
      <Comeback
        onClose={() => setScreen('dashboard')}
        onAdapt={(value) => {
          setReason(value)
          setScreen('dashboard')
        }}
      />
    )
  }

  return (
    <main className="px-6 pt-8 pb-32 space-y-6">

      <header className="flex items-center justify-between">
        <span className="text-2xl font-extrabold tracking-tighter">
          RE<span className="text-accent">:</span>MOVE.
        </span>

        <div className="w-10 h-10 rounded-full bg-accent/10 flex items-center justify-center">
          <Activity className="text-accent" size={20} />
        </div>
      </header>

      {tab === 'today' && (
        <>
          <section>
            <p className="text-xs tracking-widest text-muted mb-3">
              YOUR JOURNEY
            </p>
            <h1 className="text-5xl font-extrabold tracking-tight">
              Show up.
              <br />
              <span className="text-accent">Your way.</span>
            </h1>
            <p className="text-muted mt-3 text-sm">
              Progress looks different every day.
            </p>
          </section>

          {celebration && (
            <section className="glass-card p-4 flex gap-3">
              <CheckCircle className="text-accent shrink-0" />
              <div className="flex-1">
                <p className="font-bold">You moved forward!</p>
                <p className="text-muted text-sm">
                  Your progress has been saved.
                </p>
                <button
                  className="text-accent text-sm mt-2"
                  onClick={() => setCelebration(false)}
                >
                  Dismiss
                </button>
              </div>
            </section>
          )}

          <section>
            <h2 className="font-bold mb-3">
              How's your energy today?
            </h2>

            <div className="grid grid-cols-3 gap-2">
              {energyOptions.map((option) => (
                <button
                  key={option.id}
                  aria-pressed={energy === option.id}
                  onClick={() => {
                    setEnergy(option.id)
                    setReason(undefined)
                  }}
                  className={`glass-card p-4 flex flex-col items-center gap-2 ${
                    energy === option.id ? '!border-accent' : ''
                  }`}
                >
                  <option.icon
                    size={25}
                    className="text-accent"
                  />
                  <span className="text-xs font-bold">
                    {option.label}
                  </span>
                </button>
              ))}
            </div>
          </section>

          <section className="glass-card p-5 space-y-4">
            <div className="flex items-center justify-between">
              <p className="text-xs text-muted tracking-widest">
                ADAPTIVE DAILY MISSION
              </p>
              <Sparkles className="text-accent" size={20} />
            </div>

            <h2 className="text-5xl font-extrabold">
              {String(plan.duration).padStart(2, '0')}
              <span className="text-xl text-muted ml-2">min</span>
            </h2>

            <h3 className="text-xl font-bold">{plan.title}</h3>

            <p className="text-muted text-sm">
              {plan.description}
            </p>

            <button
              className="primary-button"
              onClick={() => setScreen('workout')}
            >
              Start mission
            </button>

            <p className="text-xs text-muted text-center">
              Adapted using your check-in
            </p>
          </section>

          <section className="glass-card p-5">
            <div className="flex items-center gap-3">
              <RefreshCw className="text-accent shrink-0" />
              <div>
                <h3 className="font-bold">Need a fresh start?</h3>
                <p className="text-muted text-sm mt-1">
                  Missing a day doesn't erase your progress.
                </p>
              </div>
            </div>

            <button
              className="secondary-button mt-4"
              onClick={() => setScreen('comeback')}
            >
              Adapt my mission
            </button>
          </section>
        </>
      )}

      {tab === 'progress' && (
        <>
          <h1 className="text-4xl font-extrabold">
            Your <span className="text-accent">momentum.</span>
          </h1>

          <p className="text-muted">
            Every small step adds up.
          </p>

          <div className="grid grid-cols-2 gap-3">
            <section className="glass-card p-5">
              <Flame className="text-accent mb-4" />
              <p className="text-4xl font-extrabold">
                {completedSessions}
              </p>
              <p className="text-muted text-sm mt-2">
                Sessions
              </p>
            </section>

            <section className="glass-card p-5">
              <Clock className="text-accent mb-4" />
              <p className="text-4xl font-extrabold">
                {totalMinutes}
              </p>
              <p className="text-muted text-sm mt-2">
                Minutes moved
              </p>
            </section>
          </div>

          <section className="glass-card p-5">
            <h3 className="font-bold">Progress never resets.</h3>
            <p className="text-muted text-sm mt-2">
              Your completed sessions stay with you,
              even when you take a break.
            </p>
          </section>
        </>
      )}

      {tab === 'squad' && (
        <>
          <h1 className="text-4xl font-extrabold">
            Better <span className="text-accent">together.</span>
          </h1>

          <section className="glass-card p-6 text-center">
            <Users size={48} className="text-accent mx-auto mb-4" />
            <h2 className="font-bold text-xl">
              Your future squad
            </h2>
            <p className="text-muted text-sm mt-3">
              Shared missions and friend invitations
              will be enabled when the database is connected.
            </p>
          </section>
        </>
      )}

      {tab === 'profile' && (
        <>
          <h1 className="text-4xl font-extrabold">
            Your <span className="text-accent">space.</span>
          </h1>

          <section className="glass-card p-5 space-y-4">
            <div>
              <p className="text-muted text-xs">YOUR GOAL</p>
              <p className="font-bold capitalize">{profile.goal}</p>
            </div>
            <div>
              <p className="text-muted text-xs">DAILY TIME</p>
              <p className="font-bold">{profile.duration} minutes</p>
            </div>
            <div>
              <p className="text-muted text-xs">ENVIRONMENT</p>
              <p className="font-bold capitalize">
                {profile.location}
              </p>
            </div>
          </section>

          <button
            className="secondary-button"
            onClick={() => {
              if (window.confirm(
                'Reset your preferences and all local progress?'
              )) reset()
            }}
          >
            Reset local data
          </button>
        </>
      )}

      <nav className="bottom-nav">
        {navigation.map((item) => (
          <button
            key={item.id}
            aria-current={tab === item.id ? 'page' : undefined}
            onClick={() => setTab(item.id)}
            className={`flex flex-col items-center gap-1 flex-1 ${
              tab === item.id ? 'text-accent' : 'text-muted'
            }`}
          >
            <item.icon size={22} />
            <span className="text-[10px] font-bold">
              {item.label}
            </span>
          </button>
        ))}
      </nav>
    </main>
  )
}
