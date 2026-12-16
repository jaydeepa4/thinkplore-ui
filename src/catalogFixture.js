import { createCatalogSource } from './catalog.js'

const ages = [
  { id: '3-4', label: '3–4 years', title: 'Ages 3–4', description: 'Explore one step at a time.' },
  { id: '5-6', label: '5–6 years', title: 'Ages 5–6', description: 'Try simple challenges together.' },
  { id: '7-9', label: '7–9 years', title: 'Ages 7–9', description: 'Plan and test ideas.' },
]

const catalog = {
  ages,
  dimensions: [
    { id: 'ages', label: 'Age', options: ages.map(({ id, label }) => ({ id, label })) },
    {
      id: 'skills', label: 'Skills',
      options: [{ id: 'Science', label: 'Science' }, { id: 'Creativity', label: 'Creativity' }],
    },
    { id: 'duration', label: 'Duration', options: [{ id: 'medium', label: '11–20 min' }] },
    { id: 'materialType', label: 'Materials', options: [{ id: 'paper', label: 'Paper supplies' }] },
    {
      id: 'format', label: 'Activity type',
      options: [{ id: 'hands-on', label: 'Hands-on' }, { id: 'creative', label: 'Creative' }],
    },
  ],
  taxonomy: [
    {
      id: 'experimentation', label: 'Experimentation',
      children: [
        { id: 'make-prediction', label: 'Predict what might happen' },
        { id: 'observe-change', label: 'Notice what changes' },
      ],
    },
    {
      id: 'creative-thinking', label: 'Creative thinking',
      children: [{ id: 'combine-ideas', label: 'Combine ideas' }],
    },
  ],
  activities: [
    {
      id: 'paper-boats', title: 'Fold a Paper Boat',
      description: 'Fold a paper boat and see whether it floats.',
      ages: ['5-6', '7-9'], minutes: 15, materials: ['Paper', 'Bowl of water'],
      materialType: 'paper', format: 'hands-on', skills: ['Science'],
      goals: ['make-prediction', 'observe-change'],
      steps: ['Fold the paper into a boat.', 'Set the boat on the water and watch what happens.'],
      variation: 'Compare boats made from two kinds of paper.',
      image: 0, printable: true,
    },
    {
      id: 'paper-mosaic', title: 'Make a Paper Mosaic',
      description: 'Arrange colored paper scraps into a picture.',
      ages: ['3-4', '5-6'], minutes: 20, materials: ['Colored paper scraps', 'Glue stick'],
      materialType: 'paper', format: 'creative', skills: ['Creativity'], goals: ['combine-ideas'],
      steps: ['Tear the paper into pieces.', 'Arrange the pieces and glue them in place.'],
      image: 1, printable: true,
    },
  ],
}

export const fixtureCatalog = createCatalogSource(() => structuredClone(catalog))

export const fixtureFramework = {
  domains: [
    { id: 'scientific-thinking', label: 'Scientific thinking' },
    { id: 'creativity', label: 'Creativity & imagination' },
  ],
  activityDomains: { 'paper-boats': ['scientific-thinking'], 'paper-mosaic': ['creativity'] },
}
