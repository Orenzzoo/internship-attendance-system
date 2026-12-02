import { useState } from 'react'
import { FileDown } from 'lucide-react'
import { useAttendance } from '../store/context'

// "Download time logs" link: builds the PDF of every entry for this intern.
export default function DownloadLog({ row }) {
  const { school } = useAttendance()
  const [working, setWorking] = useState(false)
  const [error, setError] = useState('')

  const download = async () => {
    setWorking(true)
    setError('')
    try {
      // jsPDF is big, so it only loads when someone downloads.
      const { exportTimeLogPdf } = await import('../utils/pdf')
      await exportTimeLogPdf(row, school)
    } catch (err) {
      setError(`Couldn’t make the PDF: ${err.message}`)
    } finally {
      setWorking(false)
    }
  }

  if (!row.entries.length) return null

  return (
    <>
      <button type="button" className="link-btn" onClick={download} disabled={working}>
        <FileDown size={16} /> {working ? 'Preparing PDF…' : 'Download time logs (PDF)'}
      </button>
      {error && <p className="form-error">{error}</p>}
    </>
  )
}
