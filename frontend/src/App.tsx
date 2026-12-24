import Onboarding from './pages/Onboarding'
import Dashboard from './pages/Dashboard'
import { useAppStore } from './store/useAppStore'

export default function App() {
  const onboarded = useAppStore(
    (state) => state.onboarded
  )

  return (
    <div
      className={`app-shell ${
        onboarded ? 'dashboard-shell' : 'onboarding-shell'
      }`}
    >
      {onboarded ? <Dashboard /> : <Onboarding />}
    </div>
  )
}
