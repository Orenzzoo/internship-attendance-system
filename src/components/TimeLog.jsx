import { useState } from 'react'
import { FileDown, Trash2 } from 'lucide-react'
import { useAttendance } from '../store/context'
import { sortEntries, totalMinutes, workedMinutes } from '../utils/stats'
import { describeEntry, groupByMonth } from '../utils/entries'
import { formatDate, formatHours, formatMonth } from '../utils/time'

// Every entry for one intern, newest first, grouped by month, with PDF export.
export default function TimeLog({ row }) {
  const { busy, deleteEntry } = useAttendance()
  const [exporting, setExporting] = useState(false)
  const [error, setError] = useState('')
  const sorted = sortEntries(row.entries)
  const months = groupByMonth(sorted)
  const days = new Set(row.entries.filter((e) => !e.carryOver).map((e) => e.date)).size

  const exportPdf = async () => {
    setExporting(true)
    setError('')
    try {
      // jsPDF is big, so it only loads when someone exports.
      const { exportTimeLogPdf } = await import('../utils/pdf')
      exportTimeLogPdf(row)
    } catch (err) {
      setError(`Couldn’t make the PDF: ${err.message}`)
    } finally {
      setExporting(false)
    }
  }

  const remove = (entry) => {
    const { label } = describeEntry(entry)
    if (window.confirm(`Delete ${formatDate(entry.date)} (${label})? This can’t be undone.`)) deleteEntry(entry.id)
  }

  return (
    <div className="log">
      <div className="log__bar">
        <div>
          <strong className="mono">{formatHours(row.minutes)}</strong>
          <span className="muted"> rendered · {days} {days === 1 ? 'day' : 'days'}</span>
        </div>
        <button type="button" className="btn btn--ghost" onClick={exportPdf} disabled={!sorted.length || exporting}>
          <FileDown size={18} /> {exporting ? 'Preparing…' : 'Export PDF'}
        </button>
      </div>
      {error && <p className="form-error">{error}</p>}

      {!sorted.length && <p className="empty">No time logged yet. Time in to start your log.</p>}

      {months.map((month) => (
        <section key={month.key} className="log__month">
          <header>
            <h3>{formatMonth(month.key)}</h3>
            <span className="mono">{formatHours(totalMinutes(month.entries))}</span>
          </header>
          <ul>
            {month.entries.map((e) => {
              const { label } = describeEntry(e)
              return (
                <li key={e.id} className="log__row">
                  <span className="log__date">
                    <strong>{formatDate(e.date, { day: 'numeric' })}</strong>
                    <small>{formatDate(e.date, { weekday: 'short' })}</small>
                  </span>
                  <span className="log__main">
                    <span className="log__times">{label}</span>
                    {e.notes && <span className="log__note">{e.notes}</span>}
                  </span>
                  <span className="log__hours mono">{formatHours(workedMinutes(e))}</span>
                  <button
                    type="button"
                    className="icon-btn icon-btn--danger"
                    onClick={() => remove(e)}
                    disabled={busy}
                    aria-label={`Delete ${formatDate(e.date)} entry`}
                  >
                    <Trash2 size={15} />
                  </button>
                </li>
              )
            })}
          </ul>
        </section>
      ))}
    </div>
  )
}
