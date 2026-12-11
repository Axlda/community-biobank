import { useEffect, useReducer } from 'react'

export type Study = {
  id: number
  title: string
  study_type: string
  summary: string
  status: 'Completed' | 'Recruiting'
  demo: boolean
  topics: string[]
  methods?: string | null
  findings?: string | null
  paperUrl?: string | null
  visits?: string | null
  eligibility?: string | null
  compensation?: string | null
}

export type StudyCatalog =
  | { status: 'loading' }
  | { status: 'ready'; studies: Study[] }
  | { status: 'error'; message: string }

type Action =
  | { type: 'loaded'; studies: Study[] }
  | { type: 'failed'; message: string }

function reducer(state: StudyCatalog, action: Action): StudyCatalog {
  switch (action.type) {
    case 'loaded': {
      const known = state.status === 'ready' ? state.studies : []
      const byId = new Map([...known, ...action.studies].map(study => [study.id, study]))
      return { status: 'ready', studies: [...byId.values()].sort((a, b) => a.id - b.id) }
    }
    case 'failed':
      return state.status === 'ready' ? state : { status: 'error', message: action.message }
  }
}

export default function useStudies() {
  const [state, dispatch] = useReducer(reducer, { status: 'loading' })

  useEffect(() => {
    let request: AbortController | undefined

    async function loadStudies() {
      request?.abort()
      const controller = new AbortController()
      request = controller
      try {
        const response = await fetch('/api/studies', { signal: controller.signal })
        if (!response.ok) throw new Error('Request failed')

        const studies: Study[] = await response.json()
        if (!controller.signal.aborted) {
          dispatch({ type: 'loaded', studies })
        }
      } catch {
        if (!controller.signal.aborted) {
          dispatch({
            type: 'failed',
            message: 'Studies could not load. Refresh to try again.',
          })
        }
      }
    }

    void loadStudies()
    window.addEventListener('focus', loadStudies)
    return () => {
      request?.abort()
      window.removeEventListener('focus', loadStudies)
    }
  }, [])

  return {
    catalog: state,
    addStudy: (study: Study) => dispatch({ type: 'loaded', studies: [study] }),
  }
}