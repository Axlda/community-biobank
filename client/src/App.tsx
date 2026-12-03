import MedicationHelp from './pages/MedicationHelp'
import ResearchStudies from './pages/ResearchStudies'
import FadeContent from './components/FadeContent'

function Home() {
  return (
    <FadeContent trigger="mount" duration={0.8} delay={0.2}>
      <section className="max-w-3xl py-10 sm:py-16" aria-labelledby="home-title">
        <p className="font-medium text-emerald-800">
          Sarajevo, Bosnia and Herzegovina
        </p>
        <h1
          id="home-title"
          className="mt-3 text-4xl font-semibold tracking-tight sm:text-6xl"
        >
          Help with medication costs and a guide to health research
        </h1>
        <p className="mt-5 max-w-xl text-lg leading-relaxed text-stone-700">
          Find out where to ask about medication costs, or learn what taking
          part in a research study could involve.
        </p>
      </section>

      <div className="grid gap-5 md:grid-cols-2">
        <section className="rounded-xl border border-stone-300 bg-white p-6 sm:p-8">
          <h2 className="text-2xl font-semibold">Medication help</h2>
          <p className="mt-3 leading-relaxed text-stone-700">
            Find resources you can use without an account or taking part in research.
          </p>
          <a
            href="/medication-help"
            className="mt-6 inline-block rounded-md bg-emerald-900 px-4 py-2.5 font-medium text-white hover:bg-emerald-800"
          >
            Find medication help
          </a>
        </section>

        <section className="rounded-xl border border-stone-300 bg-white p-6 sm:p-8">
          <h2 className="text-2xl font-semibold">Research studies</h2>
          <p className="mt-3 leading-relaxed text-stone-700">
            Learn about sample donation, clinical trials, and the costs to ask
            about before deciding whether to participate.
          </p>
          <a
            href="/studies"
            className="mt-6 inline-block rounded-md border border-emerald-900 px-4 py-2.5 font-medium text-emerald-900 hover:bg-emerald-50"
          >
            Explore research studies
          </a>
        </section>
      </div>

      <section className="mt-12 border-t border-stone-300 pt-8">
        <h2 className="text-2xl font-semibold">Taking part is your choice</h2>
        <p className="mt-3 max-w-xl leading-relaxed text-stone-700">
          You can browse medication resources without joining a study.
          If a study interests you, you can ask the team for more information
          and decide whether to take part later.
        </p>
      </section>
    </FadeContent>
  )
}

export default function App() {
  const path = window.location.pathname

  return (
    <div className="flex min-h-screen flex-col bg-[#f7f5ef] text-stone-950">
      <header className="border-b border-stone-300 bg-white">
        <nav
          aria-label="Main navigation"
          className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-5 py-5"
        >
          <a href="/" className="text-lg font-semibold text-emerald-900">
            Community Biobank
          </a>
          <div className="flex flex-wrap gap-x-5 gap-y-2 text-sm font-medium">
            <a
              href="/medication-help"
              aria-current={path === '/medication-help' ? 'page' : undefined}
              className="hover:underline aria-[current=page]:underline"
            >
              Medication help
            </a>
            <a
              href="/studies"
              aria-current={path === '/studies' ? 'page' : undefined}
              className="hover:underline aria-[current=page]:underline"
            >
              Research studies
            </a>
          </div>
        </nav>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-5 py-10">
        {path === '/medication-help' && <MedicationHelp />}
        {path === '/studies' && <ResearchStudies />}
        {path === '/' && <Home />}
        {!['/', '/medication-help', '/studies'].includes(path) && (
          <section>
            <h1 className="text-3xl font-semibold">Page not found</h1>
            <a href="/" className="mt-4 inline-block text-emerald-900 underline">
              Back to home
            </a>
          </section>
        )}
      </main>

      <footer className="border-t border-stone-300">
        <p className="mx-auto max-w-6xl px-5 py-5 text-sm text-stone-700">
          Community Biobank · CS412 student prototype
        </p>
      </footer>
    </div>
  )
}