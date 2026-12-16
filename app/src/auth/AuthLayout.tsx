import type { ReactNode } from 'react'
import './auth.css'

/** Blurred landing page that sits behind every auth card. */
export function AuthLayout({ children, blur = 'strong', className = '' }: { children: ReactNode; blur?: 'soft' | 'strong'; className?: string }) {
  return (
    <main className={`auth ${className}`}>
      <div className={`auth-bg ${blur}`}>
        <img src="/assets/landing-bg.png" alt="" />
      </div>
      {children}
    </main>
  )
}
