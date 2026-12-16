import React, { useState } from 'react'
import { Bookmark } from 'lucide-react'
import { Button, Checkbox, IconButton, Input, Select } from './controls.jsx'
import './design-system.css'

export default function DesignSystem() {
  const [bookmarked, setBookmarked] = useState(false)
  const [submitted, setSubmitted] = useState(false)

  return <main className="wrap design-system">
    <h1>Thinkplore design system</h1>
    <section aria-labelledby="design-type">
      <h2 id="design-type">Typography and color</h2>
      <p className="design-display">Think. Play. Explore.</p>
      <p>Find an activity and learn through play.</p>
      <p className="design-muted">Ages 3–6 years · 15 minutes</p>
      <ul className="design-swatches">
        <li className="design-surface">Surface</li>
        <li className="design-action">Primary action</li>
        <li className="design-error">Error</li>
      </ul>
    </section>
    <section aria-labelledby="design-buttons">
      <h2 id="design-buttons">Buttons</h2>
      <div className="design-actions">
        <Button>Primary</Button>
        <Button variant="secondary">Secondary</Button>
        <Button variant="outline">Outline</Button>
        <Button variant="text">Text</Button>
        <Button variant="destructive">Destructive</Button>
        <Button disabled>Disabled</Button>
        <Button pending>Saving…</Button>
        <IconButton aria-label="Bookmark example" aria-pressed={bookmarked} onClick={() => setBookmarked(!bookmarked)}>
          <Bookmark size={20} fill={bookmarked ? 'currentColor' : 'none'} aria-hidden="true" />
        </IconButton>
      </div>
    </section>
    <section aria-labelledby="design-fields">
      <h2 id="design-fields">Form controls</h2>
      <form className="design-form" onSubmit={event => { event.preventDefault(); setSubmitted(true) }}>
        <label htmlFor="example-name">Child nickname</label>
        <Input id="example-name" placeholder="Enter nickname" required />
        <label htmlFor="example-age">Age range</label>
        <Select id="example-age" defaultValue="3-6">
          <option value="3-6">3–6 years</option>
          <option value="6-9">6–9 years</option>
        </Select>
        <label className="design-checkbox"><Checkbox /> Include activities with household materials</label>
        <Button type="submit" variant="secondary">Submit example</Button>
        <p role="status">{submitted ? 'Example submitted.' : ''}</p>
      </form>
      <div className="design-form">
        <label htmlFor="example-email">Email address</label>
        <Input id="example-email" type="email" defaultValue="example" aria-invalid="true" aria-describedby="example-email-error" />
        <p id="example-email-error" className="design-error-text">Enter a valid email address.</p>
        <label htmlFor="example-disabled">Disabled field</label>
        <Input id="example-disabled" value="Unavailable" disabled />
      </div>
    </section>
  </main>
}
