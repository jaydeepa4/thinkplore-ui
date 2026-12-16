import React, { useCallback, useEffect, useRef, useState } from 'react'
import { Bookmark, Compass, Search } from 'lucide-react'
import { request } from './api.js'
import { ActivityCard, CategoryCard } from './cards.jsx'
import { Button, ButtonLink } from './controls.jsx'
import { Feedback, InlineFeedback, LoadState } from './feedback.jsx'
import { ActiveChildSelect, ageLabels, matchesAgeBracket } from './Family.jsx'
import { activityPath, catalogPath, planPath } from './navigation.js'
import { Dialog, OverlayClose } from './overlays.jsx'
import './discovery.css'

const loadLiveFramework = () => request('/framework/')

export function useFramework(read = loadLiveFramework) {
  const [state, setState] = useState({ loading: true })
  const version = useRef(0)
  const reload = useCallback(async () => {
    const current = ++version.current
    setState({ loading: true })
    try {
      const data = await read()
      if (current === version.current) setState({ data })
    } catch (error) {
      if (current === version.current) setState({ error: error.message })
    }
  }, [read])
  useEffect(() => {
    void reload()
    return () => { ++version.current }
  }, [reload])
  return { ...state, reload }
}

export function ActivityGrid({ items, saved, onSave, savePending }) {
  return <div className="activity-grid">
    {items.map(activity => <ActivityCard
      key={activity.id} activity={activity} href={activityPath(activity.id)}
      saved={saved.includes(activity.id)} onSave={() => onSave(activity.id)} pending={savePending(activity.id)}
    />)}
  </div>
}

function SkillDiscovery({ framework, activities }) {
  const covered = new Set(activities.flatMap(activity => framework.data?.activityDomains[activity.id] ?? []))
  const domains = framework.data?.domains.filter(domain => covered.has(domain.id)) ?? []
  return <section className="wrap home-section" aria-labelledby="home-skills">
    <h2 id="home-skills">Explore by skill</h2>
    {framework.loading || framework.error
      ? <LoadState label="skill domains" loading={framework.loading} error={framework.error} onRetry={framework.reload}/>
      : domains.length ? <ul className="skill-discovery">
        {domains.map(domain => <li key={domain.id}>
          <ButtonLink variant="secondary" href={catalogPath + '?' + new URLSearchParams({ domain: domain.id })}>
            {domain.label}
          </ButtonLink>
        </li>)}
      </ul> : <p>Skill-based activities will appear here as the catalog grows.</p>}
  </section>
}

