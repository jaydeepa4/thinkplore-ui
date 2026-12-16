import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { ChevronRight, Compass, Search, SlidersHorizontal, X } from 'lucide-react'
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
import { Detail, Plan, weekdays } from './ActivityAndPlan.jsx'
import AuthDialog from './AuthDialog.jsx'
import { AccountLinkPage, AccountPage } from './Account.jsx'
import { ActiveChildSelect, FamilyEditor, ageLabels, matchesAgeBracket, useFamily } from './Family.jsx'
import { formatWeek, useThinkplore } from './useThinkplore.js'
import { Button, ButtonLink, Input, Select } from './controls.jsx'
import { ActivityGrid, Home, WelcomeDialog, useFramework } from './Discovery.jsx'
import { Feedback, InlineFeedback, LoadState, Toast, errorMessage } from './feedback.jsx'
import { Dialog, OverlayClose } from './overlays.jsx'
import './styles.css'

const catalogSource = import.meta.env.DEV && import.meta.env.VITE_CATALOG_SOURCE === 'fixture'
  ? { load: async () => (await import('./catalogFixture.js')).fixtureCatalog.load() }
  : undefined

const weeklyPlanEnabled = import.meta.env.VITE_ENABLE_WEEKLY_PLAN === 'true'
const readFixtureFramework = catalogSource
  ? async () => (await import('./catalogFixture.js')).fixtureFramework
  : undefined

