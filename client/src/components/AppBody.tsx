import { Link, useLocation, useNavigate } from 'react-router'
import type { ReactNode } from 'react'
import type { Role, User } from '../api'
import useApplications from '../hooks/useApplications'
import type { Study, StudyCatalog } from '../hooks/useStudies'
import AddStudy from '../pages/AddStudy'
import ApplicationForm from '../pages/ApplicationForm'
import Home from '../pages/Home'
import MedicationHelp from '../pages/MedicationHelp'
import ResearchStudies from '../pages/ResearchStudies'
import TrialApplications from '../pages/TrialApplications'
import Icon from './Icon'

type Props = {
  path: string
  catalog: StudyCatalog
  user: User | null
  loadingSession: boolean
  openLogin: (role: Role, next?: string) => void
  onSessionInvalid: (user: User) => void
  onStudyAdded: (study: Study) => void
}

export default function AppBody({ path, catalog, user, loadingSession, openLogin, onSessionInvalid, onStudyAdded }: Props) {
  const { search, key } = useLocation()
  const navigate = useNavigate()
  const applicationStudyId = path === '/applications' ? new URLSearchParams(search).get('study') : null
  const isDashboard = (path === '/applications' && !applicationStudyId && user?.role === 'patient') ||
    (path === '/admin' && user?.role === 'admin')
  const applicationList = useApplications(user, isDashboard ? key : null, onSessionInvalid)
  const studyId = /^\/studies\/([^/]+)$/.exec(path)?.[1]
  let page: ReactNode

  function apply(id: number) {
    const destination = `/applications?study=${id}`
    if (user?.role === 'patient') void navigate(destination)
    else openLogin('patient', destination)
  }

  if (path === '/') page = <Home catalog={catalog} />
  else if (path === '/qa' || path === '/medication-help') page = <MedicationHelp />
  else if (path === '/recruiting' || path === '/studies' || studyId) {
    page = <ResearchStudies catalog={catalog} studyId={studyId} onApply={apply}
      view={studyId ? 'detail' : path === '/recruiting' ? 'recruiting' : 'library'} />
  } else if (path === '/applications' || path === '/admin' || path === '/admin/studies/new') {
    const addingStudy = path === '/admin/studies/new'
    const admin = path === '/admin' || addingStudy
    const expectedRole = admin ? 'admin' : 'patient'
    const title = addingStudy ? 'Add study' : admin ? 'Admin dashboard' : applicationStudyId ? 'Apply for screening' : 'My Applications'

    if (loadingSession || user?.role !== expectedRole) {
      page = (
        <section className="container page-content narrow">
          <div className="page-heading"><h1>{title}</h1></div>
          {loadingSession
            ? <p role="status" className="muted">Checking your session…</p>
            : <div className="panel empty-state">
              <p>{admin ? 'Log in with the classroom admin account to manage studies and review applications.' :
                'Log in with the classroom patient account to apply for screening or track an application.'}</p>
              <button className="button button-primary" type="button"
                onClick={() => openLogin(expectedRole, path + search)}>
                {admin ? 'Log in as admin' : 'Log in as patient'} <Icon name="arrow" />
              </button>
            </div>}
        </section>
      )
    } else if (addingStudy) {
      page = <AddStudy onAdded={onStudyAdded} />
    } else if (applicationStudyId) {
      const study = catalog.status === 'ready' && catalog.studies.find(item =>
        String(item.id) === applicationStudyId && item.status === 'Recruiting' && item.demo)
      page = study ? <ApplicationForm key={study.id} study={study}
        onSubmitted={application => applicationList.updateApplications(items => [application, ...items])} /> : (
        <section className="container page-content narrow">
          <div className="page-heading"><h1>Apply for screening</h1></div>
          {catalog.status === 'loading' && <p role="status">Loading study…</p>}
          {catalog.status === 'error' && <p className="notice notice-error" role="alert">{catalog.message}</p>}
          {catalog.status === 'ready' && <div className="panel empty-state">
            <p>This study is unavailable for applications.</p>
            <Link className="text-link" to="/recruiting">Browse recruiting studies</Link>
          </div>}
        </section>
      )
    } else page = <TrialApplications user={user} list={applicationList} />
  } else page = (
    <section className="container page-content">
      <div className="page-heading"><h1>Page not found</h1></div>
      <Link className="text-link" to="/">Back to overview</Link>
    </section>
  )

  return <main id="main-content" tabIndex={-1}>{page}</main>
}
