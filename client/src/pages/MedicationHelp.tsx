import { useState } from 'react'

const filters = [
  { value: 'all', label: 'All resources' },
  { value: 'coverage', label: 'Check medication coverage' },
  { value: 'cost', label: 'Find help with costs' },
] as const

type Filter = (typeof filters)[number]['value']

type Resource = {
  name: string
  description: string
  question: string
  categories: Exclude<Filter, 'all'>[]
  href: string
  linkLabel: string
}

const resources: Resource[] = [
  {
    name: 'Sarajevo Canton Health Insurance Institute',
    description: 'Start with the canton’s official medication lists if you want to check coverage.',
    question: 'Is my prescribed medicine on the current list, and would I have to pay anything?',
    categories: ['coverage'],
    href: 'https://www.kzzosa.ba/lijekovi/',
    linkLabel: 'View official medication lists',
  },
  {
    name: 'JU Apoteke Sarajevo',
    description: 'Contact a pharmacy to ask what you would pay for your prescription.',
    question: 'What would I pay for this prescription with my coverage, and what would it cost without it?',
    categories: ['coverage', 'cost'],
    href: 'https://www.apoteke-sarajevo.ba/kontakt/',
    linkLabel: 'Find pharmacy contact details',
  },
  {
    name: 'Sarajevo Canton Health Centre',
    description: 'If you’re having trouble affording a prescription, start a conversation with your family medicine team.',
    question: 'I’m having trouble affording this prescription. Who can help me find out what options are available?',
    categories: ['cost'],
    href: 'https://judzks.ba/',
    linkLabel: 'Visit the health centre website',
  },
]

function ResourceCard({ resource }: { resource: Resource }) {
  return (
    <li className="flex flex-col rounded-xl border border-stone-300 bg-white p-6">
      <h2 className="text-xl font-semibold">{resource.name}</h2>
      <p className="mt-2 leading-relaxed text-stone-700">{resource.description}</p>
      <div className="my-5 rounded-md bg-emerald-50 p-4 text-sm leading-relaxed text-emerald-950">
        <p className="font-semibold">What to ask</p>
        <p className="mt-1">{resource.question}</p>
      </div>
      <a
        className="mt-auto self-start font-medium text-emerald-900 underline underline-offset-4 hover:text-emerald-700"
        href={resource.href}
      >
        {resource.linkLabel}
      </a>
    </li>
  )
}

export default function MedicationHelp() {
  const [filter, setFilter] = useState<Filter>('all')
  const visibleResources = filter === 'all'
    ? resources
    : resources.filter(resource => resource.categories.includes(filter))

  return (
    <section aria-labelledby="page-title">
      <h1 id="page-title" className="text-4xl font-semibold tracking-tight">
        Medication help
      </h1>
      <p className="mt-4 max-w-xl text-lg leading-relaxed text-stone-700">
        Find out where to ask about prescription costs and medication coverage in Sarajevo.
        You can use these resources without joining a study.
      </p>

      <fieldset className="mt-8">
        <legend className="font-semibold">What do you need help with?</legend>
        <div className="mt-3 flex flex-wrap gap-2">
          {filters.map(option => (
            <label key={option.value} className="cursor-pointer">
              <input
                type="radio"
                name="medication-help-topic"
                value={option.value}
                checked={filter === option.value}
                onChange={() => setFilter(option.value)}
                className="peer sr-only"
              />
              <span className="block rounded-md border border-stone-400 bg-white px-3 py-2 text-sm font-medium hover:border-emerald-800 peer-checked:border-emerald-900 peer-checked:bg-emerald-900 peer-checked:text-white peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-emerald-800">
                {option.label}
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      <p className="mb-3 mt-6 text-sm text-stone-700" role="status">
        {visibleResources.length} resources
      </p>
      <ul className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {visibleResources.map(resource => <ResourceCard key={resource.name} resource={resource} />)}
      </ul>
    </section>
  )
}
