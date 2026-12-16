import React from 'react'
import { CircleAlert, LoaderCircle, X } from 'lucide-react'
import { Button, IconButton } from './controls.jsx'
import './feedback.css'

export function errorMessage(error, fallback) {
  return error?.message || (typeof error === 'string' && error) || fallback
}

export function InlineFeedback({ variant = 'error', className = '', ...props }) {
  return <p {...props} role={variant === 'error' ? 'alert' : 'status'}
    className={`inline-feedback inline-feedback--${variant} ${className}`.trim()} />
}

export function Feedback({ title, description, icon: Icon, heading: Heading = 'h2', className = '', children }) {
  return <div className={`feedback ${className}`.trim()}>
    {Icon && <Icon className="feedback-icon" size={28} aria-hidden="true"/>}
    {title && <Heading>{title}</Heading>}
    {description && <p>{description}</p>}
    {children && <div className="feedback-actions">{children}</div>}
  </div>
}

export function LoadState({ loading, error, label, onRetry }) {
  if (error) {
    return <Feedback title={`Couldn’t load ${label}`} icon={CircleAlert} className="feedback--error">
      <InlineFeedback>{errorMessage(error, 'Try again in a moment.')}</InlineFeedback>
      {onRetry && <Button variant="secondary" onClick={onRetry}>Try again</Button>}
    </Feedback>
  }

  if (loading) {
    return <Feedback icon={LoaderCircle} className="feedback--loading">
      <InlineFeedback variant="status">Loading {label}…</InlineFeedback>
    </Feedback>
  }

  return null
}

export function Toast({ notice, onDismiss }) {
  return <>
    <span className="visually-hidden" role="status" aria-atomic="true">{!notice?.error && notice?.message}</span>
    <span className="visually-hidden" role="alert" aria-atomic="true">{notice?.error && notice.message}</span>
    {notice && <div className={`toast${notice.error ? ' toast-error' : ''}`}>
      <span aria-hidden="true">{notice.message}</span>
      <IconButton aria-label="Dismiss message" onClick={onDismiss}><X size={16} aria-hidden="true"/></IconButton>
    </div>}
  </>
}
