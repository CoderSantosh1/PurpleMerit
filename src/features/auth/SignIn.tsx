import { useState, type FormEvent } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { Icon } from '../../components/Icon'
import { AuthLayout } from './AuthLayout'
import { EXISTING_EMAIL, isEmail } from './mock'

export function SignIn({ mode }: { mode: 'email' | 'phone' }) {
  const demo = useSearchParams()[0].get('demo')
  const navigate = useNavigate()
  const phone = mode === 'phone'
  const [value, setValue] = useState(() => {
    if (demo === 'filled') return phone ? '+91 98765 43210' : EXISTING_EMAIL
    return demo === 'error' ? 'santosh' : ''
  })
  const [error, setError] = useState(demo === 'error')
  const ready = phone ? value.replace(/\D/g, '').length >= 10 : value.trim() !== ''

  function submit(e: FormEvent) {
    e.preventDefault()
    if (phone) return navigate('/verify', { state: { phone: value } })
    const email = value.trim().toLowerCase()
    if (!isEmail(email)) return setError(true)
    navigate(email === EXISTING_EMAIL ? '/password' : '/create-password', { state: { email } })
  }

  return (
    <AuthLayout blur="soft">
      <div className={`card signin ${phone ? 'phone' : ''} ${demo === 'filled' && !phone ? 'filled-frame' : ''}`}>
        <img className="brand-mark" src="/assets/checker.png" alt="" />
        <div className="welcome">
          <h1>Welcome to Creators.app</h1>
          <p>Please sign in or sign up below.</p>
        </div>
        <div className="label-row">
          <label htmlFor="id">{phone ? 'Mobile number' : 'Email'}</label>
          <button type="button" className="toggle" onClick={() => navigate(phone ? '/' : '/phone')}>
            <Icon name={phone ? 'Envelope' : 'DeviceMobile'} />
            {phone ? 'Use Email' : 'Use Mobile Number'}
          </button>
        </div>
        <form className="stack" onSubmit={submit} noValidate>
          <div className={`field ${error ? 'error' : ''}`}>
            <input id="id" type={phone ? 'tel' : 'email'} autoComplete={phone ? 'tel' : 'email'} aria-invalid={error}
              placeholder={phone ? '+91 00000 00000' : 'you@email.com'} value={value}
              onChange={(e) => { setValue(e.target.value); setError(false) }} />
          </div>
          {error && <p className="msg" role="alert"><Icon name="Warning" size={12.2} />Please enter a valid email address.</p>}
          <button className="btn" disabled={!ready}>{phone ? 'Send Code' : 'Continue with Email'}</button>
        </form>
        {!phone && (
          <>
            <div className="divider" />
            <div className="socials">
              <button type="button" className="social" onClick={() => navigate('/profile')}><Icon name="Google" size={19.6} />Sign in with Google</button>
              <button type="button" className="social" onClick={() => navigate('/profile')}><Icon name="Apple" size={16.8} />Sign in with Apple</button>
            </div>
          </>
        )}
      </div>
    </AuthLayout>
  )
}
