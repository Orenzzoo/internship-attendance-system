import { isForgotten, isHoursOnly, isOpen } from './stats'
import { formatTime } from './time'

// How an entry reads in the time log and the PDF.
export function describeEntry(entry, now = new Date()) {
  if (isHoursOnly(entry)) {
    return { timeIn: '—', timeOut: '—', label: entry.carryOver ? 'Earlier hours (several days)' : 'Hours added by hand' }
  }
  const timeIn = formatTime(entry.timeIn)
  if (isForgotten(entry, now)) return { timeIn, timeOut: 'No time out', label: `${timeIn} – no time out` }
  if (isOpen(entry)) return { timeIn, timeOut: 'On duty', label: `${timeIn} – now` }
  const timeOut = formatTime(entry.timeOut)
  return { timeIn, timeOut, label: `${timeIn} – ${timeOut}` }
}
