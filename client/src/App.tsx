import { useEffect, useState } from 'react'
import Header from './components/Header'
import AppBody from './components/AppBody'
import Footer from './components/Footer'
import TrialLoginDialog from './components/TrialLoginDialog'
import { ThemeContext } from './ThemeContext'
import { api, errorMessage, type Role, type User } from './api'
import useStudies from './hooks/useStudies'

type Login = { role: Role; next?: string }

function initialLogin(): Login | null {
  const params = new URLSearchParams(window.location.search)
  return params.get('login') === 'reviewer' ? { role: 'admin' } : null
}

export default function App() {
  const path = window.location.pathname.replace(/\/+$/, '') || '/'
  const params = new URLSearchParams(window.location.search)
  const [dark, setDark] = useState(() => localStorage.getItem('biobank-theme') === 'dark')
  const [user, setUser] = useState<User | null>(null)
  const [loadingSession, setLoadingSession] = useState(true)
  const [sessionError, setSessionError] = useState('')
  const [loggingOut, setLoggingOut] = useState(false)
  const [login, setLogin] = useState<Login | null>(initialLogin)
  const catalog = useStudies()
  const currentStudy = catalog.status === 'ready'
    ? catalog.studies.find(study => path === `/studies/${study.id}`)
    : undefined
  const pageTitle = currentStudy?.title ?? ({
    '/recruiting': 'Recruiting studies',
    '/studies': 'Study Library',
    '/applications': params.has('study') ? 'Apply for screening' : 'My Applications',
    '/admin': 'Admin dashboard',
    '/qa': 'Questions & answers',
    '/medication-help': 'Questions & answers',
  } as Record<string, string>)[path]

  useEffect(() => {
    document.title = pageTitle ? `${pageTitle} | Community Biobank` : 'Community Biobank'
  }, [pageTitle])

  useEffect(() => {
    localStorage.setItem('biobank-theme', dark ? 'dark' : 'light')
    document.documentElement.style.colorScheme = dark ? 'dark' : 'light'
  }, [dark])

  useEffect(() => {
    const controller = new AbortController()
    api<{ user: User | null }>('/api/session', { signal: controller.signal })
      .then(result => { if (!controller.signal.aborted) setUser(result.user) })
      .catch(error => { if (!controller.signal.aborted) setSessionError(errorMessage(error)) })
      .finally(() => { if (!controller.signal.aborted) setLoadingSession(false) })
    return () => controller.abort()
  }, [])

  function openLogin(role: Role = 'patient', next?: string) {
    setLogin({ role, next })
  }

  function finishLogin(account: User) {
    setUser(account)
    setSessionError('')
    setLogin(null)
    const next = account.role === 'admin' ? '/admin' : login?.next ?? (path === '/admin' ? '/applications' : path)
    if (next !== path && next !== path + window.location.search) window.location.assign(next)
  }

  async function logout() {
    setLoggingOut(true)
    setSessionError('')
    try {
      await api('/api/session', { method: 'DELETE', body: '{}' })
      setUser(null)
    } catch (error) {
      setSessionError(errorMessage(error))
    } finally {
      setLoggingOut(false)
    }
  }

  return (
    <ThemeContext.Provider value={{ dark, toggleTheme: () => setDark(current => !current) }}>
      <div data-theme={dark ? 'dark' : 'light'} className="app-shell">
        <a href="#main-content" className="skip-link">Skip to content</a>
        <Header path={path} recruitingDetail={currentStudy?.status === 'Recruiting'} user={user} onLogin={() => openLogin()} onLogout={logout} loggingOut={loggingOut} />
        {sessionError && <p className="container notice notice-error site-notice" role="alert">{sessionError}</p>}
        <AppBody path={path} catalog={catalog} user={user} loadingSession={loadingSession} openLogin={openLogin} />
        <Footer />
        {login && <TrialLoginDialog initialRole={login.role} onClose={() => setLogin(null)} onLogin={finishLogin} />}
      </div>
    </ThemeContext.Provider>
  )
}
