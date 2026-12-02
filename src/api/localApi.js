// Demo mode: same interface as the Supabase API, stored in this browser only.
// Used when VITE_SUPABASE_URL / VITE_SUPABASE_KEY are not set.
const KEY = 'nu-ojt-demo:v1'

const SAMPLE_STUDENTS = [
  ['Sample Student One', 'IT235', 'nu'],
  ['Sample Student Two', 'IT235', 'nu'],
  ['Sample Student Three', 'IT235', 'nu'],
  ['Sample Student Four', 'IT232', 'nu'],
  ['Sample Student Five', 'IT232', 'nu'],
  ['Sample BulSU Student One', '', 'bulsu'],
  ['Sample BulSU Student Two', '', 'bulsu'],
  ['Sample Dela Cruz Student', '', 'bulsu'],
].map(([fullName, section, school], i) => ({ id: `demo-${i + 1}`, fullName, section, school, requiredHours: 400 }))

function read() {
  try {
    const data = JSON.parse(localStorage.getItem(KEY))
    if (data?.students && data?.entries) return data
  } catch {
    // fall through to a fresh demo
  }
  return { students: SAMPLE_STUDENTS, entries: [] }
}

function write(data) {
  try {
    localStorage.setItem(KEY, JSON.stringify(data))
  } catch {
    // storage blocked: demo still works for this visit
  }
}

function newId() {
  if (globalThis.crypto?.randomUUID) return globalThis.crypto.randomUUID()
  return `${Date.now()}-${Math.random().toString(36).slice(2)}`
}

const copy = (value) => JSON.parse(JSON.stringify(value))

// Demo sign-in: any username and password works, and it lasts until the tab closes.
const AUTH_KEY = 'nu-ojt-demo:user'
const authListeners = new Set()

function demoUser() {
  try {
    const name = sessionStorage.getItem(AUTH_KEY)
    return name ? { id: 'demo-user', email: name } : null
  } catch {
    return null
  }
}

function setDemoUser(name) {
  try {
    if (name) sessionStorage.setItem(AUTH_KEY, name)
    else sessionStorage.removeItem(AUTH_KEY)
  } catch {
    // storage blocked: sign-in lasts until the page reloads
  }
  const user = name ? { id: 'demo-user', email: name } : null
  authListeners.forEach((fn) => fn(user))
  return user
}

export const localApi = {
  async getUser() {
    return demoUser()
  },

  onAuthChange(callback) {
    authListeners.add(callback)
    return () => authListeners.delete(callback)
  },

  async signIn(username, password) {
    if (!username.trim() || !password) throw new Error('Wrong username or password.')
    return setDemoUser(username.trim())
  },

  async signOut() {
    setDemoUser(null)
  },

  async listStudents() {
    return copy(read().students)
  },

  async listEntries(studentId) {
    return copy(read().entries.filter((e) => e.studentId === studentId))
  },

  async listAllEntries() {
    return copy(read().entries)
  },

  async addEntry(studentId, entry) {
    const data = read()
    const saved = {
      timeIn: null, timeOut: null, minutes: null, breakMinutes: 0,
      notes: '', manual: false, carryOver: false,
      ...entry, id: newId(), studentId,
    }
    data.entries.push(saved)
    write(data)
    return copy(saved)
  },

  async updateEntry(id, patch) {
    const data = read()
    const index = data.entries.findIndex((e) => e.id === id)
    if (index === -1) throw new Error('That entry no longer exists.')
    data.entries[index] = { ...data.entries[index], ...patch }
    write(data)
    return copy(data.entries[index])
  },

  async deleteEntry(id) {
    const data = read()
    data.entries = data.entries.filter((e) => e.id !== id)
    write(data)
  },
}
