import { useContext } from 'react'
import { ThemeContext } from '../ThemeContext'

const links = [
  { href: '/medication-help', label: 'Q&A' },
  { href: '/studies', label: 'Research studies' },
  { href: '/applications', label: 'Trial demo' },
]

export default function Header({ path }: { path: string }) {
  const { dark, toggleTheme } = useContext(ThemeContext)

  return (
    <header className="border-b border-stone-300 bg-white">
      <nav
        aria-label="Main navigation"
        className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-5 py-5"
      >
        <a href="/" className="text-lg font-semibold text-emerald-900">Community Biobank</a>

        <div className="flex flex-wrap items-center gap-2 text-sm">
  {links.map(({ href, label }) => (
    <a
      key={href}
      href={href}
      aria-current={path === href || path.startsWith(href + '/') ? 'page' : undefined}
      className="ui-button"
    >
      {label}
    </a>
  ))}

  <button
    type="button"
    aria-pressed={dark}
    onClick={toggleTheme}
    className="ui-button"
  >
    Dark mode
  </button>
</div>
      </nav>
    </header>
  )
}