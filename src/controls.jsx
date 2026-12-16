import React from 'react'
import './controls.css'

function classes(base, extra) {
  return extra ? base + ' ' + extra : base
}

export function Button({ variant = 'primary', type = 'button', className, disabled, pending = false, ...props }) {
  return <button {...props} type={type} className={classes('button ' + variant, className)}
    disabled={disabled || pending} aria-busy={pending || undefined} />
}

export function ButtonLink({ variant = 'primary', className, ...props }) {
  return <a {...props} className={classes('button ' + variant, className)} />
}

export function IconButton({ className, disabled, pending = false, ...props }) {
  return <button {...props} type="button" className={classes('icon-button', className)}
    disabled={disabled || pending} aria-busy={pending || undefined} />
}

export function Input({ className, ...props }) {
  return <input {...props} className={classes('field-control', className)} />
}

export function Select({ className, ...props }) {
  return <select {...props} className={classes('field-control', className)} />
}

export function Checkbox({ className, ...props }) {
  return <input {...props} type="checkbox" className={classes('checkbox-control', className)} />
}
