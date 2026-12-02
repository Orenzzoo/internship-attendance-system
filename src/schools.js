import nuLogo from './assets/nu-logo.webp'
import bulsuLogo from './assets/bulsu-logo.png'

// Each school gets its own logo, colors and class list. Everything else is shared.
// Screen colors live in index.css under :root[data-school='…']; the PDF needs RGB copies.
export const SCHOOLS = [
  {
    id: 'nu',
    name: 'National University Fairview',
    short: 'NU Fairview',
    logo: nuLogo,
    favicon: '/nu-logo.webp',
    pdf: { primary: [27, 34, 96], accent: [242, 194, 48], soft: [238, 240, 251] },
  },
  {
    id: 'bulsu',
    name: 'Bulacan State University',
    short: 'BulSU',
    logo: bulsuLogo,
    favicon: '/bulsu-logo.png',
    pdf: { primary: [74, 29, 14], accent: [240, 160, 75], soft: [249, 237, 229] },
  },
]

export function getSchool(id) {
  return SCHOOLS.find((s) => s.id === id) || SCHOOLS[0]
}

// With two schools, the switch button just goes to the other one.
export function otherSchool(id) {
  return SCHOOLS.find((s) => s.id !== id) || SCHOOLS[0]
}

const SCHOOL_KEY = 'ojt-attendance:school'

// The school this laptop showed last time.
export function savedSchoolId() {
  try {
    return localStorage.getItem(SCHOOL_KEY) || SCHOOLS[0].id
  } catch {
    return SCHOOLS[0].id
  }
}

export function saveSchoolId(id) {
  try {
    localStorage.setItem(SCHOOL_KEY, id)
  } catch {
    // storage blocked: the choice lasts for this visit only
  }
}
