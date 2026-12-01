import { useState } from 'react'
import { History, LogIn, LogOut, Trash2 } from 'lucide-react'
import { useAttendance } from '../store/context'
import { useNow } from '../utils/useNow'
import { splitName } from '../utils/roster'
import { workedMinutes } from '../utils/stats'
import { formatElapsed, formatHours, formatTime } from '../utils/time'
import ProgressBar from './ProgressBar'
import FixTimeOut from './FixTimeOut'
import DownloadLog from './DownloadLog'
import DeleteLogs from './DeleteLogs'

// The big Time in / Time out button with today's status and overall progress.
export default function ClockTab({ row, onDone, onAddPast }) {
  const { busy, timeIn, timeOut, deleteEntry, updateEntry } = useAttendance()
  const now = useNow(1000)
  const [note, setNote] = useState('')
  const [showLogs, setShowLogs] = useState(false)
  const { student, active, forgotten, minutes, remaining, todayMinutes, lastOutToday } = row
  const name = splitName(student.fullName).given.split(' ')[0] || student.fullName

  const handleIn = async () => {
    const saved = await timeIn(student.id)
    if (!saved) return
    onDone({ message: `${name} timed in at ${formatTime(saved.timeIn)}`, undo: () => deleteEntry(saved.id) })
  }

  const handleOut = async () => {
    const result = await timeOut(student.id, note)
    if (!result) return
    const { saved, previous } = result
    onDone({
      message: `${name} timed out at ${formatTime(saved.timeOut)} · ${formatHours(workedMinutes(saved))} this shift`,
      undo: () => updateEntry(saved.id, { timeOut: null, notes: previous.notes }),
    })
  }

  const percent = Math.min(100, Math.floor((minutes / (student.requiredHours * 60)) * 100))

  return (
    <div className="clock-tab">
      {forgotten && <FixTimeOut entry={forgotten} />}

      <div className={`punch${active ? ' punch--on' : ''}`}>
        {active ? (
          <>
            <span className="punch__label"><span className="pulse" aria-hidden="true" /> On duty since {formatTime(active.timeIn)}</span>
            <span className="punch__elapsed mono">{formatElapsed(now - new Date(active.timeIn))}</span>
            <textarea
              rows="2"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="What did you work on today? (optional)"
            />
            <button type="button" className="btn btn--out btn--big" onClick={handleOut} disabled={busy}>
              <LogOut size={20} /> {busy ? 'Saving…' : 'Time out'}
            </button>
          </>
        ) : (
          <>
            <span className="punch__label">
              {lastOutToday
                ? `Timed out at ${formatTime(lastOutToday)} · ${formatHours(todayMinutes)} today`
                : 'Not timed in today'}
            </span>
            <button
              type="button"
              className="btn btn--primary btn--big"
              onClick={handleIn}
              disabled={busy || !!forgotten}
              autoFocus
            >
              <LogIn size={20} /> {busy ? 'Saving…' : lastOutToday ? 'Time in again' : 'Time in'}
            </button>
          </>
        )}
      </div>

      <dl className="stats">
        <div><dt>Rendered</dt><dd className="mono">{formatHours(minutes)}</dd></div>
        <div><dt>To go</dt><dd className="mono">{remaining ? formatHours(remaining) : 'Done'}</dd></div>
        <div><dt>Today</dt><dd className="mono">{formatHours(todayMinutes)}</dd></div>
      </dl>

      <div className="progress-block">
        <div className="progress-block__head">
          <span>Progress to {student.requiredHours} hours</span>
          <strong className="mono">{percent}%</strong>
        </div>
        <ProgressBar minutes={minutes} requiredHours={student.requiredHours} size="lg" ticks />
      </div>

      <div className="clock-tab__links">
        <DownloadLog row={row} />
        <button type="button" className="link-btn" onClick={onAddPast}>
          <History size={16} /> Log hours from before this app
        </button>
        {row.entries.length > 0 && (
          <button
            type="button"
            className="link-btn link-btn--danger"
            aria-expanded={showLogs}
            onClick={() => setShowLogs((v) => !v)}
          >
            <Trash2 size={16} /> {showLogs ? 'Hide time logs' : 'Delete a time log'}
          </button>
        )}
      </div>

      {showLogs && <DeleteLogs entries={row.entries} />}
    </div>
  )
}
