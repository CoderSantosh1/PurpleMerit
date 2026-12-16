import { useState, type CSSProperties, type ReactNode } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { Icon } from '../../components/Icon'
import './auth.css'

const COLORS = [['Purple', '#592eff'], ['Charcoal', '#000100'], ['Orange', '#ff4d00'], ['Red', '#e9281f']]
const FONTS = ['Geist', 'Figtree', 'DM Sans', 'Urbanist']
const INK = '#353241', MUTED = '#5f5f69', GREY = '#6c6c77'

type Extra = CSSProperties
/** Absolutely placed box, in Figma frame coordinates. */
function B(x: number, y: number, w: number, h: number, style: Extra = {}, children?: ReactNode) {
  return <div key={`b${x}-${y}-${w}-${h}`} style={{ left: x, top: y, width: w, height: h, ...style }}>{children}</div>
}
/** Text placed by its Figma baseline. */
function T(x: number, base: number, size: number, text: ReactNode, weight = 400, color = INK, style: Extra = {}) {
  return (
    <span key={`t${x}-${base}`} style={{ left: x, top: base - size * 1.005 - 0.01, fontSize: size, lineHeight: `${size * 1.3}px`, fontWeight: weight, color, ...style }}>
      {text}
    </span>
  )
}
const centered: Extra = { display: 'flex', alignItems: 'center', justifyContent: 'center' }
const pill = (x: number, y: number, w: number, h: number, label: string) =>
  B(x, y, w, h, { ...centered, background: 'var(--accent)', color: '#fff', borderRadius: 6, fontSize: 8.8, fontWeight: 600 }, label)
const tile = (x: number, y: number, w: number, h: number, children?: ReactNode) =>
  B(x, y, w, h, { ...centered, background: '#d0cecb', color: GREY }, children ?? <Icon name="Image" size={10} />)

