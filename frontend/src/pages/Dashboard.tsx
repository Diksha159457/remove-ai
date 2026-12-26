import ActivityChart from '../components/ActivityChart'
import SquadDashboard from '../components/SquadDashboard'
import { useState, useRef } from 'react'
import {
  Activity, Sparkles, Users, Clock,
  RefreshCw, House, User, ChartNoAxesColumn,
  BatteryLow, Zap, Flame, CheckCircle,
  LoaderCircle, Heart,
} from 'lucide-react'

import { useAppStore } from '../store/useAppStore'
import type { ComebackReason } from '../lib/workout'
import type { Energy } from '../types'
import type {
  Mission,
  WorkoutStats,
  WorkoutSession,
} from '../types/api'

import {
  saveProfile,
  getProfile,
  generateMission,
  completeMission,
  getWorkoutStats,
  getWorkoutHistory,
  getErrorMessage,
} from '../lib/api'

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
  const profile = useAppStore((state) => state.profile)

  const [tab, setTab] = useState<Tab>('today')
  const [energy, setEnergy] = useState<Energy>('medium')
  const [reason, setReason] = useState<ComebackReason>()

  const [screen, setScreen] = useState<
    'dashboard' | 'workout' | 'comeback'
  >('dashboard')

  const [mission, setMission] = useState<Mission | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [celebration, setCelebration] = useState(false)

  const [stats, setStats] = useState<WorkoutStats | null>(null)
  const [history, setHistory] = useState<WorkoutSession[]>([])
  const [progressLoading, setProgressLoading] = useState(false)
  const [progressError, setProgressError] = useState('')

  const requestLock = useRef(false)
  const activeSquad = useRef<string | undefined>(undefined)
  const profileReady = useRef(false)

  async function ensureProfile() {
    if (profileReady.current) return

    const existing = await getProfile()

    if (!existing) {
      await saveProfile({
        goal: profile.goal,
        duration: profile.duration,
        location: profile.location,
      })
    } else {
      useAppStore.getState().completeOnboarding({
        goal: existing.goal,
        duration: existing.duration,
        location: existing.location,
      })
    }

    profileReady.current = true
  }

  async function requestMission(
    comebackReason?: ComebackReason,
    rest = false,
    squadId: string | undefined = activeSquad.current,
  ) {
    if (requestLock.current) return

    requestLock.current = true
    activeSquad.current = squadId
    setLoading(true)
    setError('')
    setMission(null)
    setCelebration(false)

    try {
      await ensureProfile()

      const result = await generateMission({
        energy,
        comeback_reason: comebackReason,
        needs_rest: rest,
        squad_id: squadId,
      })

      setMission(result)
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      requestLock.current = false
      setLoading(false)
    }
  }

  async function refreshProgress() {
    setProgressLoading(true)
    setProgressError('')

    try {
      await ensureProfile()

      const [newStats, newHistory] = await Promise.all([
        getWorkoutStats(),
        getWorkoutHistory(),
      ])

      setStats(newStats)
      setHistory(newHistory)
    } catch (err) {
      setProgressError(getErrorMessage(err))
    } finally {
      setProgressLoading(false)
    }
  }

  async function finishWorkout() {
    if (!mission) return

    await completeMission(mission.mission_id)
    activeSquad.current = undefined

    setScreen('dashboard')
    setMission(null)
    setCelebration(true)
    setReason(undefined)

    void refreshProgress()
  }

  function navigate(value: Tab) {
    setTab(value)

    if (value === 'progress') {
      void refreshProgress()
    }
  }

  if (screen === 'workout' && mission) {
    return (
      <WorkoutPlayer
        key={mission.mission_id}
        plan={mission}
        onClose={() => setScreen('dashboard')}
        onComplete={finishWorkout}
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
          void requestMission(value)
        }}
      />
    )
  }

  return (
    <div className="dashboard-layout">
      <main className="dashboard-content px-6 pt-8 pb-32 space-y-6">

      <header className="dashboard-header flex items-center justify-between">
        <span className="text-2xl font-extrabold tracking-tighter">
          RE<span className="text-accent">:</span>MOVE.
        </span>
        <div className="w-10 h-10 rounded-full bg-accent/10 flex items-center justify-center">
          <Activity className="text-accent" size={20} />
        </div>
      </header>

      {tab === 'today' && (
        <div className="today-grid">
          <section className="today-hero">
            <p className="text-xs tracking-widest text-muted mb-3">
              YOUR JOURNEY
            </p>
            <h1 className="text-5xl font-extrabold tracking-tight">
              Show up.<br />
              <span className="text-accent">Your way.</span>
            </h1>
            <p className="text-muted mt-3 text-sm">
              Progress looks different every day.
            </p>
          </section>

          {celebration && (
            <section className="today-celebration glass-card p-4 flex gap-3">
              <CheckCircle className="text-accent shrink-0" />
              <div>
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

          <div className="today-columns">
            <div className="today-main-column">
          <section className="energy-section">
            <h2 className="font-bold mb-3">
              How's your energy today?
            </h2>

            <div className="grid grid-cols-3 gap-2">
              {energyOptions.map((option) => (
                <button
                  key={option.id}
                  disabled={loading}
                  aria-pressed={energy === option.id}
                  onClick={() => {
                    activeSquad.current = undefined
                    setEnergy(option.id)
                    setReason(undefined)
                    setMission(null)
                    setError('')
                  }}
                  className={`glass-card p-4 flex flex-col items-center gap-2 ${
                    energy === option.id ? '!border-accent' : ''
                  }`}
                >
                  <option.icon size={25} className="text-accent" />
                  <span className="text-xs font-bold">
                    {option.label}
                  </span>
                </button>
              ))}
            </div>
          </section>

          <section className="mission-section glass-card p-5 space-y-4">

            <div className="flex items-center justify-between">
              <p className="text-xs text-muted tracking-widest">
                ADAPTIVE DAILY MISSION
              </p>
              <Sparkles className="text-accent" size={20} />
            </div>

            {loading ? (
              <div role="status" className="py-10 text-center">
                <LoaderCircle
                  size={36}
                  className="animate-spin text-accent mx-auto mb-4"
                />
                <p className="font-bold">
                  Building your mission...
                </p>
                <p className="text-muted text-sm mt-2">
                  Adapting to your energy and journey.
                </p>
              </div>
            ) : mission ? (
              <>
                <p className="text-accent text-xs font-bold">
                  {mission.source === 'ai'
                    ? 'AI PERSONALIZED'
                    : mission.source === 'rest'
                      ? 'RECOVERY DAY'
                      : 'SAFE FALLBACK'}
                </p>

                <h2 className="text-5xl font-extrabold">
                  {mission.duration_seconds / 60}
                  <span className="text-xl text-muted ml-2">min</span>
                </h2>

                <h3 className="text-xl font-bold">
                  {mission.title}
                </h3>

                <p className="text-muted text-sm">
                  {mission.description}
                </p>

                <p className="text-accent text-xs">
                  {mission.adaptation_reason}
                </p>

                {mission.squad_context && (
                  <div className="rounded-xl border border-accent/20 bg-accent/5 p-4 space-y-2">
                    <p className="text-xs font-bold text-accent tracking-widest">
                      ADAPTIVE SQUAD MISSION
                    </p>
                    <h4 className="font-bold">
                      {mission.squad_context.squad_name}
                    </h4>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <p className="text-xs text-muted">
                          Squad goal remaining
                        </p>
                        <p className="text-xl font-extrabold">
                          {mission.squad_context.remaining_minutes} min
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-muted">
                          Days remaining
                        </p>
                        <p className="text-xl font-extrabold">
                          {mission.squad_context.days_remaining}
                        </p>
                      </div>
                    </div>
                    <p className="text-xs text-muted">
                      Your pace. Our progress.
                    </p>
                  </div>
                )}

                {mission.exercises.map((exercise, i) => (
                  <div
                    key={`${exercise.exercise_id}-${i}`}
                    className="mission-exercise flex items-center justify-between gap-3"
                  >
                    <span className="text-sm font-medium">
                      {i + 1}. {exercise.name}
                    </span>
                    <span className="text-muted text-xs shrink-0">
                      {exercise.duration_seconds}s
                    </span>
                  </div>
                ))}

                {mission.source !== 'rest' && (
                  <button
                    className="primary-button"
                    onClick={() => setScreen('workout')}
                  >
                    Start mission
                  </button>
                )}

                {mission.source === 'rest' && (
                  <div className="flex items-center gap-2 text-accent">
                    <Heart size={20} />
                    <p className="text-sm font-bold">
                      Rest is part of progress.
                    </p>
                  </div>
                )}

                <button
                  className="secondary-button"
                  onClick={() => void requestMission(reason)}
                >
                  Generate another mission
                </button>

                <p className="text-xs text-muted">
                  {mission.safety_note}
                </p>
              </>
            ) : (
              <>
                <h2 className="text-2xl font-extrabold">
                  Your next move starts here.
                </h2>

                <p className="text-muted text-sm">
                  Get a personalized routine based on your energy,
                  preferences and workout history.
                </p>

                {error && (
                  <p role="alert" className="text-red-400 text-sm">
                    {error}
                  </p>
                )}

                <button
                  className="primary-button"
                  onClick={() => void requestMission(reason)}
                >
                  {error ? 'Try again' : 'Generate my mission'}
                </button>
              </>
            )}
          </section>

          </div>
          <div className="today-side-column">
          <section className="comeback-section glass-card p-5 space-y-3">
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
              disabled={loading}
              className="secondary-button"
              onClick={() => setScreen('comeback')}
            >
              Adapt my mission
            </button>

            <button
              disabled={loading}
              className="secondary-button"
              onClick={() => void requestMission(
                    undefined,
                    true,
                    activeSquad.current,
                  )}
            >
              I need a rest day
            </button>
          </section>
          <aside className="desktop-widgets">
            <section className="glass-card p-6 space-y-4">
              <p className="text-xs tracking-widest text-muted">
                YOUR MOMENTUM
              </p>
              <h3 className="text-xl font-extrabold">
                Every minute counts.
              </h3>
              <p className="text-sm text-muted">
                Small steps build lasting habits.
              </p>
              <button
                className="secondary-button"
                onClick={() => navigate('progress')}
              >
                View your progress
              </button>
            </section>

            <section className="glass-card p-6 space-y-4">
              <p className="text-xs tracking-widest text-muted">
                YOUR PREFERENCES
              </p>
              <div className="flex justify-between">
                <span className="text-muted text-sm">Daily goal</span>
                <span className="font-bold text-accent">
                  {profile.duration} min
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted text-sm">Location</span>
                <span className="font-bold capitalize">
                  {profile.location}
                </span>
              </div>
            </section>
          </aside>
          </div>
          </div>
        </div>
      )}

      {tab === 'progress' && (
        <>
          <h1 className="text-4xl font-extrabold">
            Your <span className="text-accent">momentum.</span>
          </h1>

          <p className="rm-page-intro">
            Every small step adds up.
          </p>

          {progressLoading && (
            <p role="status" className="text-muted text-sm">
              Loading your saved progress...
            </p>
          )}

          {progressError && (
            <p role="alert" className="text-red-400 text-sm">
              {progressError}
            </p>
          )}

          <div className="rm-stat-grid">
            <section className="glass-card p-5">
              <Flame className="text-accent mb-4" />
              <p className="text-4xl font-extrabold">
                {stats?.completed_sessions ?? '—'}
              </p>
              <p className="text-muted text-sm mt-2">Sessions</p>
            </section>

            <section className="glass-card p-5">
              <Clock className="text-accent mb-4" />
              <p className="text-4xl font-extrabold">
                {stats?.total_minutes ?? '—'}
              </p>
              <p className="text-muted text-sm mt-2">Minutes moved</p>
            </section>
          </div>

          {!progressLoading && !progressError && (
            <ActivityChart history={history} />
          )}

          <section className="glass-card rm-history">
            <h3 className="font-bold mb-4">Recent movement</h3>

            {!progressLoading && !progressError && stats &&
              history.length === 0 && (
                <p className="text-muted text-sm">
                  Your first small step will appear here.
                </p>
              )}

            {history.map((workout) => (
              <div
                key={workout.id}
                className="rm-history-row"
              >
                <div>
                  <p className="font-bold text-sm">
                    {workout.title}
                  </p>
                  <p className="text-muted text-xs mt-1">
                    {new Date(workout.completed_at).toLocaleDateString()}
                  </p>
                </div>
                <span className="text-accent text-sm">
                  {workout.duration_seconds / 60} min
                </span>
              </div>
            ))}
          </section>

          <button
            disabled={progressLoading}
            className="secondary-button"
            onClick={() => void refreshProgress()}
          >
            Refresh progress
          </button>
        </>
      )}

      {tab === 'squad' && (
          <SquadDashboard
            onStartMission={(squadId) => {
              setTab('today')
              setReason(undefined)
              void requestMission(undefined, false, squadId)
            }}
          />
        )}

        {tab === 'profile' && (
        <>
          <h1 className="text-4xl font-extrabold">
            Your <span className="text-accent">space.</span>
          </h1>

          <p className="rm-page-intro">
            Your fitness. Your preferences. Your pace.
          </p>

          <div className="rm-profile-grid">

          <section className="glass-card rm-profile-card">
            <div className="rm-profile-avatar">
              <span className="text-2xl font-extrabold">R.</span>
            </div>

            <h2>Movement preferences</h2>

            <div className="rm-profile-item">
              <p className="text-muted text-xs">YOUR GOAL</p>
              <p className="font-bold capitalize">{profile.goal === 'habit' ? 'Build a habit' : profile.goal === 'strength' ? 'Get stronger' : 'Feel better'}</p>
            </div>
            <div className="rm-profile-item">
              <p className="text-muted text-xs">DAILY TIME</p>
              <p className="font-bold">{profile.duration} minutes</p>
            </div>
            <div className="rm-profile-item">
              <p className="text-muted text-xs">ENVIRONMENT</p>
              <p className="font-bold capitalize">{profile.location}</p>
            </div>
          </section>

          <section className="glass-card rm-profile-card">
            <div className="rm-profile-avatar">
              <span className="text-2xl font-extrabold">G</span>
            </div>
            <h2>Guest account</h2>
            <p className="text-accent text-sm mt-3">Guest session</p>
            <p className="text-muted text-sm mt-2">
              Your progress is saved to your guest account.
              Clearing browser storage may remove access to it.
            </p>
          </section>
          </div>
        </>
      )}

      </main>

      <nav className="bottom-nav dashboard-navigation">
        <div className="sidebar-brand">
          RE<span className="text-accent">:</span>MOVE.
        </div>

        <p className="sidebar-label">WORKSPACE</p>
        {navigation.map((item) => (
          <button
            key={item.id}
            aria-current={tab === item.id ? 'page' : undefined}
            onClick={() => navigate(item.id)}
            className={`nav-item flex flex-col items-center gap-1 flex-1 ${
              tab === item.id ? 'text-accent' : 'text-muted'
            }`}
          >
            <item.icon size={22} />
            <span className="nav-label text-[10px] font-bold">
              {item.label}
            </span>
          </button>
        ))}
        <div className="sidebar-footer">
          <p>Never start over.</p>
          <strong>Just move forward.</strong>
        </div>
      </nav>
    </div>
  )
}
