import React, { useEffect, useRef, useState } from 'react'
import { Button, Input, Select } from './controls.jsx'
import { InlineFeedback } from './feedback.jsx'
import { Dialog, OverlayClose } from './overlays.jsx'

const emptyFamily = { children: [], activeChildId: null }
export const ageLabels = { '3-6': '3–6 years', '6-9': '6–9 years' }

export function matchesAgeBracket(activity, bracket) {
  return activity.ages.some(age => age === bracket ||
    (bracket === '3-6' && ['3-4', '5-6'].includes(age)) ||
    (bracket === '6-9' && ['5-6', '7-9'].includes(age)))
}

export function useFamily(userId, requestAccount) {
  const [state, setState] = useState({})
  const owner = useRef(userId)
  owner.current = userId
  useEffect(() => {
    if (!userId) return
    let active = true
    requestAccount('/children/').then(
      data => { if (active) setState({ userId, data }) },
      error => { if (active) setState({ userId, error: error.message }) },
    )
    return () => { active = false }
  }, [userId, requestAccount])

  const current = state.userId === userId ? state : {}
  const data = current.data ?? emptyFamily
  async function update(path, method, body) {
    const next = await requestAccount(path, { method, body })
    if (owner.current === userId) setState({ userId, data: next })
  }

  return {
    ...data,
    loading: Boolean(userId && !current.data && !current.error),
    error: current.error,
    activeChild: data.children.find(child => child.id === data.activeChildId),
    update,
    async retry() {
      try {
        const next = await requestAccount('/children/')
        if (owner.current === userId) setState({ userId, data: next })
      } catch (error) {
        if (owner.current === userId) setState({ userId, error: error.message })
      }
    },
  }
}

export function ActiveChildSelect({ family, label = 'Learning for' }) {
  const id = React.useId()
  const [pending, setPending] = useState(false)
  const [error, setError] = useState('')
  if (!family.children.length) return null
  async function select(event) {
    setError('')
    setPending(true)
    try {
      await family.update(`/children/${event.currentTarget.value}/active/`, 'PUT')
    } catch (failure) {
      setError(failure.message)
    } finally {
      setPending(false)
    }
  }
  return <div className="family-select">
    <label htmlFor={id}>{label}</label>
    <Select id={id} value={family.activeChildId ?? ''} onChange={select} disabled={pending}>
      {family.children.map(child => <option key={child.id} value={child.id}>{child.nickname}</option>)}
    </Select>
    {error && <InlineFeedback>{error}</InlineFeedback>}
  </div>
}

export function FamilyEditor({ family }) {
  const [editing, setEditing] = useState(null)
  const [deleting, setDeleting] = useState(null)
  const [pending, setPending] = useState(false)
  const [error, setError] = useState('')
  const livePending = useRef(false)
  const fieldId = React.useId()

  async function mutate(path, method, values) {
    if (livePending.current) return
    livePending.current = true
    setPending(true)
    setError('')
    try {
      await family.update(path, method, values)
      setEditing(null)
      setDeleting(null)
    } catch (failure) {
      setError(failure.message)
    } finally {
      setPending(false)
      livePending.current = false
    }
  }

  function submit(event) {
    event.preventDefault()
    const path = editing ? `/children/${editing.id}/` : '/children/'
    void mutate(path, editing ? 'PATCH' : 'POST', Object.fromEntries(new FormData(event.currentTarget)))
  }

  return <section className="account-panel">
    <h2>Child profiles</h2>
    {family.loading ? <InlineFeedback variant="status">Loading child profiles…</InlineFeedback>
      : family.error ? <><InlineFeedback>{family.error}</InlineFeedback><Button onClick={family.retry}>Try again</Button></>
      : <>
        <ActiveChildSelect family={family}/>
        {family.children.map(child => <div className="family-row" key={child.id}>
          <div><strong>{child.nickname}</strong><p>{ageLabels[child.ageBracket]}</p></div>
          <div>
            <Button variant="text" onClick={() => { setError(''); setEditing(child) }} disabled={pending}>Edit</Button>
            <Button variant="text" onClick={() => { setError(''); setDeleting(child) }} disabled={pending}>Delete</Button>
          </div>
        </div>)}
        <form key={editing?.id ?? family.children.length} className="account-form" onSubmit={submit}>
          <h3>{editing ? 'Edit child profile' : 'Add child profile'}</h3>
          <label htmlFor={fieldId + '-name'}>Nickname</label>
          <Input id={fieldId + '-name'} name="nickname" defaultValue={editing?.nickname} maxLength={40} required/>
          <label htmlFor={fieldId + '-age'}>Age range</label>
          <Select id={fieldId + '-age'} name="age_bracket" defaultValue={editing?.ageBracket ?? '3-6'}>
            {Object.entries(ageLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
          </Select>
          <Button type="submit" pending={pending}>{editing ? 'Save profile' : 'Add profile'}</Button>
          {editing && <Button variant="secondary" disabled={pending} onClick={() => { setError(''); setEditing(null) }}>Cancel</Button>}
          {error && !deleting && <InlineFeedback>{error}</InlineFeedback>}
        </form>
      </>}
    {deleting && <Dialog labelledBy={fieldId + '-delete'} onClose={() => setDeleting(null)} dismissible={!pending}>
      <div className="overlay-card action-inner">
        <OverlayClose onClick={() => setDeleting(null)} disabled={pending}/>
        <h2 id={fieldId + '-delete'}>Delete {deleting.nickname}’s profile?</h2>
        {error && <InlineFeedback>{error}</InlineFeedback>}
        <Button variant="destructive" pending={pending} onClick={() => mutate(`/children/${deleting.id}/`, 'DELETE')}>Delete profile</Button>
        <Button variant="secondary" disabled={pending} onClick={() => setDeleting(null)}>Cancel</Button>
      </div>
    </Dialog>}
  </section>
}
