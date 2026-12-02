import { useCallback, useEffect, useState } from 'react'
import { api } from '../api'

// The station account. `user` is undefined while the saved sign-in is being checked,
// null when signed out.
export function useAuth() {
  const [user, setUser] = useState(undefined)

  useEffect(() => {
    let cancelled = false
    api.getUser()
      .then((found) => { if (!cancelled) setUser(found) })
      .catch(() => { if (!cancelled) setUser(null) })
    const unsubscribe = api.onAuthChange((next) => setUser(next))
    return () => {
      cancelled = true
      unsubscribe()
    }
  }, [])

  const signIn = useCallback((username, password) => api.signIn(username, password), [])
  const signOut = useCallback(() => api.signOut(), [])

  return { user, signIn, signOut }
}
