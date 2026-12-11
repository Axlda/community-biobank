import { useRef, useState } from 'react'
import useStudies, { type Study } from '../hooks/useStudies'

function StudyCard({ study }: { study: Study }) {
  return (
    <li className="rounded-xl border border-stone-300 bg-white p-5">
      <p className="text-sm text-stone-700">
        {study.status} · {study.study_type} · {study.demo ? 'Demo study' : 'Published study'}
      </p>
      <h2 className="mt-2 text-xl font-semibold">
        <a className="underline" href={`/studies/${study.id}`}>{study.title}</a>
      </h2>
      <p className="mt-2">{study.summary}</p>
      <p className="mt-3 text-sm text-stone-700">{study.topics.join(', ')}</p>
    </li>
  )
}

function StudyDetail({ study }: { study: Study }) {
  return (
    <article className="max-w-3xl space-y-5">
      <a className="underline" href="/studies">Back to research studies</a>
      <p className="text-sm text-stone-700">
        {study.status} · {study.demo ? 'Demo study' : 'Published study'}
      </p>
      <h1 className="text-4xl font-semibold">{study.title}</h1>
      <p>{study.summary}</p>

      <section>
        <h2 className="text-2xl font-semibold">Methods</h2>
        <p className="mt-2">{study.methods}</p>
      </section>

      {study.findings && (
        <section>
          <h2 className="text-2xl font-semibold">Key findings</h2>
          <p className="mt-2">{study.findings}</p>
        </section>
      )}

      {study.paperUrl && (
        <a className="inline-block underline" href={study.paperUrl}>
          Read the original paper
        </a>
      )}

      {study.status === 'Recruiting' && study.demo && (
        <section className="rounded-xl border border-stone-300 bg-white p-5">
          <h2 className="text-2xl font-semibold">Taking part</h2>
          <p className="mt-2">{study.eligibility}</p>
          <p className="mt-2">{study.compensation}</p>
          <a className="mt-4 inline-block underline" href="/applications">
            Apply to this demo trial
          </a>
        </section>
      )}
    </article>
  )
}

export default function ResearchStudies({ studyId }: { studyId?: string }) {
  const state = useStudies()
  const [query, setQuery] = useState('')
  const searchInput = useRef<HTMLInputElement>(null)

  if (state.status === 'loading') return <p role="status">Loading studies…</p>
  if (state.status === 'error') return <p role="alert">{state.message}</p>

  if (studyId) {
    const study = state.studies.find(item => String(item.id) === studyId)

    return study ? <StudyDetail study={study} /> : (
      <section>
        <h1 className="text-3xl font-semibold">Study not found</h1>
        <a className="mt-3 inline-block underline" href="/studies">Browse studies</a>
      </section>
    )
  }

  const terms = query.toLowerCase().trim().split(/\s+/).filter(Boolean)
  const matches = state.studies.filter(study => {
    const searchable = [study.title, study.summary, ...study.topics].join(' ').toLowerCase()
    return terms.every(term => searchable.includes(term))
  })

  return (
    <section>
      <h1 className="text-4xl font-semibold">Research studies</h1>
      <p className="mt-3 text-stone-700">
        Search completed and recruiting studies by title or topic.
      </p>

      <label htmlFor="study-search" className="mt-6 block font-medium">Search studies</label>
      <div className="mt-2 flex max-w-xl flex-wrap gap-2">
        <input
          ref={searchInput}
          id="study-search"
          type="search"
          value={query}
          onChange={event => setQuery(event.target.value)}
          placeholder="Try diabetes"
          className="min-w-0 flex-1 rounded-md border border-stone-400 bg-white px-3 py-2"
        />
        <button
  className="ui-button"
  type="button"
  onClick={() => {
    setQuery('')
    searchInput.current?.focus()
  }}
>
  Clear search
</button>
      </div>

      <p role="status" className="mt-4 text-sm text-stone-700">
        {matches.length} {matches.length === 1 ? 'study' : 'studies'} found
      </p>
      {matches.length > 0 ? (
        <ul className="mt-3 grid gap-4 md:grid-cols-2">
          {matches.map(study => <StudyCard key={study.id} study={study} />)}
        </ul>
      ) : (
        <p className="mt-3">Try a different title or topic.</p>
      )}
    </section>
  )
}