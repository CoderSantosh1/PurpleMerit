import { Link, Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { CheckInbox, CreatePassword, LogIn, ResetPassword } from './auth/Password'
import { Profile } from './auth/Profile'
import { SignIn } from './auth/SignIn'
import { Verify } from './auth/Verify'
import { Website } from './auth/Website'
import { Availability } from './bookings/Availability'
import { Calls } from './bookings/Calls'
import { Home, Intro } from './bookings/Pages'
import { SCREENS } from './screens'

/** Reviewer aid: links to each Figma frame's state. */
function ScreenIndex() {
  return (
    <main style={{ maxWidth: 720, margin: '0 auto', padding: 32 }}>
      <h1 style={{ fontSize: 24 }}>All screens</h1>
      {['Login', 'Bookings'].map((flow) => (
        <section key={flow}>
          <h2 style={{ fontSize: 16, margin: '24px 0 8px' }}>{flow}</h2>
          <ul style={{ paddingLeft: 18, lineHeight: 2 }}>
            {SCREENS.filter((s) => s[0] === flow).map(([, frame, url]) => (
              <li key={url}><Link to={url} style={{ textDecoration: 'underline' }}>{frame}</Link></li>
            ))}
          </ul>
        </section>
      ))}
    </main>
  )
}

export default function App() {
  // Keyed by URL so each demo state starts fresh when switching between them.
  const { pathname, search } = useLocation()
  return (
    <Routes key={pathname + search}>
      <Route path="/" element={<SignIn mode="email" />} />
      <Route path="/phone" element={<SignIn mode="phone" />} />
      <Route path="/password" element={<LogIn />} />
      <Route path="/create-password" element={<CreatePassword />} />
      <Route path="/reset" element={<ResetPassword />} />
      <Route path="/check-inbox" element={<CheckInbox />} />
      <Route path="/verify" element={<Verify />} />
      <Route path="/profile" element={<Profile />} />
      <Route path="/website" element={<Website />} />
      <Route path="/bookings" element={<Calls />} />
      <Route path="/bookings/intro" element={<Intro />} />
      <Route path="/bookings/availability" element={<Availability />} />
      <Route path="/home" element={<Home />} />
      <Route path="/screens" element={<ScreenIndex />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
