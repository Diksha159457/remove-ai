import { useState } from 'react'
import { ArrowRight, ArrowLeft, Target, Dumbbell, Zap, House, Trees, Check, Clock } from 'lucide-react'
import LandingPage from '../components/LandingPage'
import Placard from '../components/Placard'
import { useAppStore } from '../store/useAppStore'
import type { UserProfile } from '../types'

const goals = [
  { id: 'habit', title: 'Build a habit', description: 'Create a routine that lasts.', icon: Target },
  { id: 'strength', title: 'Get stronger', description: 'Build strength at your pace.', icon: Dumbbell },
  { id: 'energy', title: 'Feel better', description: 'Make movement part of your day.', icon: Zap },
] as const
const locations = [
  { id: 'home', title: 'At home', description: 'Move in your own space.', icon: House },
  { id: 'gym', title: 'At the gym', description: 'Use your familiar gym environment.', icon: Dumbbell },
  { id: 'outdoors', title: 'Outdoors', description: 'Move in the fresh air.', icon: Trees },
] as const
const stepNames = ['Your goal', 'Your time', 'Your space']

export default function Onboarding() {
  const [step, setStep] = useState(0)
  const [profile, setProfile] = useState<UserProfile>({ goal: 'habit', duration: 10, location: 'home' })
  const completeOnboarding = useAppStore(state => state.completeOnboarding)
  if (step === 0) return <LandingPage onStart={() => { setStep(1); window.scrollTo(0, 0) }} />
  return (
    <main className="setup-page">
      <header className="setup-header"><button className="wordmark" onClick={() => setStep(0)} aria-label="Return to home">RE<span>:</span>MOVE.</button><span>Step {step} of 3</span></header>
      <div className="setup-layout">
        <div className="setup-visual"><Placard title={step === 1 ? 'START WHERE' : step === 2 ? 'SMALL STEPS.' : 'YOUR PACE.'} accent={step === 1 ? 'YOU ARE.' : step === 2 ? 'BIG CHANGE.' : 'YOUR RULES.'} image="movement" caption="Movement belongs to every body." />
          <div className="setup-summary surface"><h2>Your preferences</h2><dl><div><dt>Goal</dt><dd>{goals.find(g => g.id === profile.goal)?.title}</dd></div><div><dt>Daily time</dt><dd>{step >= 2 ? `${profile.duration} minutes` : 'Up next'}</dd></div><div><dt>Environment</dt><dd>{step === 3 ? locations.find(g => g.id === profile.location)?.title : 'Up next'}</dd></div></dl></div>
        </div>
        <section className="setup-form">
          <div className="setup-steps" aria-label="Onboarding progress">{stepNames.map((name, i) => <div key={name} className={i + 1 <= step ? 'active' : ''} aria-current={i + 1 === step ? 'step' : undefined}><span/><small>{name}</small></div>)}</div>
          <h1>{step === 1 ? 'What brings you here?' : step === 2 ? 'Make time for yourself.' : 'Where do you move?'}</h1>
          <p className="muted">{step === 1 ? 'Choose the goal that matters most to you.' : step === 2 ? 'Choose how much time you usually have.' : 'Choose your preferred environment.'}</p>
          {step === 1 && <div className="option-list">{goals.map(item => <button type="button" key={item.id} aria-pressed={profile.goal === item.id} className={`choice ${profile.goal === item.id ? 'selected' : ''}`} onClick={() => setProfile({ ...profile, goal: item.id })}><item.icon size={24}/><span><strong>{item.title}</strong><small>{item.description}</small></span>{profile.goal === item.id && <Check size={20}/>}</button>)}</div>}
          {step === 2 && <div className="time-grid">{[5, 10, 15, 20].map(n => <button type="button" key={n} aria-pressed={profile.duration === n} className={`time-choice ${profile.duration === n ? 'selected' : ''}`} onClick={() => setProfile({ ...profile, duration: n })}><Clock size={20}/><strong>{n}</strong><span>minutes</span>{profile.duration === n && <Check size={17} className="time-check"/>}</button>)}</div>}
          {step === 3 && <div className="option-list">{locations.map(item => <button type="button" key={item.id} aria-pressed={profile.location === item.id} className={`choice ${profile.location === item.id ? 'selected' : ''}`} onClick={() => setProfile({ ...profile, location: item.id })}><item.icon size={24}/><span><strong>{item.title}</strong><small>{item.description}</small></span>{profile.location === item.id && <Check size={20}/>}</button>)}</div>}
          <div className="setup-actions"><button className="secondary-button compact" onClick={() => setStep(step - 1)}><ArrowLeft size={18}/> Back</button><button className="primary-button" onClick={() => { if (step === 3) completeOnboarding(profile); else setStep(step + 1); window.scrollTo(0, 0) }}>{step === 3 ? 'Start my journey' : 'Continue'} <ArrowRight size={18}/></button></div>
        </section>
      </div>
    </main>
  )
}