export function Home({
  user, family, framework, catalogData, catalogStatus, personalStatus, saved, onSave, savePending,
  entries, weekLabel, weeklyPlanEnabled, onCreateAccount,
}) {
  const { activities = [] } = catalogData ?? {}
  const child = family.activeChild
  const featured = activities.slice(0, 3)
  const recommended = child ? activities.filter(activity => matchesAgeBracket(activity, child.ageBracket)).slice(0, 3) : []
  const gridProps = { saved, onSave, savePending }

  return <>
    <section className="hero wrap">
      <div className="hero-copy">
        <h1>{user ? user.displayName ? <>Welcome, <em>{user.displayName}.</em></> : <>Make time <em>for play.</em></> : <>Think. Play.<br/><em>Explore.</em></>}</h1>
        <p>{user ? 'Find hands-on activities and come back to your favorites.' : 'Find simple, screen-free activities to help your child learn through play.'}</p>
        <div className="hero-actions">
          <ButtonLink href={catalogPath}>Explore activities</ButtonLink>
          {!user && <Button variant="secondary" onClick={onCreateAccount}>Create an account</Button>}
          {weeklyPlanEnabled && user && <ButtonLink variant="secondary" href={planPath}>View my plan</ButtonLink>}
        </div>
      </div>
      <div className="hero-visual">
        <img src={import.meta.env.BASE_URL + 'images/activity-0.webp'} alt="Hands folding colorful paper boats together"/>
        <span className="hero-sticker" aria-hidden="true"><Compass size={31}/></span>
      </div>
    </section>
    {user && <section className="wrap home-section" aria-labelledby="home-family">
      <div className="section-heading">
        <div>
          <h2 id="home-family">{child ? `Activities for ${child.nickname}` : 'Your family'}</h2>
          {child && <p>{ageLabels[child.ageBracket]}</p>}
        </div>
        <ButtonLink variant="text" href="/account">Manage child profiles</ButtonLink>
      </div>
      {family.loading ? <InlineFeedback variant="status">Loading child profiles…</InlineFeedback>
        : family.error ? <LoadState label="child profiles" error={family.error} onRetry={family.retry}/>
        : child ? <>
          <ActiveChildSelect family={family}/>
          {catalogStatus ?? (recommended.length ? <>
            <ActivityGrid items={recommended} {...gridProps}/>
            <ButtonLink variant="text" href={catalogPath}>See more for this age</ButtonLink>
          </> : <Feedback icon={Search} title="No activities in this age range yet">
            <ButtonLink variant="secondary" href={catalogPath + '?allAges=1'}>Browse all ages</ButtonLink>
          </Feedback>)}
        </> : <p>Add a child profile to see activities for their age range.</p>}
    </section>}
    {catalogStatus ? <section className="wrap home-section">{catalogStatus}</section> : <>
      {!child && <section className="wrap home-section" aria-labelledby="home-ages">
        <h2 id="home-ages">Explore by age</h2>
        <div className="age-grid home-discovery-grid">
          <CategoryCard href={catalogPath + '?bracket=3-6'} title={ageLabels['3-6']}
            description="Short, playful activities to try together."/>
          <CategoryCard href={catalogPath + '?bracket=6-9'} title={ageLabels['6-9']}
            description="Projects that invite thinking, planning, and experimenting." tone="teal"/>
        </div>
      </section>}
      <section className="wrap home-section" aria-labelledby="home-featured">
        <div className="section-heading">
          <h2 id="home-featured">Featured activities</h2>
          <ButtonLink variant="text" href={catalogPath + (child ? '?allAges=1' : '')}>View all activities</ButtonLink>
        </div>
        {featured.length ? <ActivityGrid items={featured} {...gridProps}/>
          : <Feedback title="No activities available yet" icon={Search}/>}
      </section>
      <SkillDiscovery framework={framework} activities={activities}/>
      {weeklyPlanEnabled && user && <section className="wrap home-section">
        <h2>Your weekly plan</h2>
        <p>{weekLabel} · {entries.filter(item => item.done).length} of {entries.length} activities complete</p>
        <ButtonLink variant="text" href={planPath}>Open my plan</ButtonLink>
      </section>}
      {user && <section className="wrap home-section" aria-labelledby="home-saved">
        <h2 id="home-saved">Saved activities</h2>
        <div className="home-discovery-grid">
          {personalStatus ?? (saved.length ? <ActivityGrid items={activities.filter(item => saved.includes(item.id))} {...gridProps}/>
            : <Feedback title="No saved activities yet" heading="h3" icon={Bookmark}
              description="Save activities you’d like to come back to.">
              <ButtonLink variant="secondary" href={catalogPath}>Browse activities</ButtonLink>
            </Feedback>)}
        </div>
      </section>}
    </>}
  </>
}

export function WelcomeDialog({ onClose, navigate }) {
  function go(path) {
    onClose()
    navigate(path)
  }
  return <Dialog labelledBy="welcome-title" describedBy="welcome-intro" onClose={onClose}>
    <div className="overlay-card action-inner">
      <OverlayClose label="Close welcome dialog" onClick={onClose}/>
      <h2 id="welcome-title">Welcome to Thinkplore</h2>
      <p id="welcome-intro">Add a child’s nickname and age range to find suitable activities, or start exploring now.</p>
      <Button onClick={() => go('/account')}>Set up a child profile</Button>
      <Button variant="secondary" onClick={() => go(catalogPath)}>Explore activities</Button>
      <p>Check your email for the verification link.</p>
    </div>
  </Dialog>
}
