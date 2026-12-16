import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { Bookmark, ChevronRight, Clock3, Compass, Search, SlidersHorizontal, Sparkles, X } from 'lucide-react'
import '@fontsource/sora/latin-600.css'
import '@fontsource/sora/latin-700.css'
import '@fontsource/dm-sans/latin-400.css'
import '@fontsource/dm-sans/latin-500.css'
import '@fontsource/dm-sans/latin-600.css'
import '@fontsource/dm-sans/latin-700.css'
import { createCatalogFilters, readCatalogSearch, writeCatalogSearch } from './data.js'
import { Brand, Navigation } from './Navigation.jsx'
import { activityPath, agePath, catalogPath, planPath, useNavigation } from './navigation.js'
import Filters from './Filters.jsx'
import { ActivityImage, Detail, Plan, weekdays } from './ActivityAndPlan.jsx'
import AuthDialog from './AuthDialog.jsx'
import { formatWeek, useThinkplore } from './useThinkplore.js'
import { Button, ButtonLink, IconButton, Input, Select } from './controls.jsx'
import './styles.css'

const catalogSource = import.meta.env.DEV && import.meta.env.VITE_CATALOG_SOURCE === 'fixture'
  ? { load: async () => (await import('./catalogFixture.js')).fixtureCatalog.load() }
  : undefined

const weeklyPlanEnabled = import.meta.env.VITE_ENABLE_WEEKLY_PLAN === 'true'
const imageBase = import.meta.env.BASE_URL + 'images/'

function ActivityCard({ activity, saved, onSave, pending }) {
  return <article className="activity-card">
    <a className="card-photo" href={activityPath(activity.id)} aria-label={activity.title}><ActivityImage activity={activity}/></a>
    <IconButton className={saved ? 'card-save saved' : 'card-save'} aria-pressed={saved} disabled={pending} aria-label={saved ? 'Unsave ' + activity.title : 'Save ' + activity.title} onClick={() => onSave(activity.id)}><Bookmark size={19} fill={saved ? 'currentColor' : 'none'}/></IconButton>
    <div className="card-body">
      <div className="card-meta"><span>{activity.ages.map(age => age.replace('-', '–')).join(' / ')} years</span><span><Clock3 size={15}/> {activity.minutes} min</span></div>
      <h3><a href={activityPath(activity.id)}>{activity.title}</a></h3>
      <p>{activity.description}</p>
    </div>
  </article>
}

function ActivityGrid({ items, saved, onSave, savePending }) {
  return <div className="activity-grid">{items.map(activity => <ActivityCard key={activity.id} activity={activity} saved={saved.includes(activity.id)} onSave={onSave} pending={savePending(activity.id)}/>)}</div>
}

function Home({ profile, catalogData, catalogStatus, personalStatus, saved, onSave, savePending, entries, weekLabel }) {
  const guest = profile === 'guest'
  const { activities = [], ages = [] } = catalogData ?? {}
  const featured = activities.slice(0, 3)
  return <>
    <section className="hero wrap">
      <div className="hero-copy">
        <div className="eyebrow"><Sparkles size={16}/> {guest ? 'SCREEN-FREE LEARNING THROUGH PLAY' : profile === 'active' ? 'YOUR THINKPLORE HOME' : 'WELCOME TO THINKPLORE'}</div>
        <h1>{guest ? <>Think. Play.<br/><em>Explore.</em></> : profile === 'active' ? <>Make time<br/> <em>for play.</em></> : <>Small moments.<br/><em>Big discoveries.</em></>}</h1>
        <p>{guest ? 'Simple, hands-on activities for curious kids and the grown-ups who guide them.' : profile === 'active' ? 'Pick up where you left off or find something new to do together.' : 'Find an activity for your child’s age and save favorites to come back to.'}</p>
        <div className="hero-actions"><ButtonLink variant="primary" href={catalogPath}>Explore activities</ButtonLink>{weeklyPlanEnabled && !guest && <ButtonLink variant="secondary" href={planPath}>View my plan</ButtonLink>}</div>
      </div>
      <div className="hero-visual"><img src={imageBase + 'activity-0.webp'} alt="Hands folding colorful paper boats together"/><span className="hero-sticker" aria-hidden="true"><Compass size={31}/></span></div>
    </section>
    {catalogStatus ? <section className="wrap home-section">{catalogStatus}</section> : <>
      <section className="wrap home-section">
        <div className="section-heading"><div><h2>Find their next adventure</h2><p>Start with your child’s age.</p></div></div>
        <div className="age-grid">{ages.map((age, index) => <a className={'age-tile age-' + index} key={age.id} href={agePath(age.id)}><div><strong>{age.label}</strong><span>{['Playful first discoveries', 'Build, imagine and explore', 'Creative challenges'][index]}</span></div><ChevronRight size={23}/></a>)}</div>
      </section>
      {weeklyPlanEnabled && profile === 'active' && !personalStatus && <section className="wrap home-section">
        <div className="section-heading"><div><h2>Your weekly plan</h2><p>{weekLabel} · {entries.filter(item => item.done).length} of {entries.length} activities complete</p></div><a className="text-link" href={planPath}>Open my plan <ChevronRight size={17}/></a></div>
      </section>}
      <section className="wrap home-section">
        <div className="section-heading"><div><h2>{guest ? 'A few ideas to get you started' : 'Saved activities'}</h2></div>{guest && <a className="text-link" href={catalogPath}>View all <ChevronRight size={17}/></a>}</div>
        {personalStatus && !guest ? personalStatus : guest || saved.length ? (
          <ActivityGrid items={guest ? featured : activities.filter(item => saved.includes(item.id))} saved={saved} onSave={onSave} savePending={savePending}/>
        ) : <div className="empty"><Bookmark/><h3>No saved activities yet</h3><p>Save activities you’d like to come back to.</p><ButtonLink variant="secondary" href={catalogPath}>Browse activities</ButtonLink></div>}
      </section>
    </>}
  </>
}

