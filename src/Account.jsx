import React, { useRef, useState } from 'react'
import { Button, ButtonLink, Input } from './controls.jsx'
import { InlineFeedback } from './feedback.jsx'
import './account.css'

function AccountForm({ onSubmit, label, children, onDone }) {
  const pending = useRef(false)
  const [state, setState] = useState({})
  async function submit(event) {
    event.preventDefault()
    if (pending.current) return
    const form = event.currentTarget
    const values = Object.fromEntries(new FormData(form))
    pending.current = true
    setState({ pending: true })
    try {
      const message = await onSubmit(values)
      form.querySelectorAll('input[type="password"]').forEach(input => { input.value = '' })
      setState({ message })
      onDone?.()
    } catch (error) {
      setState({ error: error.message })
    } finally {
      pending.current = false
    }
  }
  return <form className="account-form" onSubmit={submit} aria-busy={state.pending}>
    {children}
    <Button type="submit" pending={state.pending}>{label}</Button>
    {state.error && <InlineFeedback>{state.error}</InlineFeedback>}
    {state.message && <InlineFeedback variant="status">{state.message}</InlineFeedback>}
  </form>
}

function AccountField({ label, name, ...props }) {
  const id = React.useId()
  return <label htmlFor={id}>{label}<Input id={id} name={name} {...props}/></label>
}

export function AccountPage({ user, onSignIn, requestAccount, children }) {
  if (!user) return <section className="wrap account-page">
    <h1>Your account</h1><p>Sign in to manage your Thinkplore account.</p><Button onClick={onSignIn}>Sign in</Button>
  </section>
  return <section className="wrap account-page">
    <h1>Your account</h1>
    <section className="account-panel">
      <h2>Account information</h2>
      <AccountForm label="Save changes" onSubmit={async values => {
        const { currentPassword, ...fields } = values
        if (currentPassword) fields.currentPassword = currentPassword
        await requestAccount('/account/', { method: 'PATCH', body: fields })
        return 'Account information saved.'
      }}>
        <AccountField label="Display name" name="displayName" defaultValue={user.displayName} maxLength={150}/>
        <AccountField label="Email address" name="email" type="email" defaultValue={user.email} autoComplete="email" required/>
        <AccountField label="Current password (required to change email)" name="currentPassword" type="password" autoComplete="current-password"/>
      </AccountForm>
      <p>{user.emailVerified ? 'Email verified' : 'Email verification pending'}</p>
      {!user.emailVerified && user.email && <AccountForm label="Send verification link" onSubmit={async () =>
        (await requestAccount('/auth/verification/request/', { method: 'POST', body: {} })).detail
      }/>}
    </section>
    {children}
    <section className="account-panel">
      <h2>Account deletion</h2>
      {user.deletionRequested ? <InlineFeedback variant="status">Your deletion request has been received.</InlineFeedback>
        : <AccountForm label="Request account deletion" onSubmit={async () => {
          await requestAccount('/account/deletion/', { method: 'POST', body: {} })
          return 'Your deletion request has been received.'
        }}>
          <label><input type="checkbox" required/> I want to request deletion of my account.</label>
        </AccountForm>}
    </section>
  </section>
}

export function AccountLinkPage({ path, search, requestAccount }) {
  const params = new URLSearchParams(search)
  const token = params.get('token')
  const verifying = path === '/account/verify'
  const [completed, setCompleted] = useState(false)
  const signedLink = verifying || Boolean(token)
  const title = verifying ? 'Verify your email' : token ? 'Choose a new password' : 'Reset your password'

  async function submit(values) {
    const endpoint = verifying ? '/auth/verification/confirm/'
      : token ? '/auth/password/confirm/' : '/auth/password/request/'
    const body = verifying ? { token } : token ? { ...values, token, uid: params.get('uid') } : values
    const result = await requestAccount(endpoint, { method: 'POST', body })
    if (signedLink) setCompleted(true)
    return result.detail
  }

  return <section className="wrap account-page">
    <h1>{title}</h1>
    {verifying && !token ? <InlineFeedback>This verification link is incomplete.</InlineFeedback>
      : completed ? <InlineFeedback variant="status">{verifying ? 'Email verified.' : 'Password updated. You can sign in now.'}</InlineFeedback>
      : <AccountForm label={verifying ? 'Verify email' : token ? 'Update password' : 'Send reset link'} onSubmit={submit}>
        {!verifying && (token
          ? <AccountField label="New password" name="password" type="password" autoComplete="new-password" minLength={8} required/>
          : <AccountField label="Email address" name="email" type="email" autoComplete="email" required/>)}
      </AccountForm>}
    <ButtonLink href="/" variant="secondary">Back to Home</ButtonLink>
  </section>
}
