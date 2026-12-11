import { Link } from 'react-router'
import { useContext } from 'react'
import { type User } from '../api'
import { ThemeContext } from '../ThemeContext'
import Icon from './Icon'

type Props = {
  path: string
  recruitingDetail: boolean
  onLogin: () => void
  onLogout: () => void
  user: User | null
  loggingOut: boolean
}

export default function Header({ path, recruitingDetail, onLogin, onLogout, user, loggingOut }: Props) {
  const { dark, toggleTheme } = useContext(ThemeContext)
  const links = [
    { href: '/', title: 'Overview', active: path === '/' },
    { href: '/recruiting', title: 'Be a volunteer', active: path === '/recruiting' || recruitingDetail },
    { href: '/studies', title: 'Study Library', active: path.startsWith('/studies') && !recruitingDetail },
    user?.role === 'admin'
      ? { href: '/admin', title: 'Admin dashboard', active: path === '/admin' || path === '/admin/studies/new' }
      : { href: '/applications', title: 'My Applications', active: path === '/applications' },
    { href: '/qa', title: 'Q&A', active: path === '/qa' || path === '/medication-help' },
  ]

  return (
    <header className="site-header">
      <div className="container header-inner">
        <Link className="wordmark" to="/">
          <span className="wordmark-icon"><Icon name="mark" size={22} /></span>
          Community Biobank
        </Link>
        <nav className="site-nav" aria-label="Main navigation">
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
                onClick={onLogout}>{loggingOut ? 'Signing out…' : 'Sign out'}</button>
            : <button className="button button-secondary header-login" type="button" onClick={onLogin}>Log in</button>}
        </div>
      </div>
    </header>
  )
}
