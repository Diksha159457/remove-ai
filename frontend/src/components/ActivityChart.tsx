type Workout = {
  completed_at: string
  duration_seconds: number
}

type Props = {
  history: Workout[]
}

function localDateKey(date: Date) {
  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, '0'),
    String(date.getDate()).padStart(2, '0'),
  ].join('-')
}

export default function ActivityChart({ history }: Props) {
  const days = Array.from({ length: 7 }, (_, index) => {
    const date = new Date()

    date.setDate(date.getDate() - (6 - index))

    const key = localDateKey(date)

    const minutes = history.reduce((total, workout) => {
      const completed = new Date(workout.completed_at)

      return localDateKey(completed) === key
        ? total + workout.duration_seconds / 60
        : total
    }, 0)

    return {
      key,
      minutes: Math.round(minutes * 10) / 10,
      label: date.toLocaleDateString(
        undefined,
        { weekday: 'short' },
      ),
    }
  })

  const maximum = Math.max(
    1,
    ...days.map(day => day.minutes),
  )

  const total = Math.round(
    days.reduce((sum, day) => sum + day.minutes, 0) * 10,
  ) / 10

  return (
    <section className="glass-card rm-analytics">
      <div className="rm-analytics-header">
        <div>
          <h3>Movement activity</h3>
          <p>Last seven days · Loaded workout history</p>
        </div>

        <div className="text-right">
          <p className="text-accent font-bold">
            {total} min
          </p>
        </div>
      </div>

      <div
        className="rm-chart"
        role="group"
        aria-label="Daily movement minutes"
      >
        {days.map(day => (
          <div
            key={day.key}
            className="rm-chart-column"
            aria-label={`${day.key}: ${day.minutes} minutes`}
          >
            <span className="rm-chart-value">
              {day.minutes}
            </span>

            <div className="rm-chart-track">
              <div
                className="rm-chart-fill"
                style={{
                  height: `${day.minutes / maximum * 100}%`,
                }}
              />
            </div>

            <span className="rm-chart-label">
              {day.label}
            </span>
          </div>
        ))}
      </div>

      {total === 0 && (
        <p className="text-muted text-sm mt-6">
          Your completed movement will appear here.
          Every small step matters.
        </p>
      )}
    </section>
  )
}
