import { useState, type FormEvent, type ReactNode } from 'react'
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { Icon } from '../../components/Icon'
import { AuthLayout } from './AuthLayout'
import { DEMO_PASSWORD, EXISTING_EMAIL, isStrongPassword, type Flow } from './mock'

function useEmail(fallback: string) {
  return (useLocation().state as Flow | null)?.email ?? fallback
}

function EmailStep({ email, back = '/', className = '', children }: { email: string; back?: string; className?: string; children: ReactNode }) {
  const navigate = useNavigate()
  return (
    <AuthLayout>
      <div className={`card step ${className}`}>
        <button type="button" className="back" aria-label="Back" onClick={() => navigate(back, { state: { email } })}>
          <Icon name="ArrowLeft" />
        </button>
        <div className="chip-email">
          <span>{email}</span>
          <button type="button" onClick={() => navigate('/')}>Edit</button>
        </div>
        {children}
      </div>
    </AuthLayout>
  )
}

function PasswordInput({ value, onChange, placeholder, error, reveal = false }: { value: string; onChange: (v: string) => void; placeholder: string; error: boolean; reveal?: boolean }) {
  const [show, setShow] = useState(reveal)
  return (
    <div className={`field has-eye ${error ? 'error' : ''}`}>
      <input type={show ? 'text' : 'password'} aria-label={placeholder} aria-invalid={error} placeholder={placeholder}
        value={value} onChange={(e) => onChange(e.target.value)} />
      <button type="button" className="eye" aria-label={show ? 'Hide password' : 'Show password'} onClick={() => setShow(!show)}>
        <Icon name="Eye" />
      </button>
    </div>
  )
}

export function LogIn() {
  const demo = useSearchParams()[0].get('demo')
  const email = useEmail(EXISTING_EMAIL)
  const navigate = useNavigate()
  const [password, setPassword] = useState(demo ? 'password' : '')
  const [error, setError] = useState(demo === 'error')

  function submit(e: FormEvent) {
    e.preventDefault()
    if (password !== DEMO_PASSWORD) return setError(true)
    navigate('/bookings')
  }

  return (
    <EmailStep email={email}>
      <div className="heading">
        <h2>Enter your password</h2>
        <p>Welcome back! Enter your password to continue.</p>
      </div>
      <form onSubmit={submit}>
        <div className="field-group">
          <PasswordInput placeholder="Enter your password" value={password} error={error} onChange={(v) => { setPassword(v); setError(false) }} />
          {error && <p className="msg" role="alert"><Icon name="Warning" size={12.3} />Incorrect password. Try again or reset it.</p>}
          <button type="button" className="forgot" onClick={() => navigate('/reset', { state: { email } })}>Forgot password?</button>
        </div>
        <button className="btn" disabled={!password}>Log In</button>
      </form>
    </EmailStep>
  )
}

export function CreatePassword() {
  const demo = useSearchParams()[0].get('demo')
  const email = useEmail('new.creator@example.com')
  const navigate = useNavigate()
  const [password, setPassword] = useState(demo === 'filled' ? 'Passw0r!' : demo === 'error' ? 'weak123' : '')
  const [error, setError] = useState(demo === 'error')

  function submit(e: FormEvent) {
    e.preventDefault()
    if (!isStrongPassword(password)) return setError(true)
    navigate('/profile', { state: { email } })
  }

  return (
    <EmailStep email={email} className="create">
      <div className="heading">
        <h2>Create a password</h2>
        <p>You're creating a new Creators.app account.</p>
      </div>
      <form onSubmit={submit}>
        <div className="field-group">
          <PasswordInput placeholder="Create a password" reveal={demo === 'error'} value={password} error={error} onChange={(v) => { setPassword(v); setError(false) }} />
          {error
            ? <p className="msg" role="alert"><Icon name="Warning" size={12.3} />Password must be 8+ characters and include a letter, a number, and a symbol</p>
            : <p className="hint">Use 8+ characters with a mix of letters, numbers &amp; symbols.</p>}
        </div>
        {/* The design keeps the button disabled while the weak-password error shows. */}
        <button className="btn" disabled={!password || error}>Create Account</button>
      </form>
    </EmailStep>
  )
}

export function ResetPassword() {
  const email = useEmail(EXISTING_EMAIL)
  const navigate = useNavigate()
  return (
    <EmailStep email={email} back="/password">
      <div className="heading">
        <h2>Reset your password</h2>
        <p>We'll send a reset link to the email above.</p>
      </div>
      <button className="btn" onClick={() => navigate('/check-inbox', { state: { email } })}>Send Reset Link</button>
    </EmailStep>
  )
}

export function CheckInbox() {
  const email = useEmail(EXISTING_EMAIL)
  const navigate = useNavigate()
  const [resent, setResent] = useState(false)
  return (
    <EmailStep email={email} back="/reset">
      <div className="heading">
        <h2>Check your inbox</h2>
        <p>We've sent a password reset link to {email}.</p>
      </div>
      <button className="btn" onClick={() => navigate('/password', { state: { email } })}>Back to Log In</button>
      <button type="button" className="resend-link" onClick={() => setResent(true)}>
        {resent ? 'Link sent again.' : "Didn't get it? Resend link"}
      </button>
    </EmailStep>
  )
}