function Catalog({ age, path, search, navigate, catalogData, saved, onSave, savePending }) {
  const [open, setOpen] = useState(false)
  const editingSearch = useRef(false)
  const { dimensions, taxonomy, activities } = catalogData
  const { query, filters } = useMemo(() => readCatalogSearch(search, catalogData), [search, catalogData])
  const { getChips, matches, removeChip } = useMemo(() => createCatalogFilters(catalogData), [catalogData])
  const chips = getChips(filters)
  const items = activities.filter(activity => (!age || activity.ages.includes(age.id)) && matches(activity, filters, query))

  useEffect(() => {
    function resetDraft() {
      editingSearch.current = false
      setOpen(false)
    }
    window.addEventListener('popstate', resetDraft)
    return () => window.removeEventListener('popstate', resetDraft)
  }, [])

  function changeSearch(value) {
    if (navigate(path + writeCatalogSearch(value, filters), { replace: editingSearch.current })) {
      editingSearch.current = true
    }
  }

  function applyFilters(nextFilters) {
    editingSearch.current = false
    navigate(path + writeCatalogSearch(query, nextFilters))
  }
  return <>
    <section className={'catalog-banner ' + (age ? 'age-banner' : '')}>
      <div className="wrap">
        <div className="eyebrow"><Compass size={16}/> {age ? 'LEARNING / ' + age.label.toUpperCase() : 'THINKPLORE LEARNING'}</div>
        <h1>{age ? age.title : 'Explore activities'}</h1>
        <p>{age ? age.description : 'Find screen-free games, creative projects and hands-on activities to try with your child.'}</p>
        {age && <a className="text-link" href={catalogPath}>Browse all ages <ChevronRight size={17}/></a>}
      </div>
    </section>
    <section className="wrap catalog-section" aria-label="Activity catalog">
      <div className="catalog-controls">
        <label className="search-field"><Search size={21} aria-hidden="true"/><Input className="field-control--inline" type="search" aria-label="Search activities" placeholder="Search activities, skills or materials" value={query} onChange={event => changeSearch(event.target.value)} onBlur={() => { editingSearch.current = false }}/></label>
        <Button className="filter-trigger" aria-haspopup="dialog" onClick={() => setOpen(true)}><SlidersHorizontal size={18}/> Filters {chips.length > 0 && <span className="filter-count">{chips.length}</span>}</Button>
      </div>
      {!!chips.length && <div className="chips" aria-label="Applied filters">{chips.map(chip => <button className="chip" key={chip.group + chip.id} aria-label={'Remove filter ' + chip.label} onClick={() => applyFilters(removeChip(filters, chip))}>{chip.label}<X size={15}/></button>)}<button className="plain-link" onClick={() => applyFilters({})}>Clear filters</button></div>}
      <div className="results-line" role="status">{items.length} {items.length === 1 ? 'activity' : 'activities'}</div>
      {items.length ? <ActivityGrid items={items} saved={saved} onSave={onSave} savePending={savePending}/> : <div className="empty"><Search/><h2>No activities found</h2><p>Try a different search or clear your filters.</p><Button variant="secondary" onClick={() => navigate(path)}>Clear search and filters</Button></div>}
    </section>
    {open && <Filters dimensions={dimensions} taxonomy={taxonomy} applied={filters} onApply={draft => { applyFilters(draft); setOpen(false) }} onClose={() => setOpen(false)}/>}
  </>
}

