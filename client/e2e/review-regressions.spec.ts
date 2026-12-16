import { expect, test, type Page } from '@playwright/test'
import type { Study } from '../src/hooks/useStudies'

async function logIn(page: Page, role: 'patient' | 'admin') {
  const dialog = page.getByRole('dialog')
  await dialog.getByLabel('Username').fill(role === 'admin' ? 'admin_1' : 'patient_1')
  await dialog.getByLabel('Password', { exact: true }).fill(role === 'admin' ? 'TestAdmin123' : 'TestPatient123')
  await dialog.getByRole('button', { name: `Log in as ${role}`, exact: true }).click()
}

test('switching study destinations keeps both drafts separate', async ({ page }) => {
  await page.goto('/admin/studies/new')
  await page.getByRole('main').getByRole('button', { name: 'Log in as admin' }).click()
  await logIn(page, 'admin')

  const destination = page.getByLabel('Publish to')
  await page.getByLabel('Study title').fill('Classroom Visit Follow-up')
  await page.getByLabel('Topics', { exact: true }).fill('study visits')
  await page.getByLabel('Short summary').fill('A fictional classroom example.')
  await page.getByLabel('Who can apply').fill('Adults in Sarajevo.')
  await page.getByLabel('What participation involves').fill('One visit at the biobank.')
  await page.getByLabel('Compensation (optional)').fill('Fictional travel reimbursement.')

  await destination.selectOption('Completed')
  const methods = page.getByLabel('Methods', { exact: true })
  const findings = page.getByLabel('Key findings', { exact: true })
  await expect(methods).toHaveValue('')
  await expect(findings).toHaveValue('')
  await methods.fill('Researchers compared two fictional visit schedules.')
  await findings.fill('The shorter schedule had higher attendance.')

  await destination.selectOption('Recruiting')
  await expect(page.getByLabel('Who can apply')).toHaveValue('Adults in Sarajevo.')
  await expect(page.getByLabel('What participation involves')).toHaveValue('One visit at the biobank.')
  await expect(page.getByLabel('Compensation (optional)')).toHaveValue('Fictional travel reimbursement.')

  await destination.selectOption('Completed')
  await expect(methods).toHaveValue('Researchers compared two fictional visit schedules.')
  await expect(findings).toHaveValue('The shorter schedule had higher attendance.')
  await page.getByRole('button', { name: 'Publish study' }).click()
  await expect(page.getByText('Study added to the Study Library.')).toBeVisible()
  await expect(page.getByText('The shorter schedule had higher attendance.')).toBeVisible()
})

test('an edit conflict refreshes the catalog so an admin can reopen the latest version', async ({ page }) => {
  await page.goto('/admin?edit=3')
  await page.getByRole('main').getByRole('button', { name: 'Log in as admin' }).click()
  await logIn(page, 'admin')
  await expect(page.getByLabel('Study title')).toHaveValue('Diabetes Prevention Program')

  const catalog = await page.request.get('/api/studies')
  expect(catalog.ok()).toBe(true)
  const studies: Study[] = await catalog.json()
  const study = studies.find(item => item.id === 3)
  if (!study) throw new Error('Expected the seeded completed study.')
  const latestTitle = 'Diabetes Prevention Program Results'
  const edit = await page.request.patch('/api/admin/studies/3', {
    data: { ...study, title: latestTitle, studyType: study.study_type, topics: study.topics.join(',') },
  })
  expect(edit.ok()).toBe(true)

  await page.getByLabel('Study title').fill('My earlier draft')
  await page.getByRole('button', { name: 'Save changes' }).click()
  await expect(page.getByRole('alert')).toContainText('This study has changed.')
  await expect(page.getByLabel('Study title')).toHaveValue('My earlier draft')
  await expect(page.getByRole('button', { name: 'Save changes' })).toBeDisabled()
  await page.getByRole('main').getByRole('link', { name: 'Manage studies' }).click()
  await page.getByRole('link', { name: `Edit ${latestTitle}` }).click()
  await expect(page.getByLabel('Study title')).toHaveValue(latestTitle)

  await page.getByLabel('Short summary').fill('Updated after reopening the current study.')
  await page.getByRole('button', { name: 'Save changes' }).click()
  await expect(page.getByText('Study changes saved.')).toBeVisible()
})

