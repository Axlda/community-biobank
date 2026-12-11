import { useEffect, useReducer } from 'react'

export type Study = {
  id: number
  title: string
  study_type: string
  summary: string
  status: 'Completed' | 'Recruiting'
  demo: boolean
  topics: string[]
  methods: string
  findings?: string
  paperUrl?: string
  visits?: string
  eligibility?: string
  compensation?: string
}

export type StudyCatalog =
  | { status: 'loading' }
  | { status: 'ready'; studies: Study[] }
  | { status: 'error'; message: string }

type Action =
  | { type: 'loaded'; studies: Study[] }
  | { type: 'failed'; message: string }

function reducer(_state: StudyCatalog, action: Action): StudyCatalog {
  switch (action.type) {
    case 'loaded':
      return { status: 'ready', studies: action.studies }
    case 'failed':
      return { status: 'error', message: action.message }
  }
}

export default function useStudies() {
  const [state, dispatch] = useReducer(reducer, { status: 'loading' })

  useEffect(() => {
    const controller = new AbortController()

    async function loadStudies() {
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
    return () => controller.abort()
  }, [])

  return state
}