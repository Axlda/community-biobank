import { Link, useLocation, useNavigate } from 'react-router'
import type { ReactNode } from 'react'
import type { Role, User } from '../api'
import useApplications from '../hooks/useApplications'
import type { StudyCatalogActions } from '../hooks/useStudies'
import AdminUsers from '../pages/AdminUsers'
import StudyForm from '../pages/StudyForm'
import ManageStudies from '../pages/ManageStudies'
import ApplicationForm from '../pages/ApplicationForm'
import Home from '../pages/Home'
import MedicationHelp from '../pages/MedicationHelp'
import ResearchStudies from '../pages/ResearchStudies'
import TrialApplications from '../pages/TrialApplications'
import Icon from './Icon'

type Props = {
  path: string
  studies: StudyCatalogActions
  user: User | null
  loadingSession: boolean
  openLogin: (role: Role, next?: string) => void
  onSessionInvalid: (user: User) => void
}

export default function AppBody({ path, studies, user, loadingSession, openLogin, onSessionInvalid }: Props) {
  const { search, key } = useLocation()
  const navigate = useNavigate()
  const { catalog } = studies
  const params = new URLSearchParams(search)
  const applicationStudyId = path === '/applications' ? params.get('study') : null
  const managingStudies = path === '/admin' && params.get('view') === 'studies'
  const editingStudyId = path === '/admin' ? params.get('edit') : null
  const queuePage = path === '/admin/applications'
  const usersPage = path === '/admin/users'
  const needsApplications = (path === '/applications' && user?.role === 'patient') ||
    ((queuePage || (path === '/admin' && !managingStudies && editingStudyId === null)) && user?.role === 'admin')
  const applicationList = useApplications(user, needsApplications ? key : null, onSessionInvalid)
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
  } else if (path === '/applications' || path === '/admin' || path === '/admin/studies/new' || queuePage || usersPage) {
    const addingStudy = path === '/admin/studies/new'
    const admin = path === '/admin' || addingStudy || queuePage || usersPage
    const expectedRole = admin ? 'admin' : 'patient'
    const adminTitle = queuePage ? 'Applications' : usersPage ? 'Users' : addingStudy ? 'Add study' : editingStudyId !== null ? 'Edit study' : managingStudies ? 'Manage studies' : 'Admin dashboard'
    const title = admin ? adminTitle : applicationStudyId ? 'Apply for screening' : 'My Applications'

    if (loadingSession || user?.role !== expectedRole) {
      page = (
        <section className="container page-content narrow">
          <div className="page-heading"><h1>{title}</h1></div>
          {loadingSession
            ? <p role="status" className="muted">Checking your session…</p>
            : <div className="panel empty-state">
              <p>{admin ? 'Log in with the classroom admin account to manage studies and review applications.' :
                'Log in or create a volunteer account to apply for screening or track an application.'}</p>
              <button className="button button-primary" type="button"
                onClick={() => openLogin(expectedRole, path + search)}>
                {admin ? 'Log in as admin' : 'Log in as patient'} <Icon name="arrow" />
              </button>
            </div>}
        </section>
      )
    } else if (usersPage) {
      page = <AdminUsers user={user} onSessionInvalid={onSessionInvalid} />
    } else if (addingStudy) {
      page = <StudyForm onSaved={studies.saveStudy} refreshStudies={studies.refresh} />
    } else if (editingStudyId !== null) {
      const study = catalog.status === 'ready' && catalog.studies.find(item => String(item.id) === editingStudyId)
      page = study ? <StudyForm key={study.id} study={study} onSaved={studies.saveStudy} refreshStudies={studies.refresh} /> : (
        <section className="container page-content narrow">
          <div className="page-heading"><h1>Edit study</h1></div>
          {catalog.status === 'loading' && <p role="status">Loading study…</p>}
          {catalog.status === 'error' && <p className="notice notice-error" role="alert">{catalog.message}</p>}
          {catalog.status === 'ready' && <p>This study is no longer in the catalog.</p>}
          <Link className="text-link" to="/admin?view=studies">Back to Manage studies</Link>
        </section>
      )
    } else if (managingStudies) {
      page = <ManageStudies studies={studies} />
    } else if (applicationStudyId) {
      const study = catalog.status === 'ready' && catalog.studies.find(item =>
        String(item.id) === applicationStudyId && item.status === 'Recruiting' && item.demo)
      page = study ? <ApplicationForm key={study.id} study={study} list={applicationList} /> : (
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
    } else page = <TrialApplications user={user} list={applicationList} catalog={catalog} queuePage={queuePage} />
  } else page = (
    <section className="container page-content">
      <div className="page-heading"><h1>Page not found</h1></div>
      <Link className="text-link" to="/">Back to overview</Link>
    </section>
  )

  return <main id="main-content" tabIndex={-1}>{page}</main>
}
