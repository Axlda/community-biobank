import Header from './components/Header'
import AppBody from './components/AppBody'
import Footer from './components/Footer'

export default function App() {
  const path = window.location.pathname

  return (
    <div className="flex min-h-screen flex-col bg-[#f7f5ef] text-stone-950">
      <Header path={path} />
      <AppBody path={path} />
      <Footer />
    </div>
  )
}