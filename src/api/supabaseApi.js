import { createClient } from '@supabase/supabase-js'
import { ENTRY_COLUMNS, STUDENT_COLUMNS, fromEntryRow, fromStudentRow, toEntryRow } from './mapping'

const PAGE = 1000 // Supabase returns at most 1000 rows per request

// Supabase signs in with an email, but the station uses a plain username.
// The account is created in Supabase as <username>@<LOGIN_DOMAIN>. No mail is ever sent there.
const LOGIN_DOMAIN = 'attendance.local'

function toEmail(username) {
  const name = username.trim().toLowerCase()
  return name.includes('@') ? name : `${name}@${LOGIN_DOMAIN}`
}

function unwrap({ data, error }) {
  if (error) throw new Error(error.message)
  return data
}

export function createSupabaseApi(url, key) {
  // The station laptop stays signed in until someone presses Sign out.
  const db = createClient(url, key, { auth: { persistSession: true, storageKey: 'ojt-attendance:auth' } })

  // Pages through a query so the class list keeps working past 1000 entries.
  async function fetchAll(buildQuery) {
    const rows = []
    for (let from = 0; ; from += PAGE) {
      const page = unwrap(await buildQuery().range(from, from + PAGE - 1))
      rows.push(...page)
      if (page.length < PAGE) return rows
    }
  }

  return {
    async getUser() {
      const { data } = await db.auth.getSession()
      return data.session?.user ?? null
    },

    // Calls back with the user (or null) whenever someone signs in or out. Returns an unsubscribe.
    onAuthChange(callback) {
      const { data } = db.auth.onAuthStateChange((_event, session) => callback(session?.user ?? null))
      return () => data.subscription.unsubscribe()
    },

    async signIn(username, password) {
      const { data, error } = await db.auth.signInWithPassword({ email: toEmail(username), password })
      if (error) {
        throw new Error(error.message === 'Invalid login credentials' ? 'Wrong username or password.' : error.message)
      }
      return data.user
    },

    async signOut() {
      await db.auth.signOut()
    },

    async listStudents() {
      const rows = unwrap(
        await db.from('students').select(STUDENT_COLUMNS).order('section').order('full_name'),
      )
      return rows.map(fromStudentRow)
    },

    async listEntries(studentId) {
      const rows = await fetchAll(() =>
        db.from('entries').select(ENTRY_COLUMNS).eq('student_id', studentId).order('date').order('id'),
      )
      return rows.map(fromEntryRow)
    },

    async listAllEntries() {
      const rows = await fetchAll(() => db.from('entries').select(ENTRY_COLUMNS).order('date').order('id'))
      return rows.map(fromEntryRow)
    },

    async addEntry(studentId, entry) {
      const row = unwrap(
        await db.from('entries').insert(toEntryRow({ ...entry, studentId })).select(ENTRY_COLUMNS).single(),
      )
      return fromEntryRow(row)
    },

    async updateEntry(id, patch) {
      const row = unwrap(
        await db.from('entries').update(toEntryRow(patch)).eq('id', id).select(ENTRY_COLUMNS).single(),
      )
      return fromEntryRow(row)
    },

    async deleteEntry(id) {
      unwrap(await db.from('entries').delete().eq('id', id))
    },
  }
}
