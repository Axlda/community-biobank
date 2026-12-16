import { Link, useLocation } from 'react-router'
import { useContext } from 'react'
import { type User } from '../api'
import { ThemeContext } from '../ThemeContext'
import Icon from './Icon'

type Props = {
  path: string
  recruitingDetail: boolean
  onLogin: () => void
  onRegister: () => void
  onLogout: () => void
  user: User | null
  loggingOut: boolean
}

export default function Header({ path, recruitingDetail, onLogin, onRegister, onLogout, user, loggingOut }: Props) {
  const { dark, toggleTheme } = useContext(ThemeContext)
  const { search } = useLocation()
  const admin = user?.role === 'admin'
  const links = admin ? [
    { href: '/admin', title: 'Dashboard', active: path === '/admin' && !search },
    { href: '/admin/applications', title: 'Applications', active: path === '/admin/applications' },
    { href: '/admin/users', title: 'Users', active: path === '/admin/users' },
  ] : [
    { href: '/', title: 'Overview', active: path === '/' },
    { href: '/recruiting', title: 'Be a volunteer', active: path === '/recruiting' || recruitingDetail },
    { href: '/studies', title: 'Study Library', active: path.startsWith('/studies') && !recruitingDetail },
    ...(user?.role === 'patient'
      ? [{ href: '/applications', title: 'My Applications', active: path === '/applications' }]
      : []),
    { href: '/qa', title: 'Q&A', active: path === '/qa' || path === '/medication-help' },
  ]


  return (
    <header className="site-header">
      <div className="container header-inner">
        <Link className="wordmark" to={admin ? '/admin' : '/'}>
          Community Biobank
        </Link>
        <nav className="site-nav" aria-label={admin ? 'Admin navigation' : 'Main navigation'}>
          {links.map(({ href, title, active }) => (
            <Link key={href} to={href} aria-current={active ? 'page' : undefined}>{title}</Link>
          ))}
        </nav>
        <div className="header-actions">
          <button className="icon-button theme-switch" type="button" onClick={toggleTheme}
            title={dark ? 'Switch to light mode' : 'Switch to dark mode'}
            aria-label={dark ? 'Switch to light mode' : 'Switch to dark mode'}>
            <Icon name={dark ? 'sun' : 'moon'} size={19} />
          </button>
          {user
            ? <button className="button button-secondary header-login" type="button" disabled={loggingOut}
                onClick={onLogout}>{loggingOut ? 'Signing out…' : admin ? 'Log out' : 'Sign out'}</button>
            : <>
                <button className="button button-secondary header-login" type="button" onClick={onLogin}>Log in</button>
                <button className="button button-primary" type="button" onClick={onRegister}>Register</button>
              </>}
        </div>
      </div>
    </header>
  )
}
