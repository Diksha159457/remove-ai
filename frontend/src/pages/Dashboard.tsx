import Placard from '../components/Placard'
import ActivityChart from '../components/ActivityChart'
import WeekPulse from '../components/WeekPulse'
import SquadDashboard from '../components/SquadDashboard'
import { useState, useRef, useEffect, useCallback } from 'react'
import {
  Sparkles, Users, Clock, ArrowRight, CalendarDays,
  RefreshCw, House, User, ChartNoAxesColumn,
  BatteryLow, Zap, Flame, CheckCircle,
  LoaderCircle, Heart, Target, MapPin, RotateCcw, ChevronRight,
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
  { id: 'profile', label: 'Profile', icon: User },
] as const

const energyOptions = [
  { id: 'low', label: 'Low', icon: BatteryLow },
  { id: 'medium', label: 'Good', icon: Zap },
  { id: 'high', label: 'Ready', icon: Flame },
] as const

export default function Dashboard() {
  const profile = useAppStore((state) => state.profile)

  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState(profile)
  const [profileMessage, setProfileMessage] = useState('')
  const [savingProfile, setSavingProfile] = useState(false)
  async function updatePreferences() {
    setSavingProfile(true); setProfileMessage('')
    try {
      await saveProfile(draft)
      useAppStore.getState().completeOnboarding(draft)
      profileReady.current = true
      setMission(null); setEditing(false); setProfileMessage('Preferences saved.')
    } catch (err) { setProfileMessage(getErrorMessage(err)) }
    finally { setSavingProfile(false) }
  }
  const [tab, setTab] = useState<Tab>('today')
  const [energy, setEnergy] = useState<Energy>('medium')
  const [reason, setReason] = useState<ComebackReason>()

  const [screen, setScreen] = useState<
    'dashboard' | 'workout' | 'comeback'
  >('dashboard')

  const [mission, setMission] = useState<Mission | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [celebration, setCelebration] = useState<{ title: string; seconds: number } | null>(null)

  const [stats, setStats] = useState<WorkoutStats | null>(null)
  const [history, setHistory] = useState<WorkoutSession[]>([])
  const [progressLoading, setProgressLoading] = useState(true)
  const [now, setNow] = useState(() => Date.now())

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 60_000)
    return () => window.clearInterval(timer)
  }, [])
  const [progressError, setProgressError] = useState('')

  const requestLock = useRef(false)
  const activeSquad = useRef<string | undefined>(undefined)
  const profileReady = useRef(false)

  const ensureProfile = useCallback(async () => {
    if (profileReady.current) return

    const existing = await getProfile()

    if (!existing) {
      const profile = useAppStore.getState().profile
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
  }, [])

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
    setCelebration(null)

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

  const progressRequest = useRef(0)

  const loadProgress = useCallback(async () => {
    const requestId = ++progressRequest.current

    try {
      await ensureProfile()

      const [newStats, newHistory] = await Promise.all([
        getWorkoutStats(),
        getWorkoutHistory(),
      ])

      if (requestId === progressRequest.current) {
        setStats(newStats)
        setHistory(newHistory)
        setProgressError('')
      }
    } catch (err) {
      if (requestId === progressRequest.current) setProgressError(getErrorMessage(err))
    } finally {
      if (requestId === progressRequest.current) setProgressLoading(false)
    }
  }, [ensureProfile])

  function refreshProgress() {
    setProgressLoading(true)
    setProgressError('')
    return loadProgress()
  }

  async function finishWorkout() {
    if (!mission) return

    await completeMission(mission.mission_id)
    activeSquad.current = undefined

    setScreen('dashboard')
    setMission(null)
    setCelebration({ title: mission.title, seconds: mission.duration_seconds })
    setReason(undefined)

    void refreshProgress()
  }

  useEffect(() => {
    const timer = window.setTimeout(() => { void loadProgress() }, 0)
    return () => {
      window.clearTimeout(timer)
      progressRequest.current += 1
    }
  }, [loadProgress])

  function navigate(value: Tab) {
    setTab(value)
    window.scrollTo(0, 0)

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

  const goalText = profile.goal === 'habit' ? 'Build a habit' : profile.goal === 'strength' ? 'Get stronger' : 'Feel better'
  const dateText = new Date(now).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })
  const energyText = energy === 'low' ? 'A gentle start is enough.' : energy === 'high' ? 'Let’s put that energy to work, comfortably.' : 'A little movement can go a long way.'
  const lastWorkout = history[0]
  const daysAway = lastWorkout ? Math.max(0, Math.floor((now - new Date(lastWorkout.completed_at).getTime()) / 86400000)) : 0
  const returning = daysAway >= 3
  const historyAvailable = !!stats && !progressError
  const missionTitle = reason ? 'Your comeback mission' : 'Your daily mission'

  return (
    <div className="dashboard-layout">
      <nav className="dashboard-navigation" aria-label="App navigation">
        <button className="wordmark sidebar-brand" onClick={() => navigate('today')} aria-label="RE:MOVE Today">RE<span>:</span>MOVE.</button>
        <div className="nav-links">
          {navigation.map(item => <button key={item.id} aria-current={tab === item.id ? 'page' : undefined} onClick={() => navigate(item.id)} className={`nav-item ${tab === item.id ? 'active' : ''}`}><item.icon size={21}/><span>{item.label}</span></button>)}
        </div>
        <button className="sidebar-session" onClick={() => navigate('profile')}><span className="session-avatar"><User size={19}/></span><span>Guest session<small>Movement preferences</small></span></button>
      </nav>
      <main className="dashboard-content">
        <header className="dashboard-topline"><button className="wordmark mobile-brand" onClick={() => navigate('today')}>RE<span>:</span>MOVE.</button><span className="current-page">{navigation.find(item => item.id === tab)?.label}</span><span className="date-label"><CalendarDays size={16}/>{dateText}</span></header>
        {tab === 'today' && <>
          <div className="page-heading today-heading"><div><p className="date-kicker">{dateText}</p><h1>Let’s move.</h1><p>{returning ? 'Welcome back. Start wherever you are.' : 'One small step, on your terms.'}</p></div><button className="icon-action" aria-label="Your preferences" onClick={() => navigate('profile')}><User size={21}/></button></div>
          {celebration && <div className="status-banner celebration-banner" role="status"><CheckCircle size={25}/><div><strong>Movement saved.</strong><p>{celebration.title} · {Math.round(celebration.seconds / 60 * 10) / 10} min. You showed up!</p></div><button className="text-link" onClick={() => setCelebration(null)}>Dismiss</button></div>}
          <section className="surface daily-experience">
            <div className="mission-hero">
              <img src={`${import.meta.env.BASE_URL}editorial/movement.webp`} alt="" aria-hidden="true"/>
              <div><p className="hero-label"><Sparkles size={14}/> {missionTitle}</p><h2>{returning ? 'Come back.' : 'Start where'}<br/><span>{returning ? 'At your pace.' : 'you are.'}</span></h2><p>{profile.duration} min preferred · <span className="capitalize">{profile.location}</span></p></div>
            </div>
            <div className="daily-body">
              <div className="panel-heading"><div><h2>How’s your energy?</h2><p>Check in. We’ll adapt around you.</p></div></div>
              <div className="energy-grid">
                {energyOptions.map(option => <button key={option.id} disabled={loading} aria-pressed={energy === option.id} onClick={() => { activeSquad.current = undefined; setEnergy(option.id); setReason(undefined); setMission(null); setError('') }} className={`energy-button ${energy === option.id ? 'selected' : ''}`}><option.icon size={23}/><span>{option.label}</span></button>)}
              </div>
              <p className="energy-feedback" aria-live="polite">{energyText}</p>
              <div className="mission-panel">
              {loading ? <div role="status" className="mission-loading"><LoaderCircle className="animate-spin text-accent" size={28}/><strong>Building your mission…</strong><p>Using your preferences and movement history.</p></div> : mission ? <>
                <div className="mission-result"><div className="inline-meta"><span className="source-label">{mission.source === 'ai' ? 'AI personalized' : mission.source === 'rest' ? 'Recovery day' : 'Safe fallback'}</span>{mission.source !== 'rest' && <span className="inline-meta"><Clock size={16}/>{mission.duration_seconds / 60} min · {mission.intensity}</span>}</div><h3>{mission.title}</h3><p>{mission.description}</p><div className="adaptation"><Sparkles size={17}/><div><strong>Why this mission?</strong><p>{mission.adaptation_reason}</p></div></div></div>
                {mission.squad_context && <div className="mission-squad"><strong>{mission.squad_context.squad_name}</strong><p>{mission.squad_context.remaining_minutes} min remaining · {mission.squad_context.days_remaining} days remaining</p><p>{mission.squad_context.message}</p></div>}
                {mission.exercises.length > 0 && <details className="exercise-preview"><summary>{mission.exercises.length} {mission.exercises.length === 1 ? 'exercise' : 'exercises'} · View plan</summary><div className="exercise-list">{mission.exercises.map((exercise, i) => <div key={`${exercise.exercise_id}-${i}`}><span className="exercise-index">{String(i + 1).padStart(2, '0')}</span><span>{exercise.name}</span><small>{exercise.duration_seconds}s</small></div>)}</div></details>}
                {mission.source !== 'rest' ? <button className="primary-button" onClick={() => { setScreen('workout'); window.scrollTo(0, 0) }}>Start mission <ArrowRight size={20}/></button> : <div className="status-banner"><Heart size={20}/><strong>Rest is part of progress.</strong></div>}
                <button className="text-link quiet-link" onClick={() => void requestMission(reason)}>Generate another mission <RefreshCw size={15}/></button>
                <p className="safety-note">{mission.safety_note}</p>
              </> : <>
                {error && <p role="alert" className="error-text">{error}</p>}
                <button className="primary-button" onClick={() => void requestMission(reason)}>{error ? 'Try again' : 'Generate my mission'} <ArrowRight size={20}/></button>
              </>}
              </div>
            </div>
          </section>
          <section className="surface comeback-strip">
            <span className="feature-icon"><RotateCcw size={22}/></span>
            <button disabled={loading} className="comeback-action" aria-label="Adapt my mission" onClick={() => { setScreen('comeback'); window.scrollTo(0, 0) }}><span><strong>Life got in the way?</strong><small>Adapt my mission</small></span><ChevronRight size={22}/></button>
            <button disabled={loading} className="text-link rest-link" onClick={() => { void requestMission(undefined, true, activeSquad.current); window.scrollTo({top:0,behavior:'smooth'}) }}><Heart size={17}/> I need a rest day</button>
          </section>
          <WeekPulse now={now} history={history} unavailable={!historyAvailable} onProgress={() => navigate('progress')}/>
          {progressError && <div className="connection-card" role="alert"><p>Couldn’t load your saved movement. {progressError}</p><button className="text-link" onClick={() => void refreshProgress()}>Retry <RefreshCw size={15}/></button></div>}
          <button className="squad-shortcut surface" onClick={() => navigate('squad')}><img src={`${import.meta.env.BASE_URL}editorial/community.webp`} alt=""/><span><strong>Better together.</strong><small>Move toward a shared squad goal.</small></span><ArrowRight size={20}/></button>
        </>}
        {tab === 'squad' && <SquadDashboard onStartMission={(squadId) => { navigate('today'); setReason(undefined); void requestMission(undefined, false, squadId) }}/>}
        {tab === 'progress' && <>
          <div className="page-heading"><div><h1>Your progress</h1><p>Every movement adds up.</p></div><button aria-label="Refresh" disabled={progressLoading} className="icon-action" onClick={() => void refreshProgress()}><RefreshCw size={19} className={progressLoading ? 'animate-spin' : ''}/></button></div>
          {progressLoading && <p role="status" className="muted small">Loading saved progress…</p>}
          {progressError && <div className="connection-card" role="alert"><p>{progressError} Could not refresh your saved movement.</p><button className="text-link" onClick={() => void refreshProgress()}>Retry <RefreshCw size={15}/></button></div>}
          <div className="progress-top"><div className="stat-panel surface"><Flame size={23}/><strong>{stats?.completed_sessions ?? '—'}</strong><span>Completed sessions</span></div><div className="stat-panel surface"><Clock size={23}/><strong>{stats?.total_minutes ?? '—'}</strong><span>Minutes moved</span></div></div>
          <WeekPulse now={now} history={history} unavailable={!historyAvailable}/>
          {historyAvailable && history.length > 0 && <ActivityChart history={history}/>}
          <section className="surface history-panel"><div className="panel-heading"><div><h2>Recent movement</h2><p>Saved workouts, at your own pace</p></div></div>
            {!progressLoading && !progressError && history.length === 0 && <div className="empty-history"><span className="feature-icon"><Target size={24}/></span><h3>Your first move awaits.</h3><p>Your completed missions will show here. Every small effort counts.</p><button className="primary-button" onClick={() => navigate('today')}>Start a movement session <ArrowRight size={17}/></button></div>}
            {history.map(workout => <div className="history-row" key={workout.id}><span className="history-icon"><CheckCircle size={19}/></span><div><strong>{workout.title}</strong><small>{new Date(workout.completed_at).toLocaleDateString()}{workout.comeback_reason ? ' · Comeback' : ''}</small></div><span>{Math.round(workout.duration_seconds / 60 * 10) / 10} min</span></div>)}
          </section>
          <Placard title="SMALL STEPS." accent="BIG CHANGE." tone="lime" className="compact-placard"/>
        </>}
        {tab === 'profile' && <>
          <div className="page-heading"><div><h1>Your profile</h1><p>Make movement work for you.</p></div></div><div className="profile-identity"><span className="session-avatar"><User size={30}/></span><div><h2>Guest session</h2><p>Your personal movement space</p></div></div>
          <div className="profile-grid">
            <section className="surface profile-panel"><div className="panel-heading"><div><h2>Movement preferences</h2><p>Used to personalize your daily mission.</p></div><button className="text-link" disabled={savingProfile || loading} onClick={() => { setDraft(profile); setEditing(!editing); setProfileMessage('') }}>{editing ? 'Cancel' : 'Edit'}</button></div>
              {editing ? <div className="profile-edit">
                <label>Goal<select className="squad-input" value={draft.goal} onChange={e => setDraft({ ...draft, goal: e.target.value as typeof draft.goal })}><option value="habit">Build a habit</option><option value="strength">Get stronger</option><option value="energy">Feel better</option></select></label>
                <label>Daily minutes<select className="squad-input" value={draft.duration} onChange={e => setDraft({ ...draft, duration: Number(e.target.value) })}>{[5,10,15,20].map(n => <option key={n}>{n}</option>)}</select></label>
                <label>Location<select className="squad-input" value={draft.location} onChange={e => setDraft({ ...draft, location: e.target.value as typeof draft.location })}><option value="home">Home</option><option value="gym">Gym</option><option value="outdoors">Outdoors</option></select></label>
                <button className="primary-button" disabled={savingProfile} onClick={() => void updatePreferences()}>{savingProfile ? 'Saving…' : 'Save preferences'}</button>
              </div> : <dl className="preference-list"><div><dt><Target size={18}/> Goal</dt><dd>{goalText}</dd></div><div><dt><Clock size={18}/> Daily time</dt><dd>{profile.duration} minutes</dd></div><div><dt><MapPin size={18}/> Environment</dt><dd className="capitalize">{profile.location}</dd></div></dl>}
              {profileMessage && <p role="status" className="muted">{profileMessage}</p>}
            </section>
            <div className="dashboard-stack"><section className="surface personal-context"><div className="panel-heading"><div><h2>How your missions adapt</h2><p>Your preferences set the starting point.</p></div><Sparkles size={20} className="text-accent"/></div><p>We use your energy check-in, goal, available time, location and saved movement history to build a plan. You can change your preferences whenever life changes.</p><button className="text-link" onClick={() => navigate('today')}>Go to today’s check-in <ArrowRight size={16}/></button></section><section className="surface guest-panel"><div className="panel-heading"><div><h2>Guest account</h2><p>Anonymous session</p></div><span className="session-avatar"><User size={22}/></span></div><p className="muted">Your progress is saved to this guest account. Clearing browser storage may remove access to it.</p></section></div>
          </div>
        </>}
      </main>
    </div>
  )
}
