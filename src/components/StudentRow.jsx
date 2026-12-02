import { ChevronRight } from 'lucide-react'
import { formatHours } from '../utils/time'
import { splitName, studentStatus } from '../utils/roster'
import ProgressBar from './ProgressBar'

// One intern in the list, class-list style: surname first.
export default function StudentRow({ row, index = 0, onSelect }) {
  const { student, minutes, active } = row
  const { last, given } = splitName(student.fullName)
  const status = studentStatus(row)

  return (
    <li style={{ '--i': index }}>
      <button
        type="button"
        className={`row${active ? ' is-on' : ''}`}
        onClick={() => onSelect(student.id)}
      >
        <span className={`row__dot row__dot--${status.tone}`} aria-hidden="true" />

        <span className="row__who">
          <span className="row__name">
            <strong>{last}</strong>{given && <>, {given}</>}
          </span>
          <span className="row__meta">
            {student.section && <span className="row__section">{student.section}</span>}
            <span className={`row__status row__status--${status.tone}`}>{status.label}</span>
          </span>
        </span>

        <span className="row__hours">
          <span className="row__numbers">
            <span className="mono">{formatHours(minutes)}</span>
            <span className="row__of">/ {student.requiredHours}h</span>
          </span>
          <ProgressBar minutes={minutes} requiredHours={student.requiredHours} size="sm" />
        </span>

        <ChevronRight size={18} className="row__chevron" aria-hidden="true" />
      </button>
    </li>
  )
}
