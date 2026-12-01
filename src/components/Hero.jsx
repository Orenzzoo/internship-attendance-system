import { useNow } from '../utils/useNow'
import nuLogo from '../assets/nu-logo.webp'

const CLOCK = new Intl.DateTimeFormat('en-PH', { hour: 'numeric', minute: '2-digit', second: '2-digit', hour12: true })

// Navy band at the top: brand, a big clock, and whatever sits under it (the search box).
export default function Hero({ onDuty, total, children }) {
  const now = useNow(1000)
  // Built from parts: some browsers put a narrow no-break space before AM/PM.
  const parts = CLOCK.formatToParts(now)
  const part = (type) => parts.find((p) => p.type === type)?.value || ''
  const hm = `${part('hour')}:${part('minute')}`
  const seconds = `:${part('second')}`
  const ampm = part('dayPeriod').toUpperCase()

  return (
    <header className="hero">
      <div className="hero__inner">
        <div className="hero__top">
          <div className="brand">
            <img className="brand__logo" src={nuLogo} alt="" aria-hidden="true" />
            <div>
              <div className="brand__title">OJT Attendance</div>
              <div className="brand__sub">National University Fairview</div>
            </div>
          </div>
          <div className="hero__duty">
            <span className={`hero__dot${onDuty ? ' is-on' : ''}`} aria-hidden="true" />
            <span><strong>{onDuty}</strong> of {total} on duty</span>
          </div>
        </div>

        <div className="hero__clock">
          <span className="hero__date">
            {now.toLocaleDateString('en-PH', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}
          </span>
          <time className="hero__time mono" dateTime={now.toISOString()}>
            {hm}<span className="hero__sec">{seconds}</span>
            <span className="hero__ampm">{ampm}</span>
          </time>
        </div>

        {children}
      </div>
    </header>
  )
}
