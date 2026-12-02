import { useCallback, useEffect, useRef, useState } from 'react'
import { Search, X } from 'lucide-react'
import { useAttendance } from '../store/context'
import { useNow } from '../utils/useNow'
import { buildRows, compareBySurname, matchesQuery } from '../utils/roster'
import Hero from '../components/Hero'
import Banners from '../components/Banners'
import StudentRow from '../components/StudentRow'
import StudentSheet from '../components/StudentSheet'
import Toast from '../components/Toast'

// The only screen: find your name, tap it, time in or out.
export default function KioskPage() {
  const { students, entries, school, setSchool } = useAttendance()
  const now = useNow(30000)
  const [query, setQuery] = useState('')
  const [section, setSection] = useState('all')
  const [selectedId, setSelectedId] = useState(null)
  const [toast, setToast] = useState(null)
  const searchRef = useRef(null)
  // True for a moment after switching schools, so the logo and rows animate in.
  const [switching, setSwitching] = useState(false)

  useEffect(() => {
    if (!switching) return
    const id = setTimeout(() => setSwitching(false), 1200)
    return () => clearTimeout(id)
  }, [switching])

  // A to Z by surname across both sections, like a class list.
  const rows = buildRows(students, entries, now)
    .sort((a, b) => compareBySurname(a.student.fullName, b.student.fullName))
  const sections = [...new Set(students.map((s) => s.section).filter(Boolean))].sort()
  const shown = rows.filter(
    (r) => (section === 'all' || r.student.section === section) && matchesQuery(r.student.fullName, query),
  )
  const onDuty = rows.filter((r) => r.active).length
  const selected = rows.find((r) => r.student.id === selectedId)

  // After a time in/out: close the sheet, clear the search, show what happened.
  const finish = useCallback((result) => {
    setSelectedId(null)
    setQuery('')
    setToast({ ...result, id: Date.now() })
  }, [])

  const closeToast = useCallback(() => setToast(null), [])

  // Start each school fresh: no leftover search, filter or open window.
  const switchSchool = (id) => {
    setSchool(id)
    setSwitching(true)
    setQuery('')
    setSection('all')
    setSelectedId(null)
    setToast(null)
  }

  return (
    <div className={switching ? 'is-switching' : undefined}>
      <Hero school={school} onSwitch={switchSchool} onDuty={onDuty} total={rows.length}>
        <label className="search">
          <Search size={20} aria-hidden="true" />
          <input
            ref={searchRef}
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Type your name to find it"
            aria-label="Find your name"
            autoComplete="off"
          />
          {query && (
            <button
              type="button"
              className="icon-btn"
              aria-label="Clear search"
              onClick={() => { setQuery(''); searchRef.current?.focus() }}
            >
              <X size={18} />
            </button>
          )}
        </label>
      </Hero>

      <main className="container">
        <Banners />

        <section className="roster">
          <div className="roster__bar">
            <div>
              <h2>Interns</h2>
              <p className="muted">Tap your name to time in or out</p>
            </div>
            {sections.length > 1 && (
              <div className="segmented" role="group" aria-label="Section">
                {['all', ...sections].map((s) => (
                  <button
                    key={s}
                    type="button"
                    className={section === s ? 'is-on' : ''}
                    aria-pressed={section === s}
                    onClick={() => setSection(s)}
                  >
                    {s === 'all' ? 'All' : s}
                  </button>
                ))}
              </div>
            )}
          </div>

          {shown.length ? (
            <ul className="roster__list" key={school.id}>
              {shown.map((row, i) => (
                <StudentRow key={row.student.id} row={row} index={i} onSelect={setSelectedId} />
              ))}
            </ul>
          ) : (
            <p className="empty">
              {students.length ? `No one matches “${query}”.` : `No interns added for ${school.short} yet.`}
            </p>
          )}
        </section>
      </main>

      {selected && <StudentSheet row={selected} onClose={() => setSelectedId(null)} onDone={finish} />}
      {toast && <Toast key={toast.id} message={toast.message} undo={toast.undo} onClose={closeToast} />}
    </div>
  )
}
