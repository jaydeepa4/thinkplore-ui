import { request } from './api.js'

// Both sources load the same catalog snapshot. Activity IDs are public slugs.
export function createCatalogSource(readCatalog) {
  return {
    async load() {
      const { ages, dimensions, taxonomy, activities } = await readCatalog()
      const bySlug = new Map(activities.map(activity => [activity.id, activity]))
      return {
        ages,
        dimensions,
        taxonomy,
        activities,
        getBySlug(slug) {
          return bySlug.get(slug) ?? null
        },
      }
    },
  }
}

export const apiCatalog = createCatalogSource(() => request('/catalog/'))
