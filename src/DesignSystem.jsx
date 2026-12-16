import React, { useEffect, useState } from 'react'
import { Bookmark, Search } from 'lucide-react'
import { Button, Checkbox, IconButton, Input, Select } from './controls.jsx'
import { ActivityCard, CategoryCard } from './cards.jsx'
import { Feedback, InlineFeedback, LoadState, Toast } from './feedback.jsx'
import { Badge, Progress } from './indicators.jsx'
import { Dialog, OverlayClose } from './overlays.jsx'
import Filters from './Filters.jsx'
import { fixtureCatalog } from './catalogFixture.js'
import './design-system.css'

export default function DesignSystem() {
  const [bookmarked, setBookmarked] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [catalog, setCatalog] = useState(null)
  const [notice, setNotice] = useState(null)
  const [overlay, setOverlay] = useState(null)
  const [filters, setFilters] = useState({})
  const [retryRecovered, setRetryRecovered] = useState(false)
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    void fixtureCatalog.load().then(setCatalog)
  }, [])

  const activity = catalog?.activities[0]
  const age = catalog?.ages[0]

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
        <InlineFeedback id="example-email-error">Enter a valid email address.</InlineFeedback>
        <label htmlFor="example-disabled">Disabled field</label>
        <Input id="example-disabled" value="Unavailable" disabled />
      </div>
    </section>
    <section aria-labelledby="design-cards">
      <h2 id="design-cards">Cards and indicators</h2>
      <div className="design-grid">
        {activity && <ActivityCard activity={activity} href={`/learning/activities/${activity.id}`} saved={saved}
          onSave={() => setSaved(current => !current)}/>}
        {age && <CategoryCard href={`/learning/ages/${age.id}`} title={age.label} description={age.description} tone="sky"/>}
      </div>
      <div className="design-actions">
        <Badge>15 min</Badge><Badge tone="accent">Hands-on</Badge><Badge tone="warning">Some selected</Badge>
      </div>
      <Progress label="Weekly progress" value={2} total={3}/>
    </section>
    <section aria-labelledby="design-overlays">
      <h2 id="design-overlays">Dialog and filter drawer</h2>
      <div className="design-actions">
        <Button onClick={() => setOverlay('dialog')} aria-haspopup="dialog">Open dialog</Button>
        <Button variant="secondary" onClick={() => setOverlay('filters')} disabled={!catalog} aria-haspopup="dialog">Open filters</Button>
      </div>
      {overlay === 'dialog' && <Dialog labelledBy="example-dialog" describedBy="example-dialog-description" onClose={() => setOverlay(null)}>
        <div className="overlay-card design-dialog">
          <OverlayClose onClick={() => setOverlay(null)}/>
          <h2 id="example-dialog">Save this activity?</h2>
          <p id="example-dialog-description">Keep the activity in your saved list.</p>
          <Button onClick={() => { setSaved(true); setOverlay(null); setNotice({ message: 'Activity saved.' }) }}>Save activity</Button>
        </div>
      </Dialog>}
      {overlay === 'filters' && <Filters dimensions={catalog.dimensions} taxonomy={catalog.taxonomy} applied={filters}
        onClose={() => setOverlay(null)} onApply={next => {
          setFilters(next)
          setOverlay(null)
          setNotice({ message: 'Filters applied.' })
        }}/>}
    </section>
    <section aria-labelledby="design-feedback">
      <h2 id="design-feedback">Feedback</h2>
      <LoadState loading label="activities"/>
      <Feedback icon={Search} title="No activities found" heading="h3" description="Try a different search or clear your filters."/>
      {retryRecovered ? <Feedback title="Activities loaded" heading="h3">
        <InlineFeedback variant="status">The retry succeeded.</InlineFeedback>
        <Button variant="secondary" onClick={() => setRetryRecovered(false)}>Reset example</Button>
      </Feedback> : <LoadState error="The catalog is temporarily unavailable." label="activities" onRetry={() => setRetryRecovered(true)}/>}
      <div className="design-actions">
        <Button variant="secondary" onClick={() => setNotice({ message: 'Activity saved.' })}>Show success</Button>
        <Button variant="outline" onClick={() => setNotice({ message: 'Couldn’t save the activity.', error: true })}>Show error</Button>
      </div>
    </section>
    <Toast notice={notice} onDismiss={() => setNotice(null)}/>
  </main>
}