function NotFound() {
  return <section className="wrap not-found">
    <h1>Page not found</h1>
    <p>Find your next activity in Learning.</p>
    <ButtonLink href={catalogPath}>Browse activities</ButtonLink>
  </section>
}

function errorMessage(error, fallback) {
  return error?.message || (typeof error === 'string' && error) || fallback
}

function LoadState({ loading, error, label, onRetry }) {
  if (error) {
    return <div className="empty load-state">
      <h2>Couldn’t load {label}</h2>
      <p role="alert">{errorMessage(error, 'Try again in a moment.')}</p>
      <Button variant="secondary" onClick={onRetry}>Try again</Button>
    </div>
  }
  if (loading) return <div className="empty load-state" role="status">Loading {label}…</div>
  return null
}

function initialPlanDay(week) {
  const monday = new Date(week + 'T00:00:00')
  const nextMonday = new Date(monday)
  nextMonday.setDate(monday.getDate() + 7)
  const today = new Date()
  return today >= monday && today < nextMonday ? weekdays[(today.getDay() + 6) % 7] : weekdays[0]
}

function AddToPlanDialog({ action, onClose, onAdd, loading, loadError, scheduledDay, onRetry }) {
  const ref = useRef(null)
  const select = useRef(null)
  const [day, setDay] = useState(() => initialPlanDay(action.week))
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  useEffect(() => {
    const dialog = ref.current
    const previousFocus = document.activeElement
    dialog.showModal()
    select.current?.focus()
    return () => {
      dialog.close()
      if (previousFocus?.isConnected && previousFocus !== document.body) previousFocus.focus({ preventScroll: true })
    }
  }, [])

  async function submit(event) {
    event.preventDefault()
    if (submitting || loading || loadError || scheduledDay) return
    setSubmitting(true)
    setError('')
    try {
      await onAdd(day)
    } catch (failure) {
      setError(errorMessage(failure, 'Couldn’t add this activity. Try again.'))
      setSubmitting(false)
    }
  }

  return <dialog className="action-dialog" ref={ref} aria-labelledby="action-title"
    onCancel={event => { event.preventDefault(); if (!submitting) onClose() }}
    onClick={event => { if (!submitting && event.target === event.currentTarget) onClose() }}>
    <form className="action-inner" onSubmit={submit}>
      <IconButton className="close-action" aria-label="Close" onClick={onClose} disabled={submitting}><X size={21}/></IconButton>
      <h2 id="action-title">Add to your week</h2>
      <p>{action.title} · {formatWeek(action.week)}</p>
      {(loading || loadError) ? <>
        {loadError ? <p className="action-error" role="alert">{errorMessage(loadError, 'Couldn’t check your plan.')}</p>
          : <p role="status">Checking your plan…</p>}
        {loadError && <Button variant="secondary" onClick={onRetry}>Try again</Button>}
      </> : scheduledDay ? <>
        <p>This activity is already on your plan for {scheduledDay}.</p>
        <Button onClick={onClose}>Done</Button>
      </> : <>
        <label>Day of the week<Select ref={select} value={day} disabled={submitting} onChange={event => setDay(event.target.value)}>
          {weekdays.map(value => <option key={value}>{value}</option>)}
        </Select></label>
        {error && <p className="action-error" role="alert">{error}</p>}
        <Button type="submit" pending={submitting}>{submitting ? 'Adding activity…' : 'Add to plan'}</Button>
      </>}
    </form>
  </dialog>
}

