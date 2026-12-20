import { useCallback, useEffect, useRef, useState } from 'react'
import { useLocation, useNavigate, useNavigationType } from 'react-router'
import Header from './components/Header'
import AppBody from './components/AppBody'
import Footer from './components/Footer'
import TrialLoginDialog from './components/TrialLoginDialog'
import { ThemeContext } from './ThemeContext'
import { api, errorMessage, type Role, type User } from './api'
import useStudies from './hooks/useStudies'
import LogoutDialog from './components/LogoutDialog'
type Login = { role: Role; next?: string; register?: boolean }

export default function App() {
  const [showLogoutDialog, setShowLogoutDialog] = useState(false)
  const location = useLocation()
  const navigate = useNavigate()
  const navigationType = useNavigationType()
  const previousLocation = useRef<typeof location | null>(null)
  const sessionChanged = useRef(false)
  const path = location.pathname.replace(/\/+$/, '') || '/'
  const params = new URLSearchParams(location.search)
  const [dark, setDark] = useState(() => localStorage.getItem('biobank-theme') === 'dark')
  const [user, setUser] = useState<User | null>(null)
  const [loadingSession, setLoadingSession] = useState(true)
  const [sessionError, setSessionError] = useState('')
  const [loggingOut, setLoggingOut] = useState(false)
  const [login, setLogin] = useState<Login | null>(() => params.get('login') === 'reviewer' ? { role: 'admin' } : null)
  const studies = useStudies()
  const { catalog } = studies
  const currentStudy = catalog.status === 'ready'
    ? catalog.studies.find(study => path === `/studies/${study.id}`)
    : undefined
  const pageTitle = currentStudy?.title ?? ({
    '/recruiting': 'Recruiting studies',
    '/studies': 'Study Library',
    '/applications': params.has('study') ? 'Apply for screening' : 'My Applications',
    '/admin': params.has('edit') ? 'Edit study' : params.get('view') === 'studies' ? 'Manage studies' : 'Admin dashboard',
    '/admin/studies/new': 'Add study',
    '/admin/applications': 'Applications',
    '/admin/users': 'Users',
    '/qa': 'Questions & answers',
    '/medication-help': 'Questions & answers',
  } as Record<string, string>)[path]

  useEffect(() => {
    document.title = pageTitle ? `${pageTitle} | Community Biobank` : 'Community Biobank'
  }, [pageTitle])

  useEffect(() => {
    const previous = previousLocation.current
    if (previous === location) return
    const isInitialPage = previous === null
    previousLocation.current = location

    // Typing in the Study Library search only changes ?q=, so keep focus in the search box.
    if (previous?.pathname === location.pathname && path === '/studies') return

    const main = document.getElementById('main-content')
    if (!isInitialPage) main?.focus({ preventScroll: true })

    if (location.hash) {
      document.getElementById(location.hash.slice(1))?.scrollIntoView()
    } else if (!isInitialPage && navigationType !== 'POP') {
      window.scrollTo(0, 0)
    }

    const changedPage = previous && (previous.pathname !== location.pathname || previous.search !== location.search)
    if (changedPage && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      const animation = main?.animate(
        [{ opacity: .62, transform: 'translateY(5px)' }, { opacity: 1, transform: 'translateY(0)' }],
        { duration: 190, easing: 'ease-out' },
      )
      return () => animation?.cancel()
    }
  }, [location, navigationType, path])

  useEffect(() => {
    localStorage.setItem('biobank-theme', dark ? 'dark' : 'light')
    document.documentElement.style.colorScheme = dark ? 'dark' : 'light'
  }, [dark])

  useEffect(() => {
    const controller = new AbortController()
    api<{ user: User | null }>('/api/session', { signal: controller.signal })
      .then(result => { if (!controller.signal.aborted && !sessionChanged.current) setUser(result.user) })
      .catch(error => { if (!controller.signal.aborted && !sessionChanged.current) setSessionError(errorMessage(error)) })
      .finally(() => { if (!controller.signal.aborted) setLoadingSession(false) })
    return () => controller.abort()
  }, [])

  const clearExpiredSession = useCallback((account: User) => {
    setUser(current => current === account ? null : current)
  }, [])

  function openLogin(role: Role = 'patient', next?: string) {
    setLogin({ role, next })
  }

  function finishLogin(account: User) {
    sessionChanged.current = true
    setLoadingSession(false)
    setUser(account)
    setSessionError('')
    setLogin(null)
    const onAdminPage = path === '/admin' || path.startsWith('/admin/')
    const next = account.role === 'admin'
      ? onAdminPage ? location.pathname + location.search : '/admin'
      : onAdminPage ? '/applications' : login?.next
    if (next && next !== location.pathname + location.search) void navigate(next)
  }

  function openRegistration() {
    setLogin({ role: 'patient', register: true })
  }

  async function logout() {
  setLoggingOut(true)
  setSessionError('')

  try {
    await api('/api/session', { method: 'DELETE', body: '{}' })
    sessionChanged.current = true
    setUser(null)

    if (path === '/admin' || path.startsWith('/admin/')) {
      void navigate('/')
    }
  } catch (error) {
    setSessionError(errorMessage(error))
  } finally {
    setLoggingOut(false)
    setShowLogoutDialog(false)
  }
}

  return (
    <ThemeContext.Provider value={{ dark, toggleTheme: () => setDark(current => !current) }}>
      <div data-theme={dark ? 'dark' : 'light'} className="app-shell">
        <a href="#main-content" className="skip-link">Skip to content</a>
        <Header path={path} recruitingDetail={currentStudy?.status === 'Recruiting'} user={user} onLogin={() => openLogin()} onRegister={openRegistration} onLogout={() => setShowLogoutDialog(true)} loggingOut={loggingOut} />
        {sessionError && <p className="container notice notice-error site-notice" role="alert">{sessionError}</p>}
        <AppBody key={user?.username ?? 'guest'} path={path} studies={studies} user={user}
          loadingSession={loadingSession} openLogin={openLogin} onSessionInvalid={clearExpiredSession} />
        <Footer admin={user?.role === 'admin'} />
        {showLogoutDialog && user && (
        <LogoutDialog
          onClose={() => setShowLogoutDialog(false)}
          onConfirm={logout}
          loggingOut={loggingOut}
        />
      )}
        {login && <TrialLoginDialog initialRole={login.role} initialRegister={login.register} onClose={() => setLogin(null)} onLogin={finishLogin} />}
      </div>
    </ThemeContext.Provider>
  )
}
