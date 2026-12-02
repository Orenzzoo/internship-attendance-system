import { useState } from 'react'
import { Eye, EyeOff, LogIn } from 'lucide-react'
import { useAttendance } from '../store/context'
import Field from '../components/Field'

// The station account signs in once on the office laptop and stays signed in.
export default function LoginPage() {
  const { school, signIn } = useAttendance()
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const submit = async (e) => {
    e.preventDefault()
    if (!username.trim() || !password) return setError('Enter the username and password.')
    setBusy(true)
    setError('')
    try {
      await signIn(username, password)
    } catch (err) {
      setError(err.message || 'Could not sign in. Check the internet connection and try again.')
      setBusy(false)
    }
  }

  return (
    <div className="login">
      <form className="login__card" onSubmit={submit} noValidate>
        <img className="login__logo" src={school.logo} alt="" aria-hidden="true" />
        <h1>OJT Attendance</h1>
        <p className="muted">{school.name}</p>

        <div className="login__fields">
          <Field label="Username">
            <input
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              autoComplete="username"
              autoCapitalize="none"
              spellCheck="false"
              autoFocus
            />
          </Field>
          <Field label="Password">
            <div className="login__password">
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="current-password"
              />
              <button
                type="button"
                className="icon-btn"
                onClick={() => setShowPassword((v) => !v)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </Field>
        </div>

        {error && <p className="form-error" role="alert">{error}</p>}

        <button type="submit" className="btn btn--primary btn--big" disabled={busy}>
          <LogIn size={18} /> {busy ? 'Signing in…' : 'Sign in'}
        </button>
        <p className="login__note">For the office laptop only. Ask your supervisor for the login.</p>
      </form>
    </div>
  )
}
