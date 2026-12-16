import React, { useState } from 'react'
import { Bookmark, ChevronRight, Clock3, Sprout } from 'lucide-react'
import { IconButton } from './controls.jsx'
import { Badge } from './indicators.jsx'
import './cards.css'

export function ActivityImage({ activity, className = '' }) {
  const [failedImage, setFailedImage] = useState(null)
  const image = activity.image

  return <div className={`activity-image ${className}`.trim()}>
    {image != null && failedImage !== image ? (
      <img
        src={`${import.meta.env.BASE_URL}images/activity-${image}.webp`}
        alt=""
        onError={() => setFailedImage(image)}
        decoding="async"
      />
    ) : <Sprout size={60} strokeWidth={1.25} aria-hidden="true"/>}
  </div>
}

export function ActivityCard({ activity, href, saved = false, onSave, pending }) {
  const ages = activity.ages.map(age => age.replace('-', '–')).join(' / ')

  return <article className="activity-card">
    <a className="card-photo" href={href} aria-label={activity.title}>
      <ActivityImage activity={activity}/>
    </a>
    {onSave && <IconButton className="card-save" aria-pressed={saved} disabled={pending}
      aria-label={`${saved ? 'Unsave' : 'Save'} ${activity.title}`} onClick={onSave}>
      <Bookmark size={19} fill={saved ? 'currentColor' : 'none'} aria-hidden="true"/>
    </IconButton>}
    <div className="card-body">
      <div className="card-meta">
        {ages && <Badge tone="accent">{ages} years</Badge>}
        <Badge><Clock3 size={15} aria-hidden="true"/>{activity.minutes} min</Badge>
      </div>
      <h3><a href={href}>{activity.title}</a></h3>
      <p>{activity.description}</p>
    </div>
  </article>
}

export function CategoryCard({ href, title, description, tone = 'sunshine' }) {
  return <a className={`category-card category-card--${tone}`} href={href}>
    <div>
      <strong>{title}</strong>
      {description && <span>{description}</span>}
    </div>
    <ChevronRight size={23} aria-hidden="true"/>
  </a>
}