function Catalog({ age, path, search, navigate, catalogData, saved, onSave, savePending, family, framework }) {
  const [open, setOpen] = useState(false)
  const editingSearch = useRef(false)
  const { dimensions, taxonomy, activities } = catalogData
  const { query, filters } = useMemo(() => readCatalogSearch(search, catalogData), [search, catalogData])
  const { getChips, matches, removeChip } = useMemo(() => createCatalogFilters(catalogData), [catalogData])
  const params = new URLSearchParams(search)
  const allAges = params.get('allAges') === '1'
  const domainId = params.get('domain')
  const bracketParam = params.get('bracket')
  const selectedBracket = Object.hasOwn(ageLabels, bracketParam) ? bracketParam : null
  const domain = framework.data?.domains.find(item => item.id === domainId)
  const preferredBracket = !age && !selectedBracket && !allAges && !filters.ages?.length ? family.activeChild?.ageBracket : undefined
  const chips = getChips(filters)
  const items = activities.filter(activity => (!age || activity.ages.includes(age.id)) &&
    (!(selectedBracket || preferredBracket) || matchesAgeBracket(activity, selectedBracket || preferredBracket)) &&
    (!domain || framework.data.activityDomains[activity.id]?.includes(domain.id)) &&
    matches(activity, filters, query))
  const waitingForDomain = domainId && (framework.loading || framework.error)

  function catalogHref(value, selections, { showAll = allAges, skill = domainId, bracket = selectedBracket } = {}) {
    const params = new URLSearchParams(writeCatalogSearch(value, selections))
    if (showAll) params.set('allAges', '1')
    if (skill) params.set('domain', skill)
    if (bracket) params.set('bracket', bracket)
    return path + (params.size ? '?' + params : '')
  }

  useEffect(() => {
    function resetDraft() {
      editingSearch.current = false
      setOpen(false)
    }
    window.addEventListener('popstate', resetDraft)
    return () => window.removeEventListener('popstate', resetDraft)
  }, [])

  function changeSearch(value) {
    if (navigate(catalogHref(value, filters), { replace: editingSearch.current })) {
      editingSearch.current = true
    }
  }

  function applyFilters(nextFilters) {
    editingSearch.current = false
    navigate(catalogHref(query, nextFilters))
  }
  return <>
    <section className={'catalog-banner ' + (age ? 'age-banner' : '')}>
      <div className="wrap">
        <div className="eyebrow"><Compass size={16}/> {age ? 'LEARNING / ' + age.label.toUpperCase() : 'THINKPLORE LEARNING'}</div>
        <h1>{age ? age.title : selectedBracket ? `Activities for ages ${ageLabels[selectedBracket].replace(' years', '')}` : 'Explore activities'}</h1>
        <p>{age ? age.description : 'Find screen-free games, creative projects and hands-on activities to try with your child.'}</p>
        {age && <a className="text-link" href={catalogPath + '?allAges=1'}>Browse all ages <ChevronRight size={17}/></a>}
      </div>
    </section>
    <section className="wrap catalog-section" aria-label="Activity catalog">
      {!age && family.activeChild && <div className="family-preference">
        <ActiveChildSelect family={family}/>
        {preferredBracket ? <span>{ageLabels[preferredBracket]}</span> : null}
        {!selectedBracket && !filters.ages?.length && <Button variant="text" onClick={() => navigate(catalogHref(query, filters, { showAll: !allAges }))}>
          {allAges ? 'Use child age range' : 'Show all ages'}
        </Button>}
      </div>}
      <div className="catalog-controls">
        <label className="search-field"><Search size={21} aria-hidden="true"/><Input className="field-control--inline" type="search" aria-label="Search activities" placeholder="Search activities, skills or materials" value={query} onChange={event => changeSearch(event.target.value)} onBlur={() => { editingSearch.current = false }}/></label>
        <Button className="filter-trigger" aria-haspopup="dialog" onClick={() => setOpen(true)}><SlidersHorizontal size={18}/> Filters {chips.length > 0 && <span className="filter-count">{chips.length}</span>}</Button>
      </div>
      {selectedBracket && <div className="chips">
        <button className="chip" aria-label={`Remove age range ${ageLabels[selectedBracket]}`}
          onClick={() => navigate(catalogHref(query, filters, { bracket: null, showAll: true }))}>{ageLabels[selectedBracket]} <X size={15}/></button>
      </div>}
      {domain && <div className="chips">
        <button className="chip" aria-label={`Remove skill domain ${domain.label}`}
          onClick={() => navigate(catalogHref(query, filters, { skill: null }))}>{domain.label} <X size={15}/></button>
      </div>}
      {!!chips.length && <div className="chips" aria-label="Applied filters">{chips.map(chip => <button className="chip" key={chip.group + chip.id} aria-label={'Remove filter ' + chip.label} onClick={() => applyFilters(removeChip(filters, chip))}>{chip.label}<X size={15}/></button>)}<button className="plain-link" onClick={() => applyFilters({})}>Clear filters</button></div>}
      {waitingForDomain ? <LoadState label="skill domains" loading={framework.loading} error={framework.error} onRetry={framework.reload}/>
        : <>
          <div className="results-line" role="status">{items.length} {items.length === 1 ? 'activity' : 'activities'}</div>
          {items.length ? <ActivityGrid items={items} saved={saved} onSave={onSave} savePending={savePending}/>
            : <Feedback title="No activities found" icon={Search} description="Try a different search or clear your filters.">
              <Button variant="secondary" onClick={() => navigate(catalogHref('', {}, { skill: null, bracket: null, showAll: true }))}>Clear search and filters</Button>
            </Feedback>}
        </>}
    </section>
    {open && <Filters dimensions={dimensions} taxonomy={taxonomy} applied={filters} onApply={draft => { applyFilters(draft); setOpen(false) }} onClose={() => setOpen(false)}/>}
  </>
}

function NotFound() {
  return <section className="wrap not-found">
    <Feedback title="Page not found" heading="h1" description="Find your next activity in Learning.">
      <ButtonLink href={catalogPath}>Browse activities</ButtonLink>
    </Feedback>
  </section>
}

function initialPlanDay(week) {
  const monday = new Date(week + 'T00:00:00')
  const nextMonday = new Date(monday)
  nextMonday.setDate(monday.getDate() + 7)
  const today = new Date()
  return today >= monday && today < nextMonday ? weekdays[(today.getDay() + 6) % 7] : weekdays[0]
}

