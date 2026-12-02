import { useEffect, useState } from 'react'
import { X } from 'lucide-react'
import { splitName } from '../utils/roster'
import ClockTab from './ClockTab'
import PastHoursForm from './PastHoursForm'

// Centered window that opens when a name is tapped: time in/out, progress, downloads.
export default function StudentSheet({ row, onClose, onDone }) {
  const [addingPast, setAddingPast] = useState(false)
  const { student } = row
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
      <div
        className="sheet"
        role="dialog"
        aria-modal="true"
        aria-labelledby="sheet-title"
        onMouseDown={(e) => e.stopPropagation()}
      >
        <header className="sheet__head">
          <div className="sheet__who">
            {student.section && <span className="sheet__section">{student.section}</span>}
            <h2 id="sheet-title">
              <span>{last}</span>
              {given && <small>{given}</small>}
            </h2>
          </div>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close">
            <X size={20} />
          </button>
        </header>

        <div className="sheet__body">
          {addingPast ? (
            <PastHoursForm
              studentId={student.id}
              firstName={given.split(' ')[0] || last}
              onCancel={() => setAddingPast(false)}
              onDone={onDone}
            />
          ) : (
            <ClockTab row={row} onDone={onDone} onAddPast={() => setAddingPast(true)} />
          )}
        </div>
      </div>
    </div>
  )
}
