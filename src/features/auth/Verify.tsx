import { useEffect, useRef, useState, type FormEvent } from 'react'
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { Icon } from '../../components/Icon'
import { AuthLayout } from './AuthLayout'
import { WRONG_CODE, type Flow } from './mock'

export function Verify() {
  const demo = useSearchParams()[0].get('demo')
  const phone = (useLocation().state as Flow | null)?.phone ?? '+91 98765 43210'
  const navigate = useNavigate()
  const [digits, setDigits] = useState<string[]>(() => (demo ? '482916'.split('') : Array<string>(6).fill('')))
  const [error, setError] = useState(demo === 'error')
  const [seconds, setSeconds] = useState(30)
  const inputs = useRef<(HTMLInputElement | null)[]>([])

  useEffect(() => {
    if (demo || seconds === 0) return
    const id = setTimeout(() => setSeconds(seconds - 1), 1000)
    return () => clearTimeout(id)
  }, [seconds, demo])

  /** Writes typed or pasted digits starting at box `from`. */
  function fill(from: number, raw: string) {
    const typed = raw.replace(/\D/g, '')
    const next = [...digits]
    if (!typed) next[from] = ''
    typed.split('').slice(0, 6 - from).forEach((d, i) => (next[from + i] = d))
    setDigits(next)
    setError(false)
    if (typed) inputs.current[Math.min(from + typed.length, 5)]?.focus()
  }

  function submit(e: FormEvent) {
    e.preventDefault()
    if (digits.join('') === WRONG_CODE) return setError(true)
    navigate('/profile')
  }

  return (
    <AuthLayout>
      <form className="card step otp-card" onSubmit={submit}>
        <button type="button" className="back" aria-label="Back" onClick={() => navigate('/phone')}><Icon name="ArrowLeft" /></button>
        <div className="heading">
          <h2>Enter verification code</h2>
          <p>We sent a 6-digit code to {phone}.</p>
        </div>
        <div className={`otp ${error ? 'error' : ''}`}>
          {digits.map((d, i) => (
            <input key={i} ref={(el) => { inputs.current[i] = el }} inputMode="numeric" autoComplete="one-time-code"
              aria-label={`Digit ${i + 1}`} value={d}
              onFocus={(e) => e.target.select()}
              onChange={(e) => fill(i, e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Backspace' && !d) inputs.current[i - 1]?.focus() }} />
          ))}
        </div>
        <div className="otp-extra">
          {error && <p className="msg" role="alert"><Icon name="Warning" size={12.3} />That code didn't match. Try again.</p>}
          <p className="timer">
            Didn't get a code?{' '}
            {seconds > 0
              ? <b>Resend in 00:{String(seconds).padStart(2, '0')}</b>
              : <button type="button" onClick={() => setSeconds(30)}>Resend code</button>}
          </p>
        </div>
        <button className="btn" disabled={digits.some((d) => !d)}>Verify</button>
      </form>
    </AuthLayout>
  )
}
