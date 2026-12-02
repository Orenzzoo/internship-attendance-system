import { useAttendance } from './store/context'
import StatusScreen from './components/StatusScreen'
import KioskPage from './pages/KioskPage'
import LoginPage from './pages/LoginPage'

export default function App() {
  const { user, signOut, status, loadError, reload, school } = useAttendance()

  if (user === undefined) return <StatusScreen title="Loading…" />
  if (!user) return <LoginPage />
  if (status === 'loading') return <StatusScreen title="Loading the class list…" />
  if (status === 'error') {
    return (
      <StatusScreen
        title="Can’t reach the database"
        message={`${loadError}. Check the internet connection, then try again.`}
        onRetry={reload}
      />
    )
  }

  return (
    <div className="app">
      <KioskPage />
      <footer className="footer">
        {school.name} · On-the-job training
        <button type="button" className="link-btn footer__signout" onClick={signOut}>Sign out</button>
      </footer>
    </div>
  )
}
