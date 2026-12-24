import { useEffect, useRef, useState } from 'react'
import type { FormEvent } from 'react'

import {
  Users,
  UserPlus,
  Plus,
  Copy,
  Check,
  RefreshCw,
  Sparkles,
  LoaderCircle,
  LogOut,
  Target,
  User,
} from 'lucide-react'

import {
  createSquad,
  joinSquad,
  getMySquads,
  getSquadDetails,
  leaveSquad,
  getProfile,
  saveProfile,
  getErrorMessage,
} from '../lib/api'

import { useAppStore } from '../store/useAppStore'

import type {
  Squad,
  SquadDetails,
} from '../types/squad'

interface Props {
  onStartMission: (squadId: string) => void
}

export default function SquadDashboard({
  onStartMission,
}: Props) {
  const [squads, setSquads] = useState<Squad[]>([])
  const [selected, setSelected] =
    useState<SquadDetails | null>(null)

  const [name, setName] = useState('')
  const [target, setTarget] = useState(60)
  const [invite, setInvite] = useState('')

  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [copied, setCopied] = useState(false)
  const [confirmLeave, setConfirmLeave] = useState(false)

  const lock = useRef(false)

  async function ensureProfile() {
    const existing = await getProfile()

    if (!existing) {
      await saveProfile(
        useAppStore.getState().profile,
      )
    }
  }

  async function loadSquads(preferredId?: string) {
    const list = await getMySquads()
    setSquads(list)

    const next =
      list.find((squad) => squad.id === preferredId)
      ?? list[0]

    if (next) {
      setSelected(await getSquadDetails(next.id))
    } else {
      setSelected(null)
    }
  }

  useEffect(() => {
    let active = true

    async function initialize() {
      try {
        const existing = await getProfile()

        if (!existing) {
          await saveProfile(
            useAppStore.getState().profile,
          )
        }

        const list = await getMySquads()

        if (!active) return

        setSquads(list)

        if (list.length > 0) {
          const details = await getSquadDetails(
            list[0].id,
          )

          if (active) setSelected(details)
        }
      } catch (err) {
        if (active) setError(getErrorMessage(err))
      } finally {
        if (active) setLoading(false)
      }
    }

    void initialize()

    return () => {
      active = false
    }
  }, [])

  async function perform(
    action: () => Promise<void>,
  ) {
    if (lock.current) return

    lock.current = true
    setBusy(true)
    setError('')
    setNotice('')
    setCopied(false)
    setConfirmLeave(false)

    try {
      await action()
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      lock.current = false
      setBusy(false)
    }
  }

  function handleCreate(event: FormEvent) {
    event.preventDefault()

    void perform(async () => {
      await ensureProfile()

      const squad = await createSquad({
        name: name.trim(),
        target_minutes: target,
      })

      setName('')
      setNotice('Your squad has been created.')

      await loadSquads(squad.id)
    })
  }

  function handleJoin(event: FormEvent) {
    event.preventDefault()

    void perform(async () => {
      await ensureProfile()

      const squad = await joinSquad(invite)

      setInvite('')
      setNotice('Welcome to your squad.')

      await loadSquads(squad.id)
    })
  }

  async function copyInvite() {
    if (!selected) return

    try {
      await navigator.clipboard.writeText(
        selected.invite_code,
      )

      setCopied(true)
    } catch {
      setNotice(
        'Copy the invitation code manually.',
      )
    }
  }

  function handleLeave() {
    if (!selected) return

    const squadId = selected.id

    void perform(async () => {
      await leaveSquad(squadId)
      await loadSquads()
      setNotice('You have left the squad.')
    })
  }

  const disabled = busy || loading

  return (
    <div className="squad-dashboard space-y-6">
      <header>
        <p className="text-xs tracking-widest text-muted mb-3">
          YOUR COMMUNITY
        </p>

        <h1 className="text-4xl font-extrabold tracking-tight">
          Better <span className="text-accent">together.</span>
        </h1>

        <p className="text-muted mt-3">
          No rankings. No pressure. Just shared progress.
        </p>
      </header>

      {error && (
        <div role="alert" className="glass-card p-4 text-red-400">
          {error}
        </div>
      )}

      {notice && (
        <div role="status" className="glass-card p-4 text-accent">
          {notice}
        </div>
      )}

      {loading && (
        <div role="status" className="flex gap-3 items-center text-muted">
          <LoaderCircle className="animate-spin text-accent" />
          Loading your squads...
        </div>
      )}

      <div className="squad-actions">

        <form
          onSubmit={handleCreate}
          className="glass-card p-6 space-y-4"
        >
          <div className="squad-icon">
            <Users size={25} />
          </div>

          <h2 className="text-xl font-extrabold">
            Create a squad
          </h2>

          <p className="text-sm text-muted">
            Build healthier habits with your friends.
          </p>

          <label className="squad-label">
            Squad name
            <input
              className="squad-input"
              placeholder="The Comeback Club"
              value={name}
              minLength={2}
              maxLength={40}
              required
              disabled={disabled}
              onChange={(event) => setName(event.target.value)}
            />
          </label>

          <label className="squad-label">
            Weekly movement goal
            <select
              className="squad-input"
              value={target}
              disabled={disabled}
              onChange={(event) =>
                setTarget(Number(event.target.value))
              }
            >
              {[30, 60, 90, 120, 180, 300].map(
                (minutes) => (
                  <option key={minutes} value={minutes}>
                    {minutes} minutes
                  </option>
                ),
              )}
            </select>
          </label>

          <button
            type="submit"
            className="primary-button flex items-center justify-center gap-2"
            disabled={disabled || name.trim().length < 2}
          >
            <Plus size={19} />
            Create squad
          </button>
        </form>

        <form
          onSubmit={handleJoin}
          className="glass-card p-6 space-y-4"
        >
          <div className="squad-icon">
            <UserPlus size={25} />
          </div>

          <h2 className="text-xl font-extrabold">
            Join a squad
          </h2>

          <p className="text-sm text-muted">
            Move together, wherever you are.
          </p>

          <label className="squad-label">
            Invitation code
            <input
              className="squad-input tracking-widest uppercase"
              placeholder="8-character code"
              value={invite}
              maxLength={8}
              minLength={8}
              required
              disabled={disabled}
              onChange={(event) =>
                setInvite(
                  event.target.value
                    .toUpperCase()
                    .replace(/[^A-Z0-9]/g, ''),
                )
              }
            />
          </label>

          <button
            type="submit"
            className="secondary-button"
            disabled={disabled || invite.length !== 8}
          >
            Join squad
          </button>

          <p className="text-xs text-muted">
            Ask a friend for their squad invitation code.
          </p>
        </form>
      </div>

      {!loading && squads.length === 0 && !error && (
        <section className="glass-card p-8 text-center space-y-3">
          <Target
            size={38}
            className="text-accent mx-auto"
          />

          <h2 className="text-xl font-bold">
            Small steps are better together.
          </h2>

          <p className="text-muted text-sm">
            Create or join your first squad to start
            contributing towards a shared movement goal.
          </p>
        </section>
      )}

      {squads.length > 0 && (
        <section className="flex flex-wrap items-center gap-3">
          {squads.map((squad) => (
            <button
              key={squad.id}
              disabled={disabled}
              aria-pressed={selected?.id === squad.id}
              className={
                'squad-pill ' +
                (selected?.id === squad.id
                  ? 'squad-pill-active'
                  : '')
              }
              onClick={() =>
                void perform(async () => {
                  setSelected(
                    await getSquadDetails(squad.id),
                  )
                })
              }
            >
              {squad.name}
            </button>
          ))}
        </section>
      )}

      {selected && (
        <div className="squad-detail-grid">

          <section className="glass-card p-6 space-y-5">
            <div className="flex items-center justify-between gap-3">
              <p className="text-xs tracking-widest text-muted">
                WEEKLY SHARED GOAL
              </p>

              <button
                type="button"
                aria-label="Refresh squad progress"
                disabled={disabled}
                className="text-accent"
                onClick={() =>
                  void perform(async () => {
                    await loadSquads(selected.id)
                  })
                }
              >
                <RefreshCw
                  size={20}
                  className={busy ? 'animate-spin' : ''}
                />
              </button>
            </div>

            <h2 className="text-2xl font-extrabold break-words">
              {selected.name}
            </h2>

            <p className="text-muted text-sm">
              {selected.member_count}{' '}
              {selected.member_count === 1
                ? 'member'
                : 'members'}
            </p>

            <div className="flex flex-wrap items-baseline gap-2">
              <span className="text-5xl font-extrabold text-accent">
                {selected.total_minutes}
              </span>

              <span className="text-muted">
                / {selected.target_minutes} min
              </span>
            </div>

            <div
              className="squad-progress-track"
              role="progressbar"
              aria-label="Weekly squad progress"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={selected.progress_percent}
            >
              <div
                className="squad-progress-fill"
                style={{
                  width: `${selected.progress_percent}%`,
                }}
              />
            </div>

            <div className="flex justify-between gap-3 text-sm">
              <span className="text-muted">
                {selected.remaining_minutes} min remaining
              </span>

              <span className="text-accent font-bold">
                {selected.progress_percent}%
              </span>
            </div>

            {selected.progress_percent >= 100 && (
              <p className="text-accent font-bold">
                Shared goal achieved! Every contribution mattered.
              </p>
            )}

            <div className="border-t border-white/10 pt-4">
              <h3 className="font-bold mb-4">
                Everyone contributes
              </h3>

              {selected.members.map((member, index) => (
                <div
                  key={index}
                  className="flex items-center gap-3 py-3 border-b border-white/5"
                >
                  <div className="squad-avatar">
                    <User size={18} />
                  </div>

                  <div className="flex-1">
                    <p className="font-bold text-sm">
                      {member.label}
                    </p>

                    {member.is_owner && (
                      <p className="text-muted text-xs">
                        Squad creator
                      </p>
                    )}
                  </div>

                  <span className="text-accent text-sm font-bold">
                    {member.minutes} min
                  </span>
                </div>
              ))}
            </div>

            <p className="text-xs text-muted">
              Weekly progress resets every Monday at 00:00 UTC.
              Your personal workout history is preserved.
            </p>
          </section>

          <div className="space-y-5">
            <section className="glass-card p-6 space-y-4">
              <UserPlus className="text-accent" />

              <h3 className="text-xl font-bold">
                Invite a friend
              </h3>

              <p className="text-sm text-muted">
                Share this code with someone you want
                to move forward with.
              </p>

              <div className="squad-invite-code">
                {selected.invite_code}
              </div>

              <button
                className="secondary-button flex items-center justify-center gap-2"
                onClick={() => void copyInvite()}
              >
                {copied
                  ? <Check size={18} />
                  : <Copy size={18} />}

                {copied ? 'Code copied' : 'Copy invitation code'}
              </button>
            </section>

            <section className="glass-card p-6 space-y-4">
              <div className="flex items-center gap-2 text-accent">
                <Sparkles size={19} />
                <p className="text-xs font-bold tracking-widest">
                  MOVE FOR YOUR SQUAD
                </p>
              </div>

              <h3 className="text-xl font-bold">
                Your pace. Our progress.
              </h3>

              <p className="text-sm text-muted">
                Complete a personalized daily mission.
                Your movement will count towards your
                squad's shared weekly goal.
              </p>

              <button
                className="primary-button"
                disabled={disabled}
                onClick={() => onStartMission(selected.id)}
              >
                Generate adaptive squad mission
              </button>
            </section>

            {!selected.is_owner && (
              <section className="glass-card p-5 space-y-3">
                {confirmLeave ? (
                  <>
                    <p className="text-sm">
                      Leave this squad? Your personal
                      workout history will be preserved.
                    </p>

                    <button
                      className="secondary-button text-red-400"
                      disabled={disabled}
                      onClick={handleLeave}
                    >
                      Confirm leave
                    </button>

                    <button
                      className="secondary-button"
                      onClick={() => setConfirmLeave(false)}
                    >
                      Cancel
                    </button>
                  </>
                ) : (
                  <button
                    className="flex items-center gap-2 text-muted text-sm"
                    disabled={disabled}
                    onClick={() => setConfirmLeave(true)}
                  >
                    <LogOut size={17} />
                    Leave squad
                  </button>
                )}
              </section>
            )}
          </div>
        </div>
      )}

      {busy && (
        <p role="status" className="text-muted text-sm">
          Updating your squad...
        </p>
      )}

      {!loading && error && (
        <button
          className="secondary-button"
          disabled={busy}
          onClick={() =>
            void perform(async () => {
              await ensureProfile()
              await loadSquads(selected?.id)
            })
          }
        >
          Retry connection
        </button>
      )}
    </div>
  )
}
