import { useCallback, useEffect, useReducer, useRef } from 'react'

export type Study = {
  id: number
  version: number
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
  | { type: 'saved'; study: Study }
  | { type: 'deleted'; id: number }
  | { type: 'failed'; message: string }

function reducer(state: StudyCatalog, action: Action): StudyCatalog {
  switch (action.type) {
    case 'loaded':
      return { status: 'ready', studies: action.studies }
    case 'saved': {
      const known = state.status === 'ready' ? state.studies.filter(study => study.id !== action.study.id) : []
      return { status: 'ready', studies: [...known, action.study].sort((a, b) => a.id - b.id) }
    }
    case 'deleted':
      return state.status === 'ready' ? { ...state, studies: state.studies.filter(study => study.id !== action.id) } : state
    case 'failed':
      return state.status === 'ready' ? state : { status: 'error', message: action.message }
  }
}

export default function useStudies() {
  const [state, dispatch] = useReducer(reducer, { status: 'loading' })

  const request = useRef<AbortController | null>(null)

  const loadStudies = useCallback(async () => {
    request.current?.abort()
    const controller = new AbortController()
    request.current = controller
    try {
      const response = await fetch('/api/studies', { signal: controller.signal })
      if (!response.ok) throw new Error('Request failed')

      const studies: Study[] = await response.json()
      if (controller.signal.aborted) return false
      dispatch({ type: 'loaded', studies })
      return true
    } catch {
      if (!controller.signal.aborted) {
        dispatch({ type: 'failed', message: 'Studies could not load. Refresh to try again.' })
      }
      return false
    }
  }, [])

  useEffect(() => {
    void loadStudies()
    window.addEventListener('focus', loadStudies)
    return () => {
      request.current?.abort()
      window.removeEventListener('focus', loadStudies)
    }
  }, [loadStudies])

  return {
    catalog: state,
    refresh: loadStudies,
    saveStudy(study: Study) {
      request.current?.abort()
      dispatch({ type: 'saved', study })
      if (state.status !== 'ready') void loadStudies()
    },
    deleteStudy(id: number) {
      request.current?.abort()
      dispatch({ type: 'deleted', id })
    },
  }
}

export type StudyCatalogActions = ReturnType<typeof useStudies>