function App() {
  const {
    catalog: catalogData, catalogError, catalogLoading, reloadCatalog, user, sessionLoading,
    sessionError, reloadSession, savedIds, entries, week, changeWeek, personalLoading,
    personalError, reloadPersonal, hasScheduledActivities, register, login, logout, setSaved, addToPlan, setPlanDone,
    removeFromPlan,
  } = useThinkplore(catalogSource, { weeklyPlanEnabled })
  const { path, search, navigate } = useNavigation()
  const [action, setAction] = useState(null)
  const [notice, setNotice] = useState(null)
  const [pending, setPending] = useState(new Set())
  const inFlight = useRef(new Set())
  const currentUser = useRef(user?.id)
  const currentPath = useRef(path)
  currentUser.current = user?.id

  useLayoutEffect(() => {
    if (currentPath.current === path) return
    currentPath.current = path
    setNotice(null)
    setAction(null)
    // Let any open dialog unmount before moving focus to the next screen.
    const frame = window.requestAnimationFrame(() => {
      window.scrollTo(0, 0)
      document.getElementById('main')?.focus({ preventScroll: true })
    })
    return () => window.cancelAnimationFrame(frame)
  }, [path])

  const { ages = [] } = catalogData ?? {}
  const planEntries = entries.map(item => ({ ...item, activity: catalogData?.getBySlug(item.activityId) })).filter(item => item.activity)
  const hasProgress = savedIds.length > 0 || hasScheduledActivities || entries.length > 0
  const profile = user ? (hasProgress ? 'active' : 'new') : 'guest'
  const weekLabel = formatWeek(week)
  const accountBusy = Boolean(sessionLoading || (user && pending.has('logout')))
  const catalogStatus = catalogError || catalogLoading ? <LoadState label="activities" loading={catalogLoading} error={catalogError} onRetry={reloadCatalog}/> : null
  const sessionStatus = sessionError || sessionLoading ? <LoadState label="your account" loading={sessionLoading} error={sessionError} onRetry={reloadSession}/> : null
  const personalStatus = personalError || personalLoading ? <LoadState label={weeklyPlanEnabled ? 'your activity and plan data' : 'your saved activities'} loading={personalLoading} error={personalError} onRetry={reloadPersonal}/> : null

  const saveKey = id => 'save:' + (user?.id ?? 'sign-in') + ':' + id
  const entryKey = id => 'plan:' + user?.id + ':' + week + ':' + id
  const savePending = id => accountBusy || Boolean(sessionError) || Boolean(user && personalStatus) || pending.has(saveKey(id)) || pending.has('sign-in-save:' + id)
  const entryPending = id => accountBusy || pending.has(entryKey(id))
  const signIn = () => setAction({ type: 'auth' })
  const browse = () => navigate(catalogPath)

  function showNotice(message, error = false) {
    setNotice({ message, error })
  }

  async function runCommand(key, command, message, fallback, { authTransition = false } = {}) {
    if (inFlight.current.has(key)) return
    inFlight.current.add(key)
    setPending(new Set(inFlight.current))
    const origin = currentPath.current
    const owner = currentUser.current
    setNotice(null)
    try {
      await command()
      if (currentPath.current === origin && (authTransition || currentUser.current === owner)) showNotice(message)
    } catch (failure) {
      if (currentPath.current === origin && (authTransition || currentUser.current === owner)) showNotice(errorMessage(failure, fallback), true)
    } finally {
      inFlight.current.delete(key)
      setPending(new Set(inFlight.current))
    }
  }

  function save(id) {
    if (!user) return setAction({ type: 'auth', next: 'save', id })
    const shouldSave = !savedIds.includes(id)
    return runCommand(saveKey(id), () => setSaved(id, shouldSave),
      shouldSave ? 'Activity saved.' : 'Removed from saved activities.', 'Couldn’t update saved activities. Try again.')
  }

  function openAdd(activity) {
    const planAction = { type: 'add', title: activity.title, id: activity.id, week }
    setAction(user ? planAction : { type: 'auth', next: 'add', planAction })
  }

  async function authenticate(mode, credentials) {
    const requested = action
    const origin = currentPath.current
    await (mode === 'register' ? register(credentials) : login(credentials))
    if (currentPath.current !== origin) return
    setAction(requested.next === 'add' ? requested.planAction : null)
    if (requested.next === 'save') {
      await runCommand('sign-in-save:' + requested.id, () => setSaved(requested.id, true),
        'Activity saved.', 'You’re signed in. Try saving the activity again.', { authTransition: true })
    } else if (requested.next !== 'add') {
      showNotice(mode === 'register' ? 'Your account is ready.' : 'Signed in.')
    }
  }

  async function confirmPlan(day) {
    await addToPlan(action.id, day, action.week)
    if (currentPath.current !== path || currentUser.current !== user.id) return
    setAction(current => current === action ? null : current)
    showNotice('Added to your plan for ' + day + '.')
  }

  const age = ages.find(item => agePath(item.id) === path)
  const activity = path.startsWith(catalogPath + '/')
    ? catalogData?.getBySlug(path.slice(catalogPath.length + 1))
    : null
  let page
  if (path === '/') {
    page = <Home profile={profile} catalogData={catalogData} catalogStatus={catalogStatus} personalStatus={personalStatus}
      saved={savedIds} onSave={save} savePending={savePending} entries={planEntries} weekLabel={weekLabel}/>
  } else if (weeklyPlanEnabled && path === planPath) {
    page = <Plan entries={planEntries} authenticated={Boolean(user)} onAddMore={browse} onSignIn={signIn}
      status={sessionStatus ?? (user ? personalStatus ?? catalogStatus : null)}
      weekLabel={weekLabel} onChangeWeek={changeWeek} entryPending={entryPending}
      onToggle={(id, done) => runCommand(entryKey(id), () => setPlanDone(id, done),
        done ? 'Activity marked complete.' : 'Activity marked incomplete.', 'Couldn’t update your plan. Try again.')}
      onRemove={id => runCommand(entryKey(id), () => removeFromPlan(id),
        'Activity removed from your plan.', 'Couldn’t remove this activity. Try again.')}
      onOpen={id => navigate(activityPath(id))}/>
  } else if (path === catalogPath || age) {
    page = catalogStatus ? <section className="wrap catalog-section">{catalogStatus}</section>
      : <Catalog key={path} age={age} path={path} search={search} navigate={navigate} catalogData={catalogData} saved={savedIds} onSave={save} savePending={savePending}/>
  } else if (activity) {
    page = <Detail activity={activity} catalog={catalogData} saved={savedIds.includes(activity.id)} onSave={() => save(activity.id)}
      savePending={savePending(activity.id)} planPending={accountBusy || Boolean(sessionError) || Boolean(user && personalStatus) || entryPending(activity.id)}
      onAdd={weeklyPlanEnabled ? () => openAdd(activity) : undefined} planned={entries.some(item => item.activityId === activity.id)} onBrowse={browse}/>
  } else if (path.startsWith('/learning/') && catalogStatus) {
    page = <section className="wrap catalog-section">{catalogStatus}</section>
  } else {
    page = <NotFound/>
  }

  return <>
    <a className="skip-link" href="#main" onClick={event => { event.preventDefault(); document.getElementById('main').focus() }}>Skip to content</a>
    <Navigation path={path} weeklyPlanEnabled={weeklyPlanEnabled} user={user} sessionError={sessionError} sessionLoading={sessionLoading}
      onSignIn={signIn} onSignOut={() => runCommand('logout', logout, 'Signed out.', 'Couldn’t sign out. Try again.', { authTransition: true })}
      onRetry={reloadSession} signingOut={pending.has('logout')}/>
    <main id="main" tabIndex="-1">
      {user && personalError && path.startsWith('/learning/') && <section className="wrap personal-warning">{personalStatus}</section>}
      {page}
    </main>
    <footer className="site-footer"><div className="wrap footer-inner"><Brand/><span>Think. Play. Explore.</span></div></footer>
    <div role="status" className={notice ? 'toast' + (notice.error ? ' toast-error' : '') : 'visually-hidden'}>
      {notice?.message}{notice && <IconButton aria-label="Dismiss message" onClick={() => setNotice(null)}><X size={16}/></IconButton>}
    </div>
    {action?.type === 'auth' && <AuthDialog initialMode="login" onClose={() => setAction(null)} onAuthenticate={authenticate}/>}
    {weeklyPlanEnabled && action?.type === 'add' && user && <AddToPlanDialog action={action} onClose={() => setAction(null)} onAdd={confirmPlan}
      loading={personalLoading} loadError={personalError} onRetry={reloadPersonal}
      scheduledDay={action.week === week && entries.find(item => item.activityId === action.id)?.day}/>}
  </>
}

const root = createRoot(document.getElementById('root'))
if (import.meta.env.DEV && location.pathname === '/dev/design-system') {
  import('./DesignSystem.jsx').then(({ default: DesignSystem }) => root.render(<DesignSystem/>))
} else {
  root.render(<App/>)
}
