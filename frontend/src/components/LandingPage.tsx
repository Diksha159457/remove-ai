import { useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import {
  ArrowRight, ArrowDown, Activity, Sparkles,
  Users, Zap, Clock, Heart, ShieldCheck,
  RotateCcw, CheckCircle2, BatteryLow,
  BatteryMedium, BatteryFull
} from 'lucide-react'

type Props = {
  onStart: () => void
}

const previews = [
  {
    label: 'Low',
    icon: BatteryLow,
    title: 'The gentle reset',
    duration: 5,
    intensity: 'Gentle',
    description: 'A little movement is enough today.',
  },
  {
    label: 'Medium',
    icon: BatteryMedium,
    title: 'Find your rhythm',
    duration: 10,
    intensity: 'Gentle',
    description: 'Build momentum at your own pace.',
  },
  {
    label: 'High',
    icon: BatteryFull,
    title: 'Move with purpose',
    duration: 15,
    intensity: 'Moderate',
    description: 'Make the most of your energy today.',
  },
]

const features = [
  {
    number: '01',
    icon: Sparkles,
    title: 'AI that adapts to you.',
    description:
      'Personalized movement missions based on your energy, available time and fitness goals.',
  },
  {
    number: '02',
    icon: RotateCcw,
    title: 'Come back without guilt.',
    description:
      'Busy week? Low energy? Your next mission adapts. Your previous progress still counts.',
  },
  {
    number: '03',
    icon: Users,
    title: 'Move better together.',
    description:
      'Create squads, invite friends and work toward shared goals at your individual pace.',
  },
]

export default function LandingPage({ onStart }: Props) {
  const [energy, setEnergy] = useState(0)
  const reduceMotion = useReducedMotion()
  const preview = previews[energy]

  return (
    <main className="rm-landing">
      <header className="rm-header">
        <a href="#" className="rm-brand" aria-label="RE:MOVE home">
          RE<span>:</span>MOVE.
        </a>

        <nav className="rm-header-nav" aria-label="Main navigation">
          <a href="#how-it-works">How it works</a>
          <a href="#ai-coach">AI Coach</a>
          <a href="#squads">Squads</a>
        </nav>

        <button className="rm-nav-cta" onClick={onStart}>
          Get started <ArrowRight size={16} />
        </button>
      </header>

      <section className="rm-hero">
        <motion.div
          className="rm-hero-copy"
          initial={reduceMotion ? false : { opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <div className="rm-eyebrow">
            <span className="rm-live-dot" />
            FITNESS THAT ADAPTS TO YOU
          </div>

          <h1>
            Never start<br />
            over.<br />
            <span>Move forward.</span>
          </h1>

          <p className="rm-hero-description">
            Your energy changes. Your fitness plan should too.
            Meet the AI-powered fitness experience built for
            real life, not perfect routines.
          </p>

          <div className="rm-hero-actions">
            <button className="rm-main-cta" onClick={onStart}>
              Let's move <ArrowRight size={20} />
            </button>

            <a href="#how-it-works" className="rm-explore">
              Explore features <ArrowDown size={16} />
            </a>
          </div>

          <div className="rm-trust">
            <ShieldCheck size={17} />
            No sign-up form. No pressure.
          </div>
        </motion.div>

        <motion.div
          id="ai-coach"
          className="rm-preview-wrap"
          initial={reduceMotion ? false : { opacity: 0, y: 25 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, delay: 0.12 }}
        >
          <div className="rm-preview-glow" />

          <div className="rm-preview">
            <div className="rm-preview-header">
              <span><Activity size={18} /> YOUR DAILY MOVE</span>
              <span className="rm-demo-label">Interactive preview</span>
            </div>

            <h2>Your move, your pace.</h2>
            <p>How are you feeling today?</p>

            <div className="rm-energy-options">
              {previews.map((item, index) => (
                <button
                  key={item.label}
                  aria-pressed={energy === index}
                  className={energy === index ? 'rm-energy-active' : ''}
                  onClick={() => setEnergy(index)}
                >
                  <item.icon size={23} />
                  {item.label}
                </button>
              ))}
            </div>

            <motion.div
              key={energy}
              className="rm-mission-preview"
              initial={reduceMotion ? false : { opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <div className="rm-mission-label">
                <Sparkles size={15} /> AI COMEBACK MISSION
              </div>

              <h3>{preview.title}</h3>
              <p>{preview.description}</p>

              <div className="rm-mission-meta">
                <span><Clock size={15} /> {preview.duration} min</span>
                <span><Zap size={15} /> {preview.intensity}</span>
              </div>

              <button className="rm-main-cta" onClick={onStart}>
                Get my mission <ArrowRight size={17} />
              </button>
            </motion.div>

            <div className="rm-squad-preview">
              <div className="rm-squad-heading">
                <span><Users size={18} /> Squad weekly goal</span>
                <strong>36 / 60 min</strong>
              </div>

              <div className="rm-progress-track">
                <div />
              </div>

              <div className="rm-squad-bottom">
                <span>Example squad progress</span>
                <span>60%</span>
              </div>
            </div>
          </div>

          <div className="rm-floating-note">
            <Heart size={19} />
            <div>
              <strong>Progress, not perfection.</strong>
              <small>Every move counts.</small>
            </div>
          </div>
        </motion.div>
      </section>

      <section id="how-it-works" className="rm-features">
        <div className="rm-section-heading">
          <div>
            <p>BUILT FOR REAL LIFE</p>
            <h2>Fitness, reimagined.</h2>
          </div>
          <span>Small steps. Meaningful progress.</span>
        </div>

        <div className="rm-feature-grid">
          {features.map((feature, index) => (
            <article
              key={feature.number}
              id={index === 2 ? 'squads' : undefined}
              className="rm-feature-card"
            >
              <div className="rm-feature-top">
                <div className="rm-feature-icon">
                  <feature.icon size={24} />
                </div>
                <span>{feature.number} / 03</span>
              </div>

              <h3>{feature.title}</h3>
              <p>{feature.description}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="rm-bottom-cta">
        <div>
          <CheckCircle2 size={25} />
          <h2>Start where you are.</h2>
          <p>You don't need a perfect day to make progress.</p>
        </div>
        <button className="rm-main-cta" onClick={onStart}>
          Start my journey <ArrowRight size={19} />
        </button>
      </section>

      <footer className="rm-footer">
        <span className="rm-brand">RE<span>:</span>MOVE.</span>
        <p>Never start over. Move forward.</p>
        <span>Built for every body.</span>
      </footer>
    </main>
  )
}
