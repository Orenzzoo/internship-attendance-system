import { RefreshCw } from 'lucide-react'
import { useAttendance } from '../store/context'

// Full-page loading or error state, shown before the app has its data.
export default function StatusScreen({ title, message, onRetry }) {
  const { school } = useAttendance()
  return (
    <div className="status-screen">
      <img
        className={`status-screen__logo${onRetry ? '' : ' is-loading'}`}
        src={school.logo}
        alt=""
        aria-hidden="true"
      />
      <h1>{title}</h1>
      {message && <p className="muted">{message}</p>}
      {onRetry && (
        <button type="button" className="btn btn--primary" onClick={onRetry}>
          <RefreshCw size={18} /> Try again
        </button>
      )}
    </div>
  )
}
