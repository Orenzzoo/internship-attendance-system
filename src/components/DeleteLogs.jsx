import { useState } from 'react'
import { Trash2 } from 'lucide-react'
import { useAttendance } from '../store/context'
import { describeEntry } from '../utils/entries'
import { sortEntries, workedMinutes } from '../utils/stats'
import { formatDate, formatHours } from '../utils/time'

// Every time log for one intern, newest first. Delete only: times can't be edited here.
export default function DeleteLogs({ entries }) {
  const { busy, deleteEntry } = useAttendance()
  const [confirmingId, setConfirmingId] = useState(null)
  const sorted = sortEntries(entries)

  if (!sorted.length) return <p className="muted">No time logs yet.</p>

  const remove = async (id) => {
    await deleteEntry(id)
    setConfirmingId(null)
  }

  return (
    <ul className="logs">
      {sorted.map((e) => {
        const confirming = confirmingId === e.id
        return (
          <li key={e.id} className={`logs__row${confirming ? ' is-confirming' : ''}`}>
            <span className="logs__date">{formatDate(e.date, { month: 'short', day: 'numeric', year: 'numeric' })}</span>
            <span className="logs__times">{describeEntry(e).label}</span>
            {confirming ? (
              <span className="logs__confirm">
                <span>Delete?</span>
                <button type="button" className="logs__yes" onClick={() => remove(e.id)} disabled={busy}>
                  {busy ? 'Deleting…' : 'Delete'}
                </button>
                <button type="button" className="logs__no" onClick={() => setConfirmingId(null)} disabled={busy}>
                  Cancel
                </button>
              </span>
            ) : (
              <>
                <span className="logs__hours mono">{formatHours(workedMinutes(e))}</span>
                <button
                  type="button"
                  className="icon-btn icon-btn--danger"
                  onClick={() => setConfirmingId(e.id)}
                  aria-label={`Delete the ${formatDate(e.date)} time log`}
                >
                  <Trash2 size={15} />
                </button>
              </>
            )}
          </li>
        )
      })}
    </ul>
  )
}