test('a patient with an active application is directed to My Applications', async ({ page }) => {
  await page.goto('/studies/2')
  await page.getByRole('button', { name: 'Apply for screening' }).click()
  await logIn(page, 'patient')

  await page.getByLabel('Full name').fill('Amira Test')
  await page.getByLabel('Email address').fill('amira@example.com')
  await page.getByLabel('Fictional age').fill('46')
  await page.getByLabel('Diagnosis status').selectOption('Type 2 diabetes')
  await page.getByLabel('Relevant medical history').fill('Fictional medical history for the classroom.')
  await page.getByRole('button', { name: 'Submit application' }).click()
  await expect(page.getByText('Pending review', { exact: true })).toBeVisible()

  await page.getByRole('link', { name: 'Study details and compensation' }).click()
  await page.getByRole('button', { name: 'Apply for screening' }).click()
  await expect(page.getByText('You already have an active application for this study.')).toBeVisible()
  await expect(page.getByLabel('Full name')).toHaveCount(0)
  await page.getByRole('link', { name: 'Go to My Applications' }).click()
  await expect(page.getByText('Pending review', { exact: true })).toBeVisible()

  await page.getByRole('button', { name: 'Cancel application', exact: true }).click()
  await page.getByRole('dialog').getByRole('button', { name: 'Cancel application', exact: true }).click()
  await expect(page.getByText('Application canceled', { exact: true })).toBeVisible()
  await page.getByRole('link', { name: 'Study details and compensation' }).click()
  await page.getByRole('button', { name: 'Apply for screening' }).click()
  await expect(page.getByLabel('Full name')).toBeVisible()
})

test('volunteer registration and staff navigation support account and application management', async ({ page }) => {
  await page.goto('/studies/2')
  await page.getByRole('button', { name: 'Apply for screening' }).click()
  await page.getByRole('button', { name: 'Create a volunteer account' }).click()
  await page.getByLabel('Fictional name').fill('Zara Classroom')
  await page.getByLabel('Username').fill('zara_classroom')
  await page.getByLabel('Password', { exact: true }).fill('Volunteer123')
  await page.getByRole('button', { name: 'Create account', exact: true }).click()

  await page.getByLabel('Full name').fill('Zara Classroom')
  await page.getByLabel('Email address').fill('zara@example.com')
  await page.getByLabel('Fictional age').fill('40')
  await page.getByLabel('Diagnosis status').selectOption('Type 2 diabetes')
  await page.getByLabel('Relevant medical history').fill('Fictional record.')
  await page.getByRole('button', { name: 'Submit application' }).click()
  await expect(page.getByText('Pending review', { exact: true })).toBeVisible()
  await page.getByRole('button', { name: 'Sign out' }).click()

  await page.getByRole('banner').getByRole('button', { name: 'Log in', exact: true }).click()
  await page.getByRole('button', { name: 'Log in as admin', exact: true }).click()
  await logIn(page, 'admin')
  await expect(page).toHaveURL(/\/admin$/)
  const nav = page.getByRole('navigation', { name: 'Admin navigation' })
  await expect(nav.getByRole('link', { name: 'Overview' })).toHaveCount(0)
  await nav.getByRole('link', { name: 'Applications' }).click()
  await page.getByLabel('Application status').selectOption('submitted')
  const card = page.getByRole('article').filter({ hasText: 'Zara Classroom' })
  await expect(page.getByRole('article').first()).toContainText('Zara Classroom')
  await card.getByText('Review application', { exact: true }).click()
  await card.getByRole('button', { name: 'Invite for screening' }).click()
  await expect(card).toHaveCount(0)
  await page.getByLabel('Application status').selectOption('invited')
  await expect(card.getByText('Invited for screening', { exact: true })).toBeVisible()

  await nav.getByRole('link', { name: 'Users' }).click()
  await page.getByRole('searchbox', { name: 'Search by username' }).fill('zara_')
  const row = page.getByRole('listitem').filter({ hasText: 'zara_classroom' })
  await row.getByRole('button', { name: 'Deactivate', exact: true }).click()
  await page.getByRole('dialog').getByRole('button', { name: 'Deactivate account' }).click()
  await expect(row.getByText('Inactive', { exact: true })).toBeVisible()
  await row.getByRole('button', { name: 'Reactivate', exact: true }).click()
  await page.getByRole('dialog').getByRole('button', { name: 'Reactivate account' }).click()
  await expect(row.getByText('Active', { exact: true })).toBeVisible()

  await page.getByRole('button', { name: 'Log out', exact: true }).click()
  await expect(page).toHaveURL(/\/$/)
  await expect(page.getByRole('navigation', { name: 'Main navigation' }).getByRole('link', { name: 'Overview' })).toBeVisible()
})

test('Swagger UI loads the same-origin API description', async ({ page }) => {
  await page.goto('/api/docs')
  await expect(page.getByRole('heading', { name: 'Community Biobank API' })).toBeVisible()
  await expect(page.getByText('/admin/users', { exact: true })).toBeVisible()
  const studies = page.locator('.opblock').filter({ has: page.getByText('/studies', { exact: true }) })
  await studies.locator('.opblock-summary-control').click()
  await studies.getByRole('button', { name: 'Try it out' }).click()
  const response = page.waitForResponse(response => response.url().endsWith('/api/studies'))
  await studies.getByRole('button', { name: 'Execute' }).click()
  expect((await response).ok()).toBe(true)
  await expect(studies.getByText(/Community Health Sample Study/)).toBeVisible()
})
