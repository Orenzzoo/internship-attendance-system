import { ArrowLeftRight } from 'lucide-react'
import { useNow } from '../utils/useNow'
import { otherSchool } from '../schools'

const CLOCK = new Intl.DateTimeFormat('en-PH', { hour: 'numeric', minute: '2-digit', second: '2-digit', hour12: true })

// Top band: school logo, switch button, a big clock, and whatever sits under it (the search box).
export default function Hero({ school, onSwitch, onDuty, total, children }) {
  const now = useNow(1000)
  const next = otherSchool(school.id)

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
            <img key={school.id} className="brand__logo" src={school.logo} alt="" aria-hidden="true" />
            <div>
              <div className="brand__title">OJT Attendance</div>
              <div key={school.id} className="brand__sub">{school.name}</div>
            </div>
          </div>

          <div className="hero__actions">
            <div className="hero__duty">
              <span className={`hero__dot${onDuty ? ' is-on' : ''}`} aria-hidden="true" />
              <span><strong>{onDuty}</strong> of {total} on duty</span>
            </div>
            <button type="button" className="switch" onClick={() => onSwitch(next.id)} title={`Switch to ${next.name}`}>
              <img src={next.logo} alt="" aria-hidden="true" />
              <span>Switch to {next.short}</span>
              <ArrowLeftRight size={15} aria-hidden="true" />
            </button>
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