function SitePreview({ name, username, photo }: { name: string; username: string; photo?: string }) {
  return (
    <div className="mock">
      {B(49, 140, 798, 44, { background: '#f1f0ec' })}
      {[68, 84, 100].map((x) => B(x - 4, 158, 8, 8, { background: '#d1d1d1', borderRadius: 4 }))}
      {B(112, 150, 134, 25, { background: '#fff', borderRadius: 13 })}
      {T(124, 166.4, 12, `creators.app/${username}`, 400, GREY, { fontFamily: 'Inter' })}

      {T(70, 205.8, 8.8, 'Home', 600)}
      {B(70, 210.4, 24.7, 1.1, { background: INK })}
      {T(112.3, 205.8, 8.8, 'Exclusive', 600, MUTED)}
      {T(705, 210.2, 8.8, 'Log In', 600)}
      {pill(743.4, 192.8, 45.4, 27.2, 'Join')}
      {B(797.3, 194, 19.8, 19.8, { ...centered, background: '#fafaf8', borderRadius: 10 }, <Icon name="PaperPlaneTilt" size={8} />)}
      {B(48, 224, 791, 1, { background: '#f0eeeb' })}
      {B(840, 189, 7, 51, { background: '#8a8a94', borderRadius: 4 })}

      {B(92, 251, 211, 220, { borderRadius: 13, backgroundImage: 'url(/assets/site-hero.jpg)', backgroundSize: 'cover', backgroundPosition: 'center' })}
      {B(92, 364, 211, 107, { background: 'linear-gradient(transparent, rgba(0,0,0,.34))', borderRadius: '0 0 13px 13px' })}
      {B(168.6, 442.4, 58, 58, { borderRadius: 29, border: '1.6px solid var(--accent)', backgroundImage: `url(${photo ?? '/assets/site-avatar.jpg'})`, backgroundSize: 'cover', backgroundPosition: '50% 20%' })}
      {T(158.4, 516.5, 12.1, name, 600)}
      {B(226.3, 507.6, 8, 8, {}, <Icon name="SealCheck" size={8} />)}
      {['Yoga teacher & wellness coach · slow living', 'advocate. Sharing what’s helping me build a life that', 'feels good, one mindful step at a time see more'].map((line, i) =>
        T(104, 536.2 + i * 10, 7.7, line, 400, MUTED, { width: 187, textAlign: 'center' }))}
      {pill(104, 566.3, 90.7, 27.2, 'Send Enquiry')}
      {B(200.4, 567, 90, 26, { ...centered, gap: 4, border: '1px solid #e2e0e6', borderRadius: 6, fontSize: 8.8, fontWeight: 600, background: '#fff' }, <>Connect <Icon name="CaretDown" size={5} /></>)}
      {B(92, 606.4, 211, 79, { background: '#f1f0ec', borderRadius: 9 })}
      {T(98.5, 623, 9.9, 'Highlights', 600)}
      {['Yoga', 'Recipes', 'Studio', 'Q&A', 'Travel', 'Tips'].map((label, i) => [
        B(98.5 + i * 37.4, 636, 33, 33, { borderRadius: 7, opacity: 0.4, backgroundImage: 'url(/assets/checker.png)' }),
        T(98.5 + i * 37.4, 677.6, 5.5, label, 500, MUTED, { width: 33, textAlign: 'center' }),
      ])}

      {B(315.5, 251, 27.5, 21, { ...centered, background: INK, color: '#fff', borderRadius: 10, fontSize: 7.7, fontWeight: 600 }, 'All')}
      {([[348.7, 71.4, 'Members Only'], [426.2, 41.2, 'Public']] as const).map(([x, w, l]) =>
        B(x, 251.3, w, 20.3, { ...centered, border: '1px solid #e2e0e6', borderRadius: 10, fontSize: 7.7, fontWeight: 600, color: MUTED }, l))}
      {T(315.5, 288, 8.2, 'Recent', 600)}
      {B(316.6, 302.5, 7, 7, {}, <Icon name="PushPin" size={7} />)}
      {T(325.4, 308, 7.1, 'Pinned', 600, GREY)}
      {T(353.4, 308.6, 7.1, '1h ago', 400, GREY)}
      {tile(315.5, 318, 175.2, 186.8)}
      {tile(492.4, 318, 62, 92.8)}
      {tile(556.1, 318, 62, 92.8)}
      {tile(492.4, 412.5, 62, 92.8)}
      {tile(556.1, 412.5, 62, 92.8, <span style={{ position: 'absolute', inset: 0, ...centered, background: 'rgba(0,0,0,.6)', color: '#fff', fontSize: 13, fontWeight: 600 }}>+3</span>)}
      {T(315.5, 520, 8.8, 'Sunday market haul + what’s in my studio bag this week', 500)}
      {B(315.5, 535, 302, 1, { background: '#f0eeeb' })}
      {T(315.5, 551.4, 7.1, '2h ago', 400, GREY)}
      {['Three things I wish someone told me before my first year of teaching', 'yoga: your body will not look like your students’ bodies, rest is a practice', 'not a reward, and the...'].map((l, i) =>
        T(315.5, 567.3 + i * 11, 8.8, l, 500))}
      {T(315.5, 603.6, 7.1, 'see more', 600)}
      {B(315.5, 618, 302, 1, { background: '#f0eeeb' })}
      {T(315.5, 634.3, 7.1, '5h ago', 400, GREY)}
      {tile(315.5, 641.6, 175.2, 186.8)}
      {tile(492.4, 641.6, 125.2, 92.8)}
      {tile(492.4, 736.1, 125.2, 92.3)}
      {T(315.5, 845.7, 8.8, 'Studio shoot', 500)}
      {B(315.5, 860.7, 302, 1, { background: '#f0eeeb' })}
      {T(315.5, 877.1, 7.1, '18h ago', 400, GREY)}

      {B(630.3, 251, 165, 154, { borderRadius: 13, overflow: 'hidden', background: 'linear-gradient(160deg, var(--accent), #24202f 75%)' },
        <span style={{ position: 'absolute', right: -44, top: -44, width: 121, height: 121, borderRadius: '50%', background: 'rgba(255,255,255,.08)' }} />)}
      {B(641.3, 262, 71.6, 13.5, { ...centered, borderRadius: 4, background: 'rgba(255,255,255,.16)', color: '#fff', fontSize: 6, fontWeight: 600 }, '● UPCOMING EVENT')}
      {T(641.3, 345.4, 11, 'Live Q&A: Building a', 600, '#fff')}
      {T(641.3, 359.4, 11, 'Slow Morning Routine', 600, '#fff')}
      {B(641.3, 374.6, 64.6, 19, { ...centered, borderRadius: 5, background: '#fff', fontSize: 7.1, fontWeight: 600 }, 'Set Reminder')}
      {B(704, 409.5, 8, 3, { background: '#353241', borderRadius: 2 })}
      {[715.4, 722].map((x) => B(x - 1.6, 409.3, 3.3, 3.3, { background: '#e2e0e6', borderRadius: 2 }))}
      {T(630.3, 436.3, 9.9, 'Subscriptions', 600)}
      {T(764.1, 435.3, 7.1, 'View all ›', 600, '#18171d')}
      {[[446.7, 'Community', '₹199', 'Community posts & Lives', 506.6], [552.7, 'Inner Circle', '₹599', 'Everything + 1:1 access', 609.8]].map(
        ([y, title, price, note, by]) => {
          const top = y as number
          return [
            B(630.5, top, 164, 98, { background: '#f1f0ec', border: '1px solid #e2e0e6', borderRadius: 9 }),
            T(641.8, top + 19.8, 8.8, title, 600),
            T(641.8, top + 37.3, 12.1, price, 600),
            T(673, top + 37, 7.1, '/mo', 400, GREY),
            T(641.8, top + 53, 7.1, note, 400, MUTED),
            pill(641.8, by as number, 141.7, 27.2, 'Subscribe'),
          ]
        })}
    </div>
  )
}

