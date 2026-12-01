import { jsPDF } from 'jspdf'
import { autoTable } from 'jspdf-autotable'
import { sortEntries, workedMinutes } from './stats'
import { describeEntry } from './entries'
import { splitName } from './roster'
import { formatDate, formatHours, toDateKey, toDecimalHours } from './time'

// Same navy / gold as the app (jsPDF wants RGB arrays).
const NAVY = [27, 34, 96]
const GOLD = [242, 194, 48]
const TEXT = [18, 21, 46]
const MUTED = [107, 112, 144]
const LINE = [222, 225, 235]
const ZEBRA = [248, 249, 252]
const SOFT = [238, 240, 251]

const LONG_DATE = { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' }

// Downloads one intern's full time log as an A4 daily time record.
export function exportTimeLogPdf(row) {
  const { doc, file } = buildTimeLogPdf(row)
  doc.save(file)
}

export function buildTimeLogPdf(row) {
  const { student, entries, minutes, remaining } = row
  const doc = new jsPDF({ unit: 'pt', format: 'a4' })
  const W = doc.internal.pageSize.getWidth()
  const H = doc.internal.pageSize.getHeight()
  const M = 40
  const today = new Date()

  // Header band
  doc.setFillColor(...NAVY)
  doc.rect(0, 0, W, 72, 'F')
  doc.setFillColor(...GOLD)
  doc.rect(0, 72, W, 3, 'F')
  doc.setTextColor(255, 255, 255)
  doc.setFont('helvetica', 'bold').setFontSize(15)
  doc.text('National University Fairview', M, 33)
  doc.setFont('helvetica', 'normal').setFontSize(10)
  doc.text('On-the-job training · Daily time record', M, 52)
  doc.setFontSize(9)
  doc.text(`Generated ${formatDate(toDateKey(today), LONG_DATE)}`, W - M, 52, { align: 'right' })

  // Intern
  doc.setTextColor(...TEXT).setFont('helvetica', 'bold').setFontSize(16)
  doc.text(student.fullName, M, 112)
  doc.setFont('helvetica', 'normal').setFontSize(10).setTextColor(...MUTED)
  doc.text(`Section ${student.section}`, M, 130)

  // Summary boxes
  const percent = Math.min(100, Math.floor((minutes / (student.requiredHours * 60)) * 100))
  const boxes = [
    ['Rendered', formatHours(minutes)],
    ['Required', `${student.requiredHours}h`],
    ['Remaining', remaining ? formatHours(remaining) : 'Completed'],
    ['Progress', `${percent}%`],
  ]
  const gap = 10
  const boxW = (W - M * 2 - gap * (boxes.length - 1)) / boxes.length
  boxes.forEach(([label, value], i) => {
    const x = M + i * (boxW + gap)
    doc.setFillColor(...SOFT).roundedRect(x, 148, boxW, 46, 6, 6, 'F')
    doc.setFont('helvetica', 'normal').setFontSize(8).setTextColor(...MUTED)
    doc.text(label.toUpperCase(), x + 10, 164)
    doc.setFont('helvetica', 'bold').setFontSize(13).setTextColor(...TEXT)
    doc.text(value, x + 10, 184)
  })

  // Entries, oldest first like a paper DTR
  const body = sortEntries(entries).reverse().map((e) => {
    const { timeIn, timeOut } = describeEntry(e, today)
    const remark = e.carryOver ? ['Earlier hours (several days)', e.notes].filter(Boolean).join(' — ') : e.notes
    return [formatDate(e.date, LONG_DATE), timeIn, timeOut, toDecimalHours(workedMinutes(e, today)), remark || '']
  })

  autoTable(doc, {
    startY: 214,
    margin: { left: M, right: M, bottom: 50 },
    head: [['Date', 'Time in', 'Time out', 'Hours', 'Tasks / remarks']],
    body,
    foot: [['Total rendered', '', '', toDecimalHours(minutes), formatHours(minutes)]],
    showFoot: 'lastPage',
    styles: { font: 'helvetica', fontSize: 9, cellPadding: 6, textColor: TEXT, lineColor: LINE, lineWidth: 0.5, valign: 'top' },
    headStyles: { fillColor: NAVY, textColor: 255, fontStyle: 'bold' },
    footStyles: { fillColor: SOFT, textColor: TEXT, fontStyle: 'bold' },
    alternateRowStyles: { fillColor: ZEBRA },
    columnStyles: {
      0: { cellWidth: 100 },
      1: { cellWidth: 62 },
      2: { cellWidth: 62 },
      3: { cellWidth: 46, halign: 'right' },
    },
    didDrawPage: () => {
      doc.setFont('helvetica', 'normal').setFontSize(8).setTextColor(...MUTED)
      doc.text(`${student.fullName} · Daily time record`, M, H - 24)
      doc.text(`Page ${doc.getNumberOfPages()}`, W - M, H - 24, { align: 'right' })
    },
  })

  // Signature lines, on a new page if they don't fit
  let y = (doc.lastAutoTable?.finalY ?? 240) + 70
  if (y > H - 90) {
    doc.addPage()
    y = 110
  }
  const lineW = (W - M * 2 - 40) / 2
  const signers = [[student.fullName, 'Intern’s signature over printed name'], ['', 'Supervisor’s signature over printed name']]
  signers.forEach(([name, caption], i) => {
    const x = M + i * (lineW + 40)
    doc.setDrawColor(...TEXT).setLineWidth(0.7).line(x, y, x + lineW, y)
    doc.setFont('helvetica', 'bold').setFontSize(10).setTextColor(...TEXT)
    if (name) doc.text(name, x + lineW / 2, y - 6, { align: 'center' })
    doc.setFont('helvetica', 'normal').setFontSize(8).setTextColor(...MUTED)
    doc.text(caption, x + lineW / 2, y + 14, { align: 'center' })
  })

  const file = `DTR-${splitName(student.fullName).surname}-${toDateKey(today)}.pdf`
  return { doc, file }
}
