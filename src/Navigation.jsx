import React from 'react'
import { BookOpen, CalendarDays, Compass, House } from 'lucide-react'
import { Button } from './controls.jsx'
import { catalogPath, planPath } from './navigation.js'

export function Brand() {
  return <a href="/" className="brand" aria-label="Thinkplore Home">
    <span className="brand-mark"><Compass size={25} strokeWidth={2.2} aria-hidden="true"/></span>
    think<span className="brand-end">plore</span><span className="brand-dot">.</span>
  </a>
}

export function Navigation({ path, weeklyPlanEnabled, user, sessionLoading, sessionError, onSignIn, onSignOut, onRetry, signingOut }) {
  const learningCurrent = path === catalogPath ? 'page' : path.startsWith('/learning/') ? 'location' : undefined

  return <header className="site-header">
    <div className="wrap nav-shell">
      <Brand/>
      <nav className="main-nav" aria-label="Main navigation">
        <a href="/" aria-current={path === '/' ? 'page' : undefined}><House size={21} aria-hidden="true"/>Home</a>
        <a href={catalogPath} aria-current={learningCurrent}><BookOpen size={21} aria-hidden="true"/>Learning</a>
      </nav>
      <div className="account-nav">
        {weeklyPlanEnabled && <a className="plan-link" href={planPath} aria-label="My Learning Plan" aria-current={path === planPath ? 'page' : undefined}>
          <CalendarDays size={18} aria-hidden="true"/><span>My Plan</span>
        </a>}
        {user ? <>
          <a className="account-link" href="/account" aria-current={path === '/account' ? 'page' : undefined}>Account</a>
          <Button variant="secondary" className="account-button" onClick={onSignOut} pending={signingOut}>{signingOut ? 'Signing out…' : 'Sign out'}</Button>
        </> : sessionLoading ? <span className="account-status" role="status">Checking account…</span>
          : sessionError ? <Button variant="secondary" className="account-button" onClick={onRetry}>Retry account</Button>
          : <Button variant="secondary" className="account-button" onClick={onSignIn}>Sign in</Button>}
      </div>
    </div>
  </header>
}
