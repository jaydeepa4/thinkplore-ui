import React, { useId, useRef, useState } from 'react'
import { ArrowRight, Compass, LoaderCircle } from 'lucide-react'
import { Button, Input } from './controls.jsx'
import { InlineFeedback } from './feedback.jsx'
import { Dialog, OverlayClose } from './overlays.jsx'
import './auth-dialog.css'

export default function AuthDialog({ initialMode, onClose, onAuthenticate }) {
  const [mode, setMode] = useState(initialMode)
  const [error, setError] = useState(null)
  const [submitting, setSubmitting] = useState(false)
  const pending = useRef(false)
  const usernameRef = useRef(null)
  const id = useId()
  const registering = mode === 'register'
  const fields = error?.fields ?? {}
  const hasFieldError = Boolean(fields.username || fields.password || (registering && fields.email))

  function dismiss() {
    if (!pending.current) onClose()
  }

  function switchMode() {
    setError(null)
    setMode(registering ? 'login' : 'register')
    usernameRef.current.focus()
  }

  async function submit(event) {
    event.preventDefault()
    if (pending.current) return
    const values = new FormData(event.currentTarget)
    const credentials = { username: values.get('username').trim(), password: values.get('password') }
    if (registering) credentials.email = values.get('email').trim()

    pending.current = true
    setSubmitting(true)
    setError(null)
    try {
      await onAuthenticate(mode, credentials)
    } catch (failure) {
      setError(failure instanceof Error ? failure : new Error('Please try again.'))
    } finally {
      pending.current = false
      setSubmitting(false)
    }
  }

  return <Dialog labelledBy={id + '-title'} describedBy={id + '-intro'}
    initialFocus={usernameRef} onClose={dismiss} dismissible={!submitting} className="auth-dialog">
    <div className="overlay-card">
      <OverlayClose label="Close sign-in dialog" onClick={dismiss} disabled={submitting}/>
      <span className="auth-dialog-mark" aria-hidden="true"><Compass size={27} strokeWidth={2.1} /></span>
      <h2 id={id + '-title'}>{registering ? 'Create your account' : 'Sign in to Thinkplore'}</h2>
      <p id={id + '-intro'} className="auth-dialog-intro">Save activities you want to try and come back to them any time.</p>

      <form className="auth-dialog-form" onSubmit={submit} aria-busy={submitting}>
        {error && !hasFieldError && <InlineFeedback className="auth-dialog-form-error">{error.message}</InlineFeedback>}
        <div className="auth-dialog-field">
          <label htmlFor={id + '-username'}>Username</label>
          <Input
            ref={usernameRef}
            id={id + '-username'}
            name="username"
            autoComplete="username"
            autoCapitalize="none"
            spellCheck={false}
            maxLength={150}
            required
            aria-invalid={Boolean(fields.username)}
            aria-describedby={fields.username ? id + '-username-error' : undefined}
          />
          {fields.username && <InlineFeedback id={id + '-username-error'}>{fields.username}</InlineFeedback>}
        </div>
        {registering && <div className="auth-dialog-field">
          <label htmlFor={id + '-email'}>Email address</label>
          <Input
            id={id + '-email'}
            name="email"
            type="email"
            autoComplete="email"
            required
            aria-invalid={Boolean(fields.email)}
            aria-describedby={fields.email ? id + '-email-error' : undefined}
          />
          {fields.email && <InlineFeedback id={id + '-email-error'}>{fields.email}</InlineFeedback>}
        </div>}
        <div className="auth-dialog-field">
          <label htmlFor={id + '-password'}>Password</label>
          <Input
            key={mode}
            id={id + '-password'}
            name="password"
            type="password"
            autoComplete={registering ? 'new-password' : 'current-password'}
            minLength={registering ? 8 : undefined}
            required
            aria-invalid={Boolean(fields.password)}
            aria-describedby={fields.password ? id + '-password-error' : registering ? id + '-password-hint' : undefined}
          />
          {fields.password
            ? <InlineFeedback id={id + '-password-error'}>{fields.password}</InlineFeedback>
            : registering && <p className="auth-dialog-hint" id={id + '-password-hint'}>Use at least 8 characters.</p>}
        </div>
        <Button type="submit" className="auth-dialog-submit" pending={submitting}>
          {submitting
            ? <><LoaderCircle className="auth-dialog-spinner" size={17} aria-hidden="true" /> {registering ? 'Creating account…' : 'Signing in…'}</>
            : <>{registering ? 'Create account' : 'Sign in'} <ArrowRight size={17} aria-hidden="true" /></>}
        </Button>
      </form>

      <p className="auth-dialog-switch">
        {registering ? 'Already have an account?' : 'New to Thinkplore?'}{' '}
        <Button variant="text" onClick={switchMode} disabled={submitting}>
          {registering ? 'Sign in' : 'Create an account'}
        </Button>
      </p>
    </div>
  </Dialog>
}
