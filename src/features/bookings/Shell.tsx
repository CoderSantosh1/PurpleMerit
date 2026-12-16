import { useEffect, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { Icon, type IconName } from '../../components/Icon'
import './bookings.css'

type Item = [label: string, icon: IconName, to: string, count?: number]
const NAV: [string, Item[]][] = [
  ['OVERVIEW', [['Home', 'House', '/home'], ['Bookings', 'Calendar', '/bookings'], ['Messages', 'ChatCircleDots', '#'], ['Analytics', 'ChartBar', '#']]],
  ['MAIN', [['Brands & Work', 'Handshake', '#', 3], ['DM Automation', 'Lightning', '#'], ['Scheduling Posts', 'Images', '#']]],
  ['MORE', [['Wallet & Earnings', 'Wallet', '#'], ['Learn & Earn', 'BookOpen', '#']]],
]

export function Shell({ children, plain, onNavigate }: { children: ReactNode; plain?: boolean; onNavigate?: (to: string) => boolean }) {
  return (
    <div className={`shell ${plain ? 'plain' : ''}`}>
      <aside className="side">
        <div className="logo"><i />Creators.app</div>
        <h6 className="first">YOUR WEBSITE</h6>
        <Link to="/website" className="site-pill">
          <span className="who">S</span>creators.app/santosh<Icon name="CaretDown" size={11} />
        </Link>
        <nav aria-label="Main">
          {NAV.map(([heading, items]) => [
            <h6 key={heading}>{heading}</h6>,
            ...items.map(([label, icon, to, count]) => (
              <Link key={label} to={to === '#' ? '.' : to} className={label === 'Bookings' ? 'on' : ''}
                onClick={(e) => { if (to === '#' || onNavigate?.(to)) e.preventDefault() }}>
                <span className="ico"><Icon name={icon} /></span>{label}
                {count && <span className="count">{count}</span>}
              </Link>
            )),
          ])}
        </nav>
        <div className="account">
          <span className="who">KD</span>
          <span><b>Karina Dang</b><small>karinadang.design@gmail.com</small></span>
          <span className="carets"><Icon name="CaretDown" size={11} /><Icon name="CaretDown" size={11} /></span>
        </div>
      </aside>
      <main className="main">{children}</main>
    </div>
  )
}

/** Backdrop for drawers and dialogs: closes on Escape or an outside click. */
export function Overlay({ children, onClose, light }: { children: ReactNode; onClose: () => void; light?: boolean }) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])
  return (
    <div className={`scrim ${light ? 'light' : ''}`} onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      {children}
    </div>
  )
}
