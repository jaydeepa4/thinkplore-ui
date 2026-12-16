import React, { useId } from 'react'
import './indicators.css'

export function Badge({ tone = 'neutral', className = '', ...props }) {
  return <span {...props} className={`badge badge--${tone} ${className}`.trim()} />
}

export function Progress({ label, value, total, className = '' }) {
  const id = useId()
  return <div className={`progress-summary ${className}`.trim()}>
    <div className="progress-summary-label">
      <strong id={id}>{label}</strong>
      <span>{value} of {total} completed</span>
    </div>
    {total > 0 && <progress className="progress-bar" value={value} max={total} aria-labelledby={id}/>}
  </div>
}
