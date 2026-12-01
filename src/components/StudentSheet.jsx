import { useEffect, useState } from 'react'
import { X } from 'lucide-react'
import { splitName } from '../utils/roster'
import ClockTab from './ClockTab'
import TimeLog from './TimeLog'
import PastHoursForm from './PastHoursForm'

// Slides in from the right when a name is tapped. Two tabs: time in/out, and the full time log.
export default function StudentSheet({ row, onClose, onDone }) {
  const [tab, setTab] = useState('clock') // clock | log | past
  const { student, entries } = row
  const { last, given } = splitName(student.fullName)

  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    document.body.classList.add('no-scroll')
    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.classList.remove('no-scroll')
    }
  }, [onClose])

  return (
    <div className="sheet-backdrop" onMouseDown={onClose}>
      <aside
        className="sheet"
        role="dialog"
        aria-modal="true"
        aria-labelledby="sheet-title"
        onMouseDown={(e) => e.stopPropagation()}
      >
        <header className="sheet__head">
          <div className="sheet__who">
            <span className="sheet__section">{student.section}</span>
            <h2 id="sheet-title">
              <span>{last}</span>
              {given && <small>{given}</small>}
            </h2>
          </div>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close">
            <X size={20} />
          </button>
        </header>

        {tab !== 'past' && (
          <div className="segmented sheet__tabs" role="tablist">
            <button type="button" role="tab" aria-selected={tab === 'clock'} className={tab === 'clock' ? 'is-on' : ''} onClick={() => setTab('clock')}>
              Time in / out
            </button>
            <button type="button" role="tab" aria-selected={tab === 'log'} className={tab === 'log' ? 'is-on' : ''} onClick={() => setTab('log')}>
              My time log{entries.length ? ` (${entries.length})` : ''}
            </button>
          </div>
        )}

        <div className="sheet__body">
          {tab === 'clock' && <ClockTab row={row} onDone={onDone} onAddPast={() => setTab('past')} />}
          {tab === 'log' && <TimeLog row={row} />}
          {tab === 'past' && (
            <PastHoursForm
              studentId={student.id}
              firstName={given.split(' ')[0] || last}
              onCancel={() => setTab('clock')}
              onDone={onDone}
            />
          )}
        </div>
      </aside>
    </div>
  )
}
