import assert from 'node:assert/strict'
import test from 'node:test'
import { apiCatalog } from '../src/catalog.js'
import { fixtureCatalog } from '../src/catalogFixture.js'
import { createCatalogFilters } from '../src/data.js'

test('fixture snapshots preserve order, detail lookups, and filters', async () => {
  const snapshot = await fixtureCatalog.load()
  const [boat, mosaic] = snapshot.activities
  assert.deepEqual(snapshot.activities.map(activity => activity.id), ['paper-boats', 'paper-mosaic'])
  assert.strictEqual(snapshot.getBySlug('paper-boats'), boat)
  assert.strictEqual(snapshot.getBySlug('missing'), null)
  assert.ok(boat.steps.length && boat.materials.length)

  const { matches, getChips } = createCatalogFilters(snapshot)
  assert.equal(matches(boat, { ages: ['7-9'], goals: ['make-prediction'] }, 'paper'), true)
  assert.equal(matches(mosaic, { ages: ['7-9'], goals: ['make-prediction'] }, 'paper'), false)
  assert.equal(getChips({ goals: ['make-prediction'] })[0].label, 'Predict what might happen')

  boat.steps.pop()
  const nextSnapshot = await fixtureCatalog.load()
  assert.equal(nextSnapshot.getBySlug('paper-boats').steps.length, 2)
})

test('live source uses the existing same-origin client and preserves API details and errors', async t => {
  const { ages, dimensions, taxonomy, activities } = await fixtureCatalog.load()
  const payload = { ages, dimensions, taxonomy, activities }
  const fetch = t.mock.method(globalThis, 'fetch', async () => Response.json(payload))

  const snapshot = await apiCatalog.load()
  assert.equal(fetch.mock.callCount(), 1)
  const [url, options] = fetch.mock.calls[0].arguments
  assert.equal(url, '/api/catalog/')
  assert.equal(options.credentials, 'same-origin')
  assert.deepEqual(snapshot.activities, payload.activities)
  assert.deepEqual(snapshot.getBySlug('paper-mosaic'), payload.activities[1])

  fetch.mock.mockImplementation(async () => Response.json({ detail: 'Retry later' }, { status: 503 }))
  await assert.rejects(apiCatalog.load(), { message: 'Retry later', status: 503 })
})
