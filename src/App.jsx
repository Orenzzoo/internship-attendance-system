import { useAttendance } from './store/context'
import StatusScreen from './components/StatusScreen'
import KioskPage from './pages/KioskPage'

export default function App() {
  const { status, loadError, reload } = useAttendance()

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
      <footer className="footer">National University Fairview · On-the-job training</footer>
    </div>
  )
}
