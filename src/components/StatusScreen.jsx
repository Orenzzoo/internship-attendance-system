import { RefreshCw } from 'lucide-react'
import nuLogo from '../assets/nu-logo.webp'

// Full-page loading or error state, shown before the app has its data.
export default function StatusScreen({ title, message, onRetry }) {
  return (
    <div className="status-screen">
      <img
        className={`status-screen__logo${onRetry ? '' : ' is-loading'}`}
        src={nuLogo}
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
