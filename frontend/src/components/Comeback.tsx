import { useState } from 'react'
import {
  RefreshCw, Clock, BatteryLow,
  Shuffle, Calendar, Check
} from 'lucide-react'
import type { ComebackReason } from '../lib/workout'

interface Props {
  onAdapt: (reason: ComebackReason) => void
  onClose: () => void
}

const options = [
  { id: 'busy', title: 'I was too busy', icon: Clock },
  { id: 'tired', title: 'I felt tired', icon: BatteryLow },
  { id: 'bored', title: 'I got bored', icon: Shuffle },
  { id: 'break', title: 'I took a break', icon: Calendar },
] as const

export default function Comeback({ onAdapt, onClose }: Props) {
  const [reason, setReason] =
    useState<ComebackReason>('busy')

  return (
    <main className="rm-focus-screen rm-comeback-screen flex flex-col">
      <RefreshCw size={40} className="text-accent mb-8" />

      <h1 className="text-4xl font-extrabold leading-tight">
        Life happens.
        <br />
        <span className="text-accent">Progress stays.</span>
      </h1>

      <p className="text-muted mt-4 mb-8">
        What got in your way?
      </p>

      <div className="space-y-3 flex-1">
        {options.map((option) => (
          <button
            key={option.id}
            onClick={() => setReason(option.id)}
            aria-pressed={reason === option.id}
            className={`glass-card p-5 w-full flex items-center gap-4 ${
              reason === option.id ? '!border-accent' : ''
            }`}
          >
            <option.icon className="text-accent" size={24} />
            <span className="flex-1 text-left font-bold">
              {option.title}
            </span>
            {reason === option.id && (
              <Check className="text-accent" size={20} />
            )}
          </button>
        ))}
      </div>

      <footer className="space-y-3 mt-8">
        <button
          className="primary-button"
          onClick={() => onAdapt(reason)}
        >
          Adapt my mission
        </button>

        <button
          className="secondary-button"
          onClick={onClose}
        >
          Back
        </button>
      </footer>
    </main>
  )
}
