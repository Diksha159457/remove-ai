import { useState } from 'react'
import { ArrowRight, Sparkles, RotateCcw, Users, BatteryLow, Zap, Flame } from 'lucide-react'

const previews = [
  { label: 'Low', icon: BatteryLow, title: 'Gentle reset', detail: 'Short, comfortable movement.' },
  { label: 'Good', icon: Zap, title: 'Find your rhythm', detail: 'A manageable daily routine.' },
  { label: 'Ready', icon: Flame, title: 'Move with purpose', detail: 'A plan that uses your energy safely.' },
]

export default function LandingPage({ onStart }: { onStart: () => void }) {
  const [energy, setEnergy] = useState(1)
  const preview = previews[energy]
  return <main className="landing">
    <header className="landing-header"><span className="wordmark">RE<span>:</span>MOVE.</span><span className="guest-pill">No login needed</span></header>
    <section className="landing-hero">
      <img className="landing-hero-photo" src={`${import.meta.env.BASE_URL}editorial/movement.webp`} alt="" />
      <div className="landing-hero-copy">
        <h1>EVERY REP.<br/><span>ONE STEP</span><br/>FORWARD.</h1>
        <p>Fitness that adapts to you. Show up for yourself and move forward with friends.</p>
      </div>
    </section>
    <button className="primary-button landing-start" onClick={onStart}>Get started <ArrowRight size={20}/></button>
    <section className="surface demo-panel">
      <div className="panel-heading"><div><h2>Try a check-in</h2><p>See an example of how your energy shapes a mission.</p></div><Sparkles size={21} className="text-accent"/></div>
      <div className="energy-grid">{previews.map((item,i) => <button key={item.label} type="button" aria-pressed={i===energy} className={`energy-button ${i===energy?'selected':''}`} onClick={() => setEnergy(i)}><item.icon size={22}/>{item.label}</button>)}</div>
      <div className="sample-result" aria-live="polite"><span>Sample mission</span><h3>{preview.title}</h3><p>{preview.detail}</p></div>
    </section>
    <section className="landing-benefits"><div><RotateCcw size={23}/><span><strong>Come back without guilt.</strong><small>Missed days never erase your progress.</small></span></div><div><Users size={23}/><span><strong>Move together.</strong><small>Build a shared habit with friends.</small></span></div></section>
  </main>
}
