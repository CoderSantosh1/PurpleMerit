import { useEffect, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { Icon, type IconName } from '../../components/Icon'
import { Overlay, Shell } from './Shell'

interface Request {
  id: string; name: string; handle: string; kind: 'Video' | 'Voice'; length: string; price: string
  respond: string; when: string; clash?: boolean; quote: string; avatar: string
}
const REQUESTS: Request[] = [
  { id: 'neha', name: 'Neha Verma', handle: '@neha.wellness · First-time booking', kind: 'Video', length: '30 min', price: '₹1,500', respond: '22h', when: 'Thu, Oct 8 · 4:00 – 4:30 PM', clash: true, quote: '“Excited to chat about my wellness routine — first time booking!”', avatar: '/assets/avatar-0.png' },
  { id: 'amit', name: 'Amit Joshi', handle: '@amit.lifts · Booked 2 calls before', kind: 'Voice', length: '15 min', price: '₹800', respond: '40h', when: 'Fri, Oct 9 · 11:00 – 11:15 AM', quote: '“Quick fitness Q&A, following up on your last reel.”', avatar: '/assets/avatar-1.png' },
]
interface Call { id: string; day: string; date: string; name: string; meta: string; kind: 'Video' | 'Voice'; avatar: string }
const UPCOMING: Call[] = [
  { id: 'vikram', day: 'TODAY', date: '5', name: 'Vikram Das', meta: '4:00 – 4:30 PM · Video · 30 min · ₹1,500', kind: 'Video', avatar: '/assets/avatar-2.png' },
  { id: 'sneha', day: 'WED', date: '7', name: 'Sneha Nair', meta: '6:00 – 6:15 PM · Voice · 15 min · ₹800', kind: 'Voice', avatar: '/assets/avatar-3.png' },
  { id: 'pooja', day: 'SAT', date: '10', name: 'Pooja Menon', meta: '12:00 – 12:30 PM · Video · 30 min · ₹1,500', kind: 'Video', avatar: '/assets/avatar-4.png' },
]
const REASONS = ['I’m not available then', 'Not something I offer', 'Fully booked this week', 'Other']
const kindIcon = (k: string): IconName => (k === 'Video' ? 'VideoCamera' : 'Phone')

function Avatar({ name, src }: { name: string; src?: string }) {
  return src ? <img className="av" src={src} alt="" /> : <span className="av" aria-hidden="true">{name[0]}</span>
}

function Stats({ tight }: { tight?: boolean }) {
  return (
    <div className={`stats ${tight ? 'tight' : ''}`}>
      {['Total live streams', 'Total video calls', 'Total audio calls', 'Total bookings'].map((label) => (
        <div className="stat" key={label}>
          <div className="top">
            <i className="ic"><Icon name="Broadcast" /></i>
            <div><span>{label}</span><b>1,000</b></div>
          </div>
          <p><Icon name="TrendUp" /><b>+12</b><em>from last week</em></p>
        </div>
      ))}
    </div>
  )
}

function Drawer({ r, onClose, onDecline, onAccept }: { r: Request; onClose: () => void; onDecline: () => void; onAccept: () => void }) {
  const first = r.name.split(' ')[0]
  return (
    <Overlay onClose={onClose} light>
      <aside className="drawer" role="dialog" aria-modal="true" aria-label="Request details">
        <header>
          <Avatar name={r.name} />
          <div>
            <h2>{r.name}</h2>
            <p>{r.handle.split(' · ')[0]} · Fan since Aug 2026</p>
            <span className="pill soft">{r.handle.split(' · ')[1]}</span>
            <span className="pill amber">Respond in {r.respond}</span>
          </div>
          <button className="x" onClick={onClose} aria-label="Close">✕</button>
        </header>
        <div className="fact">
          <i><Icon name={kindIcon(r.kind)} /></i>
          <div><small>Call</small><b>{r.kind} call · {r.length}</b></div>
        </div>
        <div className="fact">
          <i><Icon name="Calendar" /></i>
          <div><small>When</small><b>{r.when} IST</b>{r.clash && <p>1 other request for this time — the first one you accept gets the slot</p>}</div>
        </div>
        <div className="fact">
          <i><Icon name="Wallet" /></i>
          <div><small>Payment</small><b>{r.price} paid</b><p>Held safely until you accept. Refunded to {first} automatically if you decline.</p></div>
        </div>
        <div className="message">
          <b>Message from {first}</b>
          <p>{r.id === 'neha' ? '“Excited to chat about my wellness routine — first time booking! I’d love tips on building a morning habit.”' : r.quote}</p>
        </div>
        <footer>
          <button className="b lg danger-line" onClick={onDecline}>Decline</button>
          <button className="b lg dark" onClick={onAccept}>Accept</button>
        </footer>
      </aside>
    </Overlay>
  )
}

function DeclineModal({ r, onClose, onConfirm }: { r: Request; onClose: () => void; onConfirm: () => void }) {
  const first = r.name.split(' ')[0]
  const [reason, setReason] = useState(REASONS[0])
  const [message, setMessage] = useState('')
  const [sendLink, setSendLink] = useState(true)
  return (
    <Overlay onClose={onClose}>
      <div className="modal" role="dialog" aria-modal="true" aria-label={`Decline ${first}'s request`}>
        <h2>Decline {first}’s request?</h2>
        <p className="sub">{r.when.split(' – ')[0]} PM · {r.kind} · {r.length} · {r.price}</p>
        <button className="x" onClick={onClose} aria-label="Close">✕</button>
        <p className="label">Reason</p>
        <div className="chips">
          {REASONS.map((x) => (
            <button key={x} className={x === reason ? 'on' : ''} aria-pressed={x === reason} onClick={() => setReason(x)}>{x}</button>
          ))}
        </div>
        <p className="label">Message for {first}<em>(optional)</em></p>
        <p className="help">{first} will see this. A short note on why helps.</p>
        <div className="area">
          <textarea autoFocus maxLength={300} value={message} onChange={(e) => setMessage(e.target.value)} aria-label={`Message for ${first}`}
            placeholder={`e.g. “So sorry ${first}, I’m travelling that day — would love to chat another time!”`} />
          <span>{message.length} / 300</span>
        </div>
        <label className="check-row">
          <input type="checkbox" className="cb sm" checked={sendLink} onChange={(e) => setSendLink(e.target.checked)} />
          <span>Send my booking link so {first} can pick another time<small>They’ll see your open times for the next 30 days.</small></span>
        </label>
        <div className="banner"><Icon name="Wallet" size={11} />{first} gets {r.id === 'neha' ? 'her' : 'their'} {r.price} back automatically. The slot opens up for others.</div>
        <div className="end">
          <button className="b lg line" onClick={onClose}>Cancel</button>
          <button className="b lg danger" onClick={onConfirm}>Decline request</button>
        </div>
      </div>
    </Overlay>
  )
}

export function Calls() {
  const [params] = useSearchParams()
  const demo = params.get('demo')
  const navigate = useNavigate()
  const declinedDemo = demo === 'declined'
  const [requests, setRequests] = useState(declinedDemo ? REQUESTS.slice(1) : REQUESTS)
  const [upcoming, setUpcoming] = useState(UPCOMING)
  const [details, setDetails] = useState<Request | null>(demo === 'details' ? REQUESTS[0] : null)
  const [declining, setDeclining] = useState<Request | null>(demo === 'decline' ? REQUESTS[0] : null)
  const [declined, setDeclined] = useState<Request | null>(declinedDemo ? REQUESTS[0] : null)
  const [toast, setToast] = useState(declinedDemo ? 'Request declined · Neha is refunded ₹1,500' : '')
  const [menu, setMenu] = useState('')
  const [audience, setAudience] = useState('Fans')

  const joinable = demo === 'join' || demo === 'live'
  const live = demo === 'live'
  // Each Figma frame shows a slightly different header; these flags pick the matching one.
  const fans = demo === 'details' || demo === 'decline'
  const stats = !demo || joinable || declinedDemo
  const summary = declined !== null
  const photos = !demo

  useEffect(() => {
    if (!toast || declinedDemo) return
    const id = setTimeout(() => setToast(''), 5000)
    return () => clearTimeout(id)
  }, [toast, declinedDemo])

  function accept(r: Request) {
    setDetails(null)
    setRequests((list) => list.filter((x) => x.id !== r.id))
    setUpcoming((list) => [...list, { id: r.id, day: r.when.slice(0, 3).toUpperCase(), date: r.when.match(/Oct (\d+)/)![1], name: r.name, kind: r.kind, avatar: r.avatar, meta: `${r.when.split(' · ')[1]} · ${r.kind} · ${r.length} · ${r.price}` }])
    setToast(`Accepted · ${r.name.split(' ')[0]} is in your upcoming calls`)
  }
  function decline(r: Request) {
    setDeclining(null)
    setDetails(null)
    setRequests((list) => list.filter((x) => x.id !== r.id))
    setDeclined(r)
    setToast(`Request declined · ${r.name.split(' ')[0]} is refunded ${r.price}`)
  }
  function undo() {
    if (declined) setRequests(REQUESTS.filter((r) => r.id === declined.id || requests.some((x) => x.id === r.id)))
    setDeclined(null)
    setToast('')
  }

  return (
    <Shell>
      <div className="wrap">
        <header className="page-head">
          <div>
            <h1>Bookings</h1>
            <p>Manage 1:1 call requests from fans and brands, and your upcoming calls.</p>
          </div>
          <div className="actions head-actions">
            <button className="b lg line" onClick={() => navigate('/bookings/availability')}><Icon name="Calendar" />Manage availability &amp; Pricing</button>
            {fans && <button className="b lg dark"><Icon name="Handshake" />Schedule a brand call</button>}
          </div>
        </header>
        {stats && <Stats tight={declinedDemo} />}

        <div className={`cols ${fans ? 'close' : ''}`} style={demo === 'decline' ? { marginTop: 28 } : demo === 'menu' ? { marginTop: 27 } : demo === 'declined' ? { marginTop: 18 } : undefined}>
          <section>
            <div className={`toolbar ${fans ? 'tall' : ''}`}>
              {fans && (
                <div className="seg">
                  {['Brands', 'Fans'].map((a) => <button key={a} className={a === audience ? 'on' : ''} onClick={() => setAudience(a)}>{a}</button>)}
                </div>
              )}
              <button className="link">Past calls<Icon name="CaretRight" /></button>
            </div>

            <div className="sec-head">
              NEEDS YOUR RESPONSE<span className="n">{requests.length}</span>
              <small>Unanswered requests expire after 48h, or 2h before the call</small>
            </div>
            {requests.length === 0 && <div className="box req"><p className="handle">You’re all caught up.</p></div>}
            {requests.map((r) => (
              <article key={r.id} className={`box req ${details?.id === r.id ? 'sel' : ''}`}>
                <div className="req-top">
                  <Avatar name={r.name} src={photos ? r.avatar : undefined} />
                  <div>
                    <div className="name">{r.name}<span className="pill"><Icon name={kindIcon(r.kind)} />{r.kind} · {r.length}</span></div>
                    <p className="handle">{r.handle}</p>
                  </div>
                  <div className="price">{r.price}<span className="pill amber"><Icon name="Clock" />Respond in {r.respond}</span></div>
                </div>
                <p className="when"><Icon name="Calendar" size={10.4} />{r.when}</p>
                {r.clash && !joinable && !declined && <span className="pill soft clash"><Icon name="Clock" />1 other request for this time · the first one you accept gets the slot</span>}
                {(fans || declined) && <p className="quote">{r.quote}</p>}
                <div className="foot">
                  <button className="link" onClick={() => setDetails(r)}>View details<Icon name="CaretRight" /></button>
                  <button className="b line" onClick={() => setDeclining(r)}>Decline</button>
                  <button className="b dark" onClick={() => accept(r)}>{(declined || fans) && <Icon name="Check" />}Accept</button>
                </div>
              </article>
            ))}

            <div className="sec-head">UPCOMING<span className="n">{upcoming.length}</span></div>
            <div className="box">
              {upcoming.map((c) => {
                const next = c.id === 'vikram'
                return (
                  <div className="up-row" key={c.id}>
                    <div className={`date ${next ? 'today' : ''}`}><small>{c.day}</small><b>{c.date}</b></div>
                    <div className="up-info">
                      <Avatar name={c.name} src={photos ? c.avatar : undefined} />
                      <div><b>{c.name}</b>{(!photos || c.id !== 'pooja') && <span><Icon name={kindIcon(c.kind)} />{c.meta}</span>}</div>
                    </div>
                    {next && !joinable && <span className="status"><Icon name="Clock" size={9.8} />Starts in 2h 15m</span>}
                    {next && joinable && (
                      <>
                        {live ? <span className="status live">Live</span> : <span className="status green"><Icon name="Clock" />Starts in 8 min</span>}
                        <button className={`b ${live ? 'danger' : 'dark'}`}><Icon name="VideoCamera" />{live ? 'Join now' : 'Join'}</button>
                      </>
                    )}
                    {!next && <button className="b line">Details</button>}
                    <div className="menu-wrap">
                      <button className="more" aria-label={`More options for ${c.name}`} aria-expanded={menu === c.id} onClick={() => setMenu(menu === c.id ? '' : c.id)}>⋯</button>
                      {menu === c.id && (
                        <div className="menu">
                          <button onClick={() => setMenu('')}>Reschedule</button>
                          <button onClick={() => { setUpcoming((l) => l.filter((x) => x.id !== c.id)); setMenu('') }}>Cancel call</button>
                        </div>
                      )}
                    </div>
                  </div>
                )
              })}
              {upcoming.length === 0 && <div className="up-row">No upcoming calls.</div>}
            </div>
            {demo === 'menu' && upcoming.length > 0 && (
              <div className="cancel-all"><button className="b danger" onClick={() => setUpcoming([])}>Cancel all upcoming calls</button></div>
            )}
          </section>

          <aside className="rail">
            {summary && (
              <>
                <div className="mini">
                  <div className="box"><p><Icon name="Bell" />Needs your response</p><b>03</b><small>2 from fans · 2 from brands</small></div>
                  <div className="box"><p><Icon name="Calendar" />Upcoming this week</p><b>05</b><small>Next: Today, 4:00 PM</small></div>
                </div>
                <div className="box earned"><p><Icon name="Wallet" />Earned from calls · Oct</p><b>₹24,300</b><small>+18% vs September</small></div>
              </>
            )}
            <div className="next">
              <div className="row1">
                <span className="pill">{live ? 'Live now' : 'Next call'}</span>
                {live ? 'Started 2 min ago' : joinable ? 'in 8 min' : 'in 2h 15m'}
              </div>
              <div className="who-row">
                <span className="av">K</span>
                <div><b>Vikram Das</b><small>Today · 4:00 PM · Video · 30 min</small></div>
              </div>
              {joinable
                ? <button className={`b join ${live ? 'live' : ''}`}>{live ? 'Join now' : 'Join call'}</button>
                : <button className="b">Opens at 3:50 PM</button>}
              <p className="note">{live ? 'Vikram is waiting for you.' : joinable ? 'Check your camera and mic in the lobby before Vikram joins.' : 'You can join 10 minutes before the call.'}</p>
            </div>
            <div className="box ai">
              <Icon name="Sparkle" />
              <span>Your AI agent spoke with 2<br />brands — Zomato and Lenskart</span>
              <button className="link">View all<Icon name="CaretRight" /></button>
            </div>
            {fans && (
              <div className="box book-link">
                <h3>Your booking link</h3>
                <p>One link for everyone — bio, stories, emails, media kit. Fans and brands book from the same hours and tell us who they are when booking.</p>
                <div className="url">
                  <Icon name="LinkSimple" size={11} />creator.link/santosh
                  <button className="b line" onClick={() => navigator.clipboard?.writeText('https://creator.link/santosh')}>Copy</button>
                </div>
                <Link to="/website">↗ Preview booking page</Link>
              </div>
            )}
          </aside>
        </div>
      </div>

      {details && <Drawer r={details} onClose={() => setDetails(null)} onDecline={() => { setDeclining(details); setDetails(null) }} onAccept={() => accept(details)} />}
      {declining && <DeclineModal r={declining} onClose={() => setDeclining(null)} onConfirm={() => decline(declining)} />}
      {toast && (
        <div className="toast" role="status">
          <Icon name="Check" />{toast}
          {declined && toast.startsWith('Request') && <button onClick={undo}>Undo</button>}
        </div>
      )}
    </Shell>
  )
}