function AddToPlanDialog({ action, onClose, onAdd, loading, loadError, scheduledDay, onRetry }) {
  const select = useRef(null)
  const [day, setDay] = useState(() => initialPlanDay(action.week))
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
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

  return <Dialog labelledBy="action-title" initialFocus={select} onClose={onClose} dismissible={!submitting}>
    <form className="overlay-card action-inner" onSubmit={submit}>
      <OverlayClose label="Close weekly plan dialog" onClick={onClose} disabled={submitting}/>
      <h2 id="action-title">Add to your week</h2>
      <p>{action.title} · {formatWeek(action.week)}</p>
      {(loading || loadError) ? <>
        {loadError ? <InlineFeedback>{errorMessage(loadError, 'Couldn’t check your plan.')}</InlineFeedback>
          : <InlineFeedback variant="status">Checking your plan…</InlineFeedback>}
        {loadError && <Button variant="secondary" onClick={onRetry}>Try again</Button>}
      </> : scheduledDay ? <>
        <p>This activity is already on your plan for {scheduledDay}.</p>
        <Button onClick={onClose}>Done</Button>
      </> : <>
        <label>Day of the week<Select ref={select} value={day} disabled={submitting} onChange={event => setDay(event.target.value)}>
          {weekdays.map(value => <option key={value}>{value}</option>)}
        </Select></label>
        {error && <InlineFeedback>{error}</InlineFeedback>}
        <Button type="submit" pending={submitting}>{submitting ? 'Adding activity…' : 'Add to plan'}</Button>
      </>}
    </form>
  </Dialog>
}

function App() {
  const {
    catalog: catalogData, catalogError, catalogLoading, reloadCatalog, user, sessionLoading,
    sessionError, reloadSession, savedIds, entries, week, changeWeek, personalLoading,
    personalError, reloadPersonal, register, login, logout, setSaved, addToPlan, setPlanDone,
    removeFromPlan, requestAccount,
  } = useThinkplore(catalogSource, { weeklyPlanEnabled })
  const { path, search, navigate } = useNavigation()
  const family = useFamily(user?.id, requestAccount)
  const framework = useFramework(readFixtureFramework)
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
  const createAccount = () => setAction({ type: 'auth', mode: 'register' })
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
    if (requested.next === 'add') setAction(requested.planAction)
    else if (mode === 'register' && !requested.next) setAction({ type: 'welcome' })
    else setAction(null)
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
    page = <Home user={user} family={family} framework={framework} catalogData={catalogData}
      catalogStatus={catalogStatus} personalStatus={personalStatus} saved={savedIds} onSave={save}
      savePending={savePending} entries={planEntries} weekLabel={weekLabel} weeklyPlanEnabled={weeklyPlanEnabled}
      onCreateAccount={createAccount}/>
  } else if (path === '/account') {
    page = sessionStatus ? <section className="wrap account-page">{sessionStatus}</section>
      : <AccountPage key={user?.id} user={user} onSignIn={signIn} requestAccount={requestAccount}>
        {user && <FamilyEditor family={family}/>}
      </AccountPage>
  } else if (path === '/account/reset' || path === '/account/verify') {
    page = <AccountLinkPage key={path + search} path={path} search={search} requestAccount={requestAccount}/>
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
      : <Catalog key={path} age={age} path={path} search={search} navigate={navigate} catalogData={catalogData} family={family} framework={framework} saved={savedIds} onSave={save} savePending={savePending}/>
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
    <Toast notice={notice} onDismiss={() => setNotice(null)}/>
    {action?.type === 'auth' && <AuthDialog initialMode={action.mode ?? 'login'} onClose={() => setAction(null)} onAuthenticate={authenticate}/>}
    {action?.type === 'welcome' && <WelcomeDialog navigate={navigate} onClose={() => setAction(null)}/>}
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
