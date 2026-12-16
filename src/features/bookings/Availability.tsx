import { useEffect, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { Icon } from '../../components/Icon'
import { Overlay, Shell } from './Shell'

type Range = [start: number, end: number] // minutes after midnight
interface Day { name: string; on: boolean; ranges: Range[] }

const h = (hour: number) => hour * 60
const DEFAULT_WEEK: Day[] = [
  { name: 'Monday', on: true, ranges: [[h(10), h(13)], [h(15), h(18)]] },
  { name: 'Tuesday', on: true, ranges: [[h(10), h(13)], [h(14), h(18)]] },
  { name: 'Wednesday', on: true, ranges: [[h(10), h(18)]] },
  { name: 'Thursday', on: true, ranges: [[h(11), h(13)], [h(14), h(18)]] },
  { name: 'Friday', on: true, ranges: [[h(10), h(16)]] },
  { name: 'Saturday', on: true, ranges: [[h(11), h(14)]] },
  { name: 'Sunday', on: false, ranges: [] },
]
const SAVED_WEEK: Day[] = DEFAULT_WEEK.map((d) =>
  d.name === 'Wednesday' ? { ...d, ranges: [[h(10), h(14)]] } : d.name === 'Thursday' ? { ...d, ranges: [[h(11), h(13)]] } : d)
/** The copy frames give some weekdays the same hours as Monday. */
const sameAsMonday = (week: Day[], days: number[]) => week.map((d, i) => (days.includes(i) ? { ...d, ranges: week[0].ranges } : d))
const RULES = { gap: '15 min', notice: '24 hours', horizon: '30 days ahead' }

const clock = (m: number) => `${Math.floor(m / 60) % 12 || 12}:${String(m % 60).padStart(2, '0')}`
const ampm = (m: number) => (m < h(12) || m >= h(24) ? 'AM' : 'PM')
const time = (m: number) => `${clock(m)} ${ampm(m)}`
const label = ([a, b]: Range) => (ampm(a) === ampm(b) ? `${clock(a)} – ${time(b)}` : `${time(a)} – ${time(b)}`)
const SLOTS = Array.from({ length: 35 }, (_, i) => h(6) + i * 30)
const sameRanges = (a: Day, b: Day) => a.on && b.on && JSON.stringify(a.ranges) === JSON.stringify(b.ranges)

function TimePicker({ value, taken, onChange, initiallyOpen }: { value: number; taken: (m: number) => boolean; onChange: (m: number) => void; initiallyOpen?: boolean }) {
  const [open, setOpen] = useState(initiallyOpen ?? false)
  return (
    <div className="picker">
      <button type="button" aria-expanded={open} onClick={() => setOpen(!open)}>{time(value)}<Icon name="CaretDown" size={8} /></button>
      {open && (
        <div className="options" role="listbox">
          <div className="list" ref={(el) => { if (el) el.scrollTop = Math.max(0, SLOTS.indexOf(value) - 2) * 33 }}>
            {SLOTS.map((m) => (
              <button type="button" role="option" aria-selected={m === value} key={m} className={m === value ? 'on' : ''}
                disabled={taken(m)} onClick={() => { onChange(m); setOpen(false) }}>
                {time(m)}
                {taken(m) ? <small>In use</small> : m === value && <Icon name="Check" />}
              </button>
            ))}
          </div>
          <p>Times already in your hours are greyed out.</p>
        </div>
      )}
    </div>
  )
}

function HoursEditor({ ranges, initial, onSave, onCancel, demo }: { ranges: Range[]; initial: Range; onSave: (r: Range) => void; onCancel: () => void; demo: boolean }) {
  const [[start, end], setRange] = useState<Range>(initial)
  const inUse = (m: number) => ranges.some(([a, b]) => m >= a && m <= b)
  const valid = end > start && !ranges.some(([a, b]) => start < b && end > a)
  return (
    <div className="editor">
      <TimePicker value={start} taken={inUse} initiallyOpen={demo} onChange={(m) => setRange([m, Math.max(end, m + 60)])} />
      <span>–</span>
      <TimePicker value={end} taken={(m) => m <= start || ranges.some(([a, b]) => m > a && m <= b)} onChange={(m) => setRange([start, m])} />
      <button type="button" className="ok" aria-label="Add hours" disabled={!valid && !demo} onClick={() => onSave([start, end])}><Icon name="Check" /></button>
      <button type="button" className="no" aria-label="Cancel" onClick={onCancel}>✕</button>
    </div>
  )
}

function CopyPopover({ week, from, onClose, onCopy }: { week: Day[]; from: number; onClose: () => void; onCopy: (to: number[]) => void }) {
  const source = week[from]
  const others = week.map((d, i) => ({ d, i, same: sameRanges(d, source) })).filter((x) => x.i !== from)
  // Monday starts with the other weekdays picked; other days with whatever still differs.
  const [chosen, setChosen] = useState(() => (from === 0 ? [1, 2, 3, 4] : others.filter((x) => x.d.on && !x.same).map((x) => x.i)))
  const already = others.filter((x) => x.same)
  const toggle = (i: number) => setChosen((c) => (c.includes(i) ? c.filter((x) => x !== i) : [...c, i]))
  const names = already.map((x) => x.d.name.slice(0, 3))
  return (
    <div className="popover" role="dialog" aria-label={`Copy ${source.name}'s hours`}>
      <h4>Copy {source.name}’s hours to</h4>
      <p>{source.ranges.map(label).join(', ')}</p>
      {from !== 0 && already.length > 0 && (
        <p className="same">{names.length > 1 ? `${names.slice(0, -1).join(', ')} and ${names.at(-1)} already have` : `${names[0]} already has`} these hours — nothing to copy there.</p>
      )}
      {others.map(({ d, i, same }) => {
        const locked = from !== 0 && same
        return (
          <label key={d.name} className={locked ? 'dis' : ''}>
            <input type="checkbox" className="cb sm" disabled={locked} checked={locked || chosen.includes(i)} onChange={() => toggle(i)} />
            {d.name}
            {locked ? <small>Same hours</small> : !d.on && <small>Turns it on</small>}
          </label>
        )
      })}
      <small>Replaces the hours on the days you pick.</small>
      <footer>
        <button type="button" className="b line" onClick={onClose}>Cancel</button>
        <button type="button" className="b dark" disabled={!chosen.length} onClick={() => onCopy(chosen)}>
          Copy to {chosen.length === 1 ? week[chosen[0]].name : `${chosen.length} days`}
        </button>
      </footer>
    </div>
  )
}

const BOOKED = [
  { day: 21, name: 'Sneha Nair', when: 'Wed, Oct 21 · 6:00 PM · Voice' },
  { day: 22, name: 'Mamaearth', when: 'Thu, Oct 22 · 2:00 PM · Video' },
]
const WEEKDAY = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
export interface Away { month: number; from: number; to: number; note: string }
const YEAR = 2026
const monthName = (m: number) => new Date(YEAR, m, 1).toLocaleString('en-US', { month: 'long' })

function AwayModal({ away, onClose, onAdd, demo }: { away: Away[]; onClose: () => void; onAdd: (a: Away) => void; demo: boolean }) {
  const [month, setMonth] = useState(9) // October, as in the design; "today" is Oct 5.
  const [range, setRange] = useState<[number, number] | null>(demo ? [20, 22] : null)
  const [anchor, setAnchor] = useState<number | null>(null)
  const [note, setNote] = useState(demo ? 'Goa shoot' : '')
  const lead = (new Date(YEAR, month, 1).getDay() + 6) % 7
  const length = new Date(YEAR, month + 1, 0).getDate()
  const taken = (d: number) => away.some((a) => a.month === month && d >= a.from && d <= a.to)
  const show = (d: number) => `${WEEKDAY[new Date(YEAR, month, d).getDay()]}, ${monthName(month).slice(0, 3)} ${d}`

  function pick(d: number) {
    if (anchor === null) { setAnchor(d); setRange([d, d]); return }
    setRange([Math.min(anchor, d), Math.max(anchor, d)])
    setAnchor(null)
  }
  const move = (step: number) => { setMonth(month + step); setRange(null); setAnchor(null) }
  const clashes = month === 9 && range ? BOOKED.filter((c) => c.day >= range[0] && c.day <= range[1]) : []
  const count = range ? range[1] - range[0] + 1 : 0

  return (
    <Overlay onClose={onClose}>
      <div className="modal away-modal" role="dialog" aria-modal="true" aria-label="Add unavailable days">
        <h2>Add unavailable days</h2>
        <p className="sub">Pick the days you’re not available. No one can book you on these days.</p>
        <button className="x" onClick={onClose} aria-label="Close">✕</button>
        <div className="cal">
          <header>
            <button onClick={() => move(-1)} disabled={month <= 9} aria-label="Previous month"><Icon name="CaretLeft" /></button>
            {monthName(month)} {YEAR}
            <button onClick={() => move(1)} disabled={month >= 11} aria-label="Next month"><Icon name="CaretRight" /></button>
          </header>
          <div className="grid">
            {['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'].map((d) => <span key={d}>{d}</span>)}
            {Array.from({ length: lead }, (_, i) => <i key={`e${i}`} />)}
            {Array.from({ length }, (_, i) => {
              const d = i + 1
              const past = month === 9 && d < 12
              const inRange = range && d >= range[0] && d <= range[1]
              const end = range && (d === range[0] || d === range[1])
              return (
                <button key={d} disabled={past} aria-pressed={!!inRange}
                  className={end ? 'edge' : inRange ? 'in' : taken(d) ? 'taken' : ''} onClick={() => pick(d)}>{d}</button>
              )
            })}
          </div>
          {month === 9 && <small>Oct 15–18 is already unavailable (Travelling)</small>}
        </div>
        {range && (
          <div className="banner warm">
            <Icon name="Calendar" size={10} />
            {count === 1 ? show(range[0]) : `${show(range[0])} – ${show(range[1])}`} · {count} {count === 1 ? 'day' : 'days'} unavailable
          </div>
        )}
        <label className="label" style={{ display: 'block' }}>Note for yourself (optional)
          <input className="note-input" value={note} onChange={(e) => setNote(e.target.value)} />
        </label>
        {clashes.length > 0 && (
          <div className="warn">
            <h4><Icon name="Warning" />{clashes.length} booked {clashes.length === 1 ? 'call falls' : 'calls fall'} on these days</h4>
            {clashes.map((c) => <div key={c.name}>{c.name}<span>{c.when}</span></div>)}
            <p>These calls stay booked. If you can’t make one, cancel it from Upcoming — they’ll get your booking link to pick another time.</p>
          </div>
        )}
        <div className="end">
          <button className="b lg line" onClick={onClose}>Cancel</button>
          <button className="b lg dark" disabled={!range} onClick={() => range && onAdd({ month, from: range[0], to: range[1], note: note.trim() || 'Unavailable' })}>Add unavailable days</button>
        </div>
      </div>
    </Overlay>
  )
}

export function Availability() {
  const demo = useSearchParams()[0].get('demo') ?? ''
  const navigate = useNavigate()
  const tabbed = ['away', 'unsaved', 'switch'].includes(demo)
  // The editing frames (C25–C27) use warm grey panels where the others use blue-grey.
  const warm = ['add-hours', 'copy', 'copy-same', 'away'].includes(demo)

  const [week, setWeek] = useState(() => (demo === 'copy' ? sameAsMonday(DEFAULT_WEEK, [1]) : demo === 'copy-same' ? sameAsMonday(DEFAULT_WEEK, [1, 2, 3, 4]) : demo === 'saving' || demo === 'saved' ? SAVED_WEEK : DEFAULT_WEEK))
  const [zone, setZone] = useState('Asia/Kolkata (IST)')
  const [rules, setRules] = useState(RULES)
  const [away, setAway] = useState<Away[]>([{ month: 9, from: 15, to: 18, note: 'Travelling' }])
  const [editing, setEditing] = useState<number | null>(demo === 'add-hours' ? 0 : null)
  const [copying, setCopying] = useState<number | null>(demo === 'copy' ? 0 : demo === 'copy-same' ? 1 : null)
  const [adding, setAdding] = useState(demo === 'away')
  const [dirty, setDirty] = useState(['copy', 'copy-same', 'add-hours', 'away', 'unsaved', 'switch'].includes(demo))
  const [saving, setSaving] = useState(demo === 'saving')
  const [toast, setToast] = useState(demo === 'saved')
  const [tab, setTab] = useState<'Availability' | 'Pricing'>('Availability')
  const [leave, setLeave] = useState<string | null>(demo === 'unsaved' ? '/bookings' : demo === 'switch' ? 'Pricing' : null)

  const change = <T,>(set: (v: T) => void) => (v: T) => { set(v); setDirty(true); setToast(false) }
  const editWeek = change(setWeek)
  const update = (i: number, day: Partial<Day>) => editWeek(week.map((d, j) => (j === i ? { ...d, ...day } : d)))

  useEffect(() => {
    if (!saving || demo === 'saving') return
    const id = setTimeout(() => { setSaving(false); setDirty(false); setToast(true) }, 900)
    return () => clearTimeout(id)
  }, [saving, demo])
  useEffect(() => {
    if (!toast || demo === 'saved') return
    const id = setTimeout(() => setToast(false), 4000)
    return () => clearTimeout(id)
  }, [toast, demo])
  useEffect(() => {
    if (!dirty || demo) return
    const warn = (e: BeforeUnloadEvent) => e.preventDefault()
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [dirty, demo])

  /** `target` is a route or the Pricing tab; unsaved edits get a confirmation first. */
  const go = (target: string) => (target === 'Pricing' ? setTab('Pricing') : navigate(target))
  const guard = (target: string) => { if (dirty) setLeave(target); else go(target); return true }
  const discard = () => { setWeek(DEFAULT_WEEK); setRules(RULES); setDirty(false); setLeave(null); go(leave!) }
  const saveAndGo = () => { setDirty(false); setLeave(null); go(leave!) }

  return (
    <Shell plain onNavigate={guard}>
      <div className="wrap">
        <button className="back-link" onClick={() => guard('/bookings')}><Icon name="ArrowLeft" size={10.5} />Bookings</button>
        <header className="page-head">
          <div>
            <h1>{tabbed ? 'Availability & pricing' : 'Availability'}</h1>
            <p>Set when people can book you, and what your calls cost.</p>
          </div>
          <div className="actions" style={{ marginTop: 8 }}>
            <div className="tz">
              <Icon name="Globe" />
              <select aria-label="Time zone" value={zone} onChange={(e) => change(setZone)(e.target.value)}>
                {['Asia/Kolkata (IST)', 'Europe/London (GMT)', 'America/New_York (ET)'].map((z) => <option key={z}>{z}</option>)}
              </select>
              <Icon name="CaretDown" size={8.3} />
            </div>
            <button className={`b lg dark ${saving ? 'busy' : ''}`} style={{ minWidth: saving ? 92 : 146 }} disabled={!dirty || saving} onClick={() => setSaving(true)}>
              {saving ? 'Saving…' : 'Save availability'}
            </button>
          </div>
        </header>

        {tabbed && (
          <div className="tabs-row">
            <div className="seg">
              <button className={tab === 'Availability' ? 'on' : ''} onClick={() => setTab('Availability')}><Icon name="Calendar" size={11.2} />Availability</button>
              <button className={tab === 'Pricing' ? 'on' : ''} onClick={() => guard('Pricing')}><Icon name="CurrencyCircleDollar" />Pricing</button>
            </div>
          </div>
        )}

        {tab === 'Pricing' ? (
          <div className="box side-card" style={{ marginTop: 24, maxWidth: 715 }}>
            <h3>Pricing</h3>
            <p>The Figma file has no Pricing screen, so this tab is intentionally left empty.</p>
          </div>
        ) : (
          <div className={`avail ${warm ? 'warm' : ''}`}>
            <section className="box weekly">
              <h3>Weekly hours</h3>
              <p>Set when you’re free. Fans and brands book from these hours — you approve every request. Brand calls follow your AI agent’s hours while it’s on.</p>
              {week.map((d, i) => (
                <div className={`day ${d.on ? '' : 'off'}`} key={d.name}>
                  <input type="checkbox" className="cb" aria-label={d.name} checked={d.on}
                    onChange={(e) => update(i, { on: e.target.checked, ranges: e.target.checked && !d.ranges.length ? [[h(10), h(13)]] : d.ranges })} />
                  <span className="dn">{d.name}</span>
                  <div className="blocks">
                    {!d.on && <span className="off-text">Unavailable</span>}
                    {d.on && d.ranges.map((r, j) => (
                      <button type="button" className="block" key={r.join()} title="Remove these hours"
                        onClick={() => update(i, { ranges: d.ranges.filter((_, k) => k !== j), on: d.ranges.length > 1 })}>{label(r)}</button>
                    ))}
                    {d.on && editing !== i && <button type="button" className="add" aria-label={`Add hours on ${d.name}`} onClick={() => setEditing(i)}>+</button>}
                    {d.on && editing === i && (
                      <HoursEditor ranges={d.ranges} demo={demo === 'add-hours'} initial={[h(19), h(21)]}
                        onCancel={() => setEditing(null)}
                        onSave={(r) => { update(i, { ranges: [...d.ranges, r].sort((a, b) => a[0] - b[0]) }); setEditing(null) }} />
                    )}
                  </div>
                  <div className="copy-wrap">
                    <button type="button" className={`copy ${copying === i ? 'on' : ''}`} disabled={!d.on} onClick={() => setCopying(copying === i ? null : i)}>Copy</button>
                    {copying === i && (
                      <CopyPopover week={week} from={i} onClose={() => setCopying(null)}
                        onCopy={(to) => { editWeek(week.map((x, j) => (to.includes(j) ? { ...x, on: true, ranges: d.ranges } : x))); setCopying(null) }} />
                    )}
                  </div>
                </div>
              ))}
              <div className="note-box">
                <Icon name="Shield" />
                <span>Changes to your hours only apply to new bookings — calls already booked won’t change. Every request needs your approval, and unanswered requests expire after 48h or 2h before the call.</span>
              </div>
            </section>

            <aside className="side-cards">
              <section className="box side-card">
                <h3>Unavailable days</h3>
                <p>No one can book you on these days. If your AI agent is on, it still takes brand calls.</p>
                {away.map((a, i) => (
                  <div className="away" key={`${a.month}-${a.from}-${a.to}`}>
                    <div className="d"><small>{monthName(a.month).slice(0, 3).toUpperCase()}</small><b>{a.from === a.to ? a.from : `${a.from}–${a.to}`}</b></div>
                    <div><strong>{a.note}</strong><span>Unavailable all day</span></div>
                    <button aria-label={`Remove ${a.note}`} onClick={() => change(setAway)(away.filter((_, j) => j !== i))}>✕</button>
                  </div>
                ))}
                <button className="b line block" onClick={() => setAdding(true)}>Add unavailable days</button>
              </section>

              <section className="box side-card">
                <h3>Booking rules</h3>
                <p>Recommended settings — most creators keep these.</p>
                {([
                  ['gap', 'Break between calls', ['None', '10 min', '15 min', '30 min']],
                  ['notice', 'Notice before a booking', ['2 hours', '12 hours', '24 hours', '48 hours']],
                  ['horizon', 'Book up to', ['7 days ahead', '14 days ahead', '30 days ahead', '60 days ahead']],
                ] as const).map(([key, name, options]) => (
                  <label className="rule" key={key}>{name}
                    <select value={rules[key]} onChange={(e) => change(setRules)({ ...rules, [key]: e.target.value })}>
                      {options.map((o) => <option key={o}>{o}</option>)}
                    </select>
                  </label>
                ))}
                <button className="reset" onClick={() => change(setRules)(RULES)}>{demo === 'copy-same' ? 'Reset' : 'Reset to recommended'}</button>
              </section>

              {!demo && (
                <section className="box side-card">
                  <h3>Barter collaborations</h3>
                  <p>Whether brands can offer you a product-exchange deal instead of a paid one — based on your Instagram follower count.</p>
                  <p className="row dot" style={{ display: 'flex', gap: 6, alignItems: 'center', fontSize: 12, fontWeight: 600, color: 'var(--ink)', whiteSpace: 'nowrap' }}>Available to you — under 10,000 Instagram followers</p>
                  <p style={{ fontSize: 12, color: 'var(--muted)', marginBottom: 0 }}>AI never takes a barter call, even if your AI agent is on. You’ll handle those yourself.</p>
                </section>
              )}
            </aside>
          </div>
        )}
      </div>

      {/* The "saved" frame shows the toast without the booking bar. */}
      <div className="float" hidden={demo === 'saved'}>
        <Icon name="Globe" />
        <div><small>Your booking page</small><b>creator.link/santosh</b></div>
        <button className="b line" onClick={() => navigator.clipboard?.writeText('https://creator.link/santosh')}>Copy</button>
        <button className="b dark" onClick={() => guard('/website')}><Icon name="ArrowUpRight" />Open</button>
      </div>

      {adding && <AwayModal away={away} demo={demo === 'away'} onClose={() => setAdding(false)} onAdd={(a) => { change(setAway)([...away, a]); setAdding(false) }} />}

      {leave && (
        <Overlay onClose={() => setLeave(null)}>
          <div className="modal confirm" role="alertdialog" aria-modal="true" aria-label="Save changes to availability?">
            <h2>Save changes to availability?</h2>
            <p>{leave === 'Pricing'
              ? 'You changed your weekly hours. Save them before you switch to Pricing, or they’ll be lost.'
              : 'You changed your weekly hours. If you leave now, these changes won’t be saved.'}</p>
            <div className="two">
              <button className="b line" onClick={discard}>Discard</button>
              <button className="b dark" onClick={saveAndGo}>{leave === 'Pricing' ? 'Save availability' : 'Save and leave'}</button>
            </div>
            <button className="stay" onClick={() => setLeave(null)}>{leave === 'Pricing' ? 'Stay on Availability' : 'Keep editing'}</button>
          </div>
        </Overlay>
      )}

      {toast && <div className="toast" role="status"><Icon name="Check" />Availability saved · Your booked calls stay as they are</div>}
    </Shell>
  )
}
