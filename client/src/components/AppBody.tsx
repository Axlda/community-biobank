import Home from '../pages/Home'
import MedicationHelp from '../pages/MedicationHelp'
import ResearchStudies from '../pages/ResearchStudies'

export default function AppBody({ path }: { path: string }) {
  return (
    <main className="mx-auto w-full max-w-6xl flex-1 px-5 py-10">
      {path === '/' && <Home />}
      {path === '/medication-help' && <MedicationHelp />}
      {path === '/studies' && <ResearchStudies />}

      {!['/', '/medication-help', '/studies'].includes(path) && (
        <section>
          <h1 className="text-3xl font-semibold">Page not found</h1>
          <a href="/" className="mt-4 inline-block text-emerald-900 underline">
            Back to home
          </a>
        </section>
      )}
    </main>
  )
}