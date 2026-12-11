import { useEffect, useState } from 'react'
import Header from './components/Header'
import AppBody from './components/AppBody'
import Footer from './components/Footer'
import { ThemeContext } from './ThemeContext'

export default function App() {
  const path = window.location.pathname.replace(/\/+$/, '') || '/'
  const [dark, setDark] = useState(() => localStorage.getItem('biobank-theme') === 'dark')

  useEffect(() => {
    localStorage.setItem('biobank-theme', dark ? 'dark' : 'light')
  }, [dark])

  return (
    <ThemeContext.Provider value={{ dark, toggleTheme: () => setDark(current => !current) }}>
      <div
        data-theme={dark ? 'dark' : 'light'}
        className="app-shell flex min-h-screen flex-col bg-[#f7f5ef] text-stone-950"
      >
        <Header path={path} />
        <AppBody path={path} />
        <Footer />
      </div>
    </ThemeContext.Provider>
  )
}