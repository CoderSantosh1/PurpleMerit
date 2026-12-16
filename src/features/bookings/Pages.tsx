import { useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { Icon } from '../../components/Icon'
import { Shell } from './Shell'

export function Intro() {
  const navigate = useNavigate()
  const setUp = () => navigate('/bookings/availability')
  return (
    <Shell>
      <div className="intro wrap" style={{ paddingLeft: 6, maxWidth: 1100 }}>
        <h1>Bookings</h1>
        <p>Get booked for 1:1 calls by fans and brands.</p>

        <section className="hero">
          <div className="rings" aria-hidden="true">
            {[209, 149, 89].map((r) => <i key={r} style={{ left: 908 - r, top: 202 - r, width: r * 2, height: r * 2 }} />)}
          </div>
          <p className="eyebrow">BOOKINGS · 1:1 CALLS</p>
          <h2>Get paid for your time,<br />and let brands come to you</h2>
          <p className="copytext">Fans book paid video or voice calls with you. Brands book calls to talk collabs. You set the hours and prices — and approve every request.</p>
          <button className="cta" onClick={setUp}>Set up bookings<Icon name="ArrowUpRight" /></button>
          <small>Takes about 3 minutes. Nothing goes live until you share your link.</small>

          <div className="preview" aria-hidden="true">
            <div className="r">
              <span className="av">P</span>
              <div><b>Neha Verma</b><small>Video · 30 min · Thu 4:00 PM</small></div>
              <b>₹1,500</b>
            </div>
            <div className="btns"><span className="b line">Decline</span><span className="b dark">Accept</span></div>
          </div>
          <div className="tag" aria-hidden="true"><Icon name="Handshake" size={12} />Nike wants a collab call</div>
        </section>

        <section className="box start">
          <header>GET STARTED · 2 STEPS + 2 s OPTIONAL<i /><i /><span>0 of 2 done</span></header>
          <div className="steps">
            <div>
              <span className="num">1</span>
              <h3>Set your hours &amp; prices</h3>
              <p>Pick when people can book you and what each call costs — all on one page.</p>
              <button className="b dark" onClick={setUp}><Icon name="Calendar" size={10.5} />Set hours &amp; prices</button>
            </div>
            <div>
              <span className="num">2</span>
              <h3>Let AI take brand calls<span className="pill soft">Optional</span></h3>
              <p>Your AI agent talks in your voice, finds out budget and timeline, and sends you a summary.</p>
            </div>
          </div>
        </section>
      </div>
    </Shell>
  )
}

/** Dashboard placeholder that hosts the "call coming up" and "call started" notifications. */
export function Home() {
  const demo = useSearchParams()[0].get('demo')
  const navigate = useNavigate()
  const [open, setOpen] = useState(demo === 'soon' || demo === 'live')
  const live = demo === 'live'
  return (
    <Shell>
      <div className="wrap home">
        <h1>Good afternoon, Santosh</h1>
        <p>Here’s what’s happening with your page today.</p>
        <div className="skel4">{[0, 1, 2, 3].map((k) => <div key={k}><i /><i /></div>)}</div>
        <div className="skel2">{[0, 1].map((k) => <div key={k}><i /><i /><i /><i /><i /><i /></div>)}</div>
      </div>
      {open && (
        <div className="notice" role="alert">
          <span className="av">K</span>
          <div>
            <p className={`kicker ${live ? 'live dot' : ''}`}>{live ? 'LIVE NOW' : 'STARTS IN 10 MIN'}</p>
            <b>{live ? 'Vikram is waiting — your call has started' : 'Your call with Vikram is coming up'}</b>
            <small>Vikram Das · Video · 30 min</small>
            <div className="btns">
              <button className="b line" onClick={() => setOpen(false)}>{live ? 'Dismiss' : 'Remind me in 5 min'}</button>
              <button className={`b ${live ? 'danger' : 'dark'}`} onClick={() => navigate(`/bookings?demo=${live ? 'live' : 'join'}`)}>
                <Icon name="VideoCamera" />{live ? 'Join now' : 'Open lobby'}
              </button>
            </div>
          </div>
          <button className="x" onClick={() => setOpen(false)} aria-label="Close">✕</button>
        </div>
      )}
    </Shell>
  )
}
