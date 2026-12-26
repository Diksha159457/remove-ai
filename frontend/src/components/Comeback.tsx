import { useState } from 'react'
import { Clock, BatteryLow, Shuffle, Calendar, Check, ArrowLeft, ArrowRight } from 'lucide-react'
import type { ComebackReason } from '../lib/workout'
import Placard from './Placard'

interface Props { onAdapt: (reason: ComebackReason) => void; onClose: () => void }
const options = [
  { id: 'busy', title: 'I was too busy', icon: Clock },
  { id: 'tired', title: 'I felt tired', icon: BatteryLow },
  { id: 'bored', title: 'I got bored', icon: Shuffle },
  { id: 'break', title: 'I took a break', icon: Calendar },
] as const

export default function Comeback({ onAdapt, onClose }: Props) {
  const [reason, setReason] = useState<ComebackReason>('busy')
  return (
    <main className="focus-page">
      <header className="focus-header"><span className="wordmark">RE<span>:</span>MOVE.</span><button className="text-link" onClick={onClose}><ArrowLeft size={18}/> Back</button></header>
      <div className="focus-grid">
        <Placard title="START WHERE" accent="YOU ARE." image="movement" caption="A break doesn't erase your progress." className="focus-placard"/>
        <section className="surface focus-card">
          <h1>Let’s reset.</h1><p className="muted">What got in your way? Your next mission will adapt.</p>
          <div className="option-list">{options.map(option => <button key={option.id} onClick={() => setReason(option.id)} aria-pressed={reason === option.id} className={`choice ${reason === option.id ? 'selected' : ''}`}><option.icon size={23}/><span><strong>{option.title}</strong></span>{reason === option.id && <Check size={20}/>}</button>)}</div>
          <button className="primary-button" onClick={() => onAdapt(reason)}>Adapt my mission <ArrowRight size={19}/></button>
        </section>
      </div>
    </main>
  )
}
