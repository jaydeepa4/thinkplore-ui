import React, { useLayoutEffect, useRef } from 'react'
import { X } from 'lucide-react'
import { IconButton } from './controls.jsx'
import './overlays.css'

export function Dialog({
  labelledBy, describedBy, initialFocus, onClose, dismissible = true, className = '',
  placement = 'modal', children,
}) {
  const dialogRef = useRef(null)
  const pointerStartedOutside = useRef(false)

  useLayoutEffect(() => {
    const dialog = dialogRef.current
    const opener = document.activeElement
    const scroller = document.scrollingElement
    const previousOverflow = scroller?.style.overflow

    dialog.showModal()
    const focusTarget = initialFocus?.current ?? dialog.querySelector('[data-overlay-close]')
    focusTarget?.focus({ preventScroll: true })
    if (scroller) scroller.style.overflow = 'hidden'

    return () => {
      dialog.close()
      if (scroller) scroller.style.overflow = previousOverflow
      if (opener instanceof HTMLElement && opener.isConnected && !opener.matches(':disabled')) {
        opener.focus({ preventScroll: true })
      }
    }
  }, [initialFocus])

  return <dialog
    ref={dialogRef}
    className={`overlay overlay--${placement} ${className}`.trim()}
    aria-labelledby={labelledBy}
    aria-describedby={describedBy}
    onCancel={event => { event.preventDefault(); if (dismissible) onClose() }}
    onPointerDown={event => {
      const { left, right, top, bottom } = event.currentTarget.getBoundingClientRect()
      pointerStartedOutside.current = event.target === event.currentTarget &&
        (event.clientX < left || event.clientX > right || event.clientY < top || event.clientY > bottom)
    }}
    onClick={event => {
      const dismiss = dismissible && pointerStartedOutside.current && event.target === event.currentTarget
      pointerStartedOutside.current = false
      if (dismiss) onClose()
    }}
  >
    {children}
  </dialog>
}

export function Drawer(props) {
  return <Dialog {...props} placement="drawer"/>
}

export function OverlayClose({ label = 'Close dialog', ...props }) {
  return <IconButton {...props} aria-label={label} data-overlay-close="">
    <X size={21} aria-hidden="true"/>
  </IconButton>
}
