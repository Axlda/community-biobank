import Home from '../pages/Home'
import MedicationHelp from '../pages/MedicationHelp'
import ResearchStudies from '../pages/ResearchStudies'
import TrialApplications from '../pages/TrialApplications'

export default function AppBody({ path }: { path: string }) {
  const studyId = /^\/studies\/([^/]+)$/.exec(path)?.[1]
  let page

  if (path === '/') page = <Home />
  else if (path === '/medication-help') page = <MedicationHelp />
  else if (path === '/studies' || studyId) page = <ResearchStudies studyId={studyId} />
  else if (path === '/applications') page = <TrialApplications />
  else page = (
    <section>
      <h1 className="text-3xl font-semibold">Page not found</h1>
      <a href="/" className="mt-4 inline-block underline">Back to home</a>
    </section>
  )

  return <main className="mx-auto w-full max-w-6xl flex-1 px-5 py-10">{page}</main>
}