export function Website() {
  const navigate = useNavigate()
  const state = useLocation().state as { username?: string; photo?: string } | null
  const [color, setColor] = useState(COLORS[0][1])
  const [font, setFont] = useState(FONTS[0])

  return (
    <main className="site" style={{ '--accent': color } as CSSProperties}>
      <div className="site-inner">
        <h1>Here's your website</h1>
        <p className="lead">Preview and customize the look — you can always change this later.</p>

        <div className="browser" style={{ fontFamily: `'${font}', Geist, sans-serif` }}>
          <SitePreview name="Santosh" username={state?.username ?? 'santosh'} photo={state?.photo} />
        </div>

        <section className="panel custom">
          <h2>Make it yours</h2>
          <p className="p">Pick a look for your site. You can change this anytime.</p>
          <p className="l">Color</p>
          <div className="swatches">
            {COLORS.map(([label, value]) => (
              <button key={value} className={value === color ? 'on' : ''} aria-pressed={value === color} onClick={() => setColor(value)}>
                <i style={{ '--c': value } as CSSProperties} />{label}
              </button>
            ))}
          </div>
          <p className="l">Font</p>
          <div className="fonts">
            {FONTS.map((f) => (
              <button key={f} className={f === font ? 'on' : ''} aria-pressed={f === font} onClick={() => setFont(f)}>
                <b style={{ fontFamily: `'${f}'` }}>Aa</b>{f}
              </button>
            ))}
          </div>
        </section>

        <section className="panel perks">
          <div><Icon name="Image" size={15.4} />Post exclusive content for your subscribers</div>
          <div><Icon name="CreditCard" size={16.6} />Sell memberships &amp; one-off unlocks</div>
          <div><Icon name="LinkSimple" size={15.4} />Replace every other bio link with this one</div>
        </section>

        <div className="site-cta">
          <button className="primary" onClick={() => navigate('/bookings/intro')}>Complete Building the Website</button>
          <button className="secondary" onClick={() => navigate('/home')}>Skip to Dashboard</button>
        </div>
      </div>
    </main>
  )
}
