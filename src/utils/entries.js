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

// Groups entries (already sorted) into months: [{ key: '2026-12', entries: [...] }]
export function groupByMonth(entries) {
  const groups = []
  for (const entry of entries) {
    const key = entry.date.slice(0, 7)
    if (groups.at(-1)?.key !== key) groups.push({ key, entries: [] })
    groups.at(-1).entries.push(entry)
  }
  return groups
}
