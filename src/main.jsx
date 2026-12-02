import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
// Base first so the other styles can override it.
import './index.css'
import './styles/layout.css'
import './styles/progress.css'
import './styles/kiosk.css'
import './styles/login.css'
import App from './App'
import AttendanceProvider from './store/AttendanceProvider'
import { savedSchoolId } from './schools'

// Apply the saved school's colors before the first paint, so it doesn't blend in from NU on load.
document.documentElement.dataset.school = savedSchoolId()

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <AttendanceProvider>
      <App />
    </AttendanceProvider>
  </StrictMode>,
)
