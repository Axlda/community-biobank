const { requireRole } = require('./session.cjs')

const initialStudies = [
  {
    id: 1,
    title: 'Community Health Sample Study',
    studyType: 'Biobank study',
    summary: 'A fictional example of how donated samples could support research.',
    status: 'Completed',
    demo: true,
    topics: ['diabetes', 'sample donation'],
    methods: 'The fictional team compared sample collection records across two clinics.',
    findings: 'In the demo results, the clinic using appointment reminders recorded fewer missed visits.',
  },
  {
    id: 2,
    title: 'Community Treatment Study',
    studyType: 'Clinical trial',
    summary: 'A fictional recruiting trial for adults with type 2 diabetes.',
    status: 'Recruiting',
    demo: true,
    topics: ['diabetes', 'type 2 diabetes'],
    methods: 'This fictional trial illustrates how researchers might compare two treatment groups.',
    eligibility: 'The example study team screens adults with a documented type 2 diabetes diagnosis.',
    visits: 'Participants attend study visits at the biobank in Sarajevo. The study team explains the schedule during screening. If your assigned group includes study medication, it is provided at the biobank after enrollment.',
    compensation: 'The fictional study plan offers 25 BAM total per attended visit for time and travel.',
  },
  {
    id: 3,
    title: 'Diabetes Prevention Program',
    studyType: 'Clinical trial',
    summary: 'A published study on preventing type 2 diabetes in adults at high risk.',
    status: 'Completed',
    demo: false,
    topics: ['diabetes', 'prevention'],
    methods: 'Researchers randomly assigned 3,234 adults at high risk of diabetes to intensive lifestyle changes, metformin, or placebo.',
    findings: 'Over an average of 2.8 years, diabetes incidence was 58% lower in the lifestyle group and 31% lower in the metformin group compared with placebo.',
    paperUrl: 'https://pubmed.ncbi.nlm.nih.gov/11832527/',
  },
]

function inTransaction(db, action) {
  db.exec('BEGIN IMMEDIATE')
  try {
    const result = action()
    db.exec('COMMIT')
    return result
  } catch (error) {
    db.exec('ROLLBACK')
    throw error
  }
}

function readText(value, max, label, required = false) {
  if (value != null && typeof value !== 'string') throw new Error(`Enter text for ${label}.`)
  const text = value?.trim()
  if (required && !text) throw new Error(`Enter ${label}.`)
  if (text?.length > max) throw new Error(`Use up to ${max} characters for ${label}.`)
  return text || null
}

function readStudy(body) {
  const { status, demo } = body ?? {}
  if (status !== 'Recruiting' && status !== 'Completed') throw new Error('Choose where to publish the study.')
  if (status === 'Completed' && typeof demo !== 'boolean') throw new Error('Choose whether this is a published study or a fictional example.')

  const recruiting = status === 'Recruiting'
  const title = readText(body.title, 160, 'a study title', true)
  const studyType = readText(body.studyType, 80, 'the study type') || (recruiting ? 'Clinical trial' : 'Research study')
  const summary = readText(body.summary, 800, 'a short summary', true)
  const topicList = readText(body.topics, 300, 'at least one topic', true)
  const topics = [...new Set(topicList.split(',').map(topic => topic.trim().toLowerCase()).filter(Boolean))]
  if (!topics.length) throw new Error('Enter at least one topic.')

  const address = readText(body.paperUrl, 1600, 'the optional link')
  const link = address ? URL.parse(address) : null
  if (address && (!link || !['https:', 'http:'].includes(link.protocol) || link.username || link.password)) {
    throw new Error('Enter a link that starts with https:// or http://.')
  }

  return {
    status, demo: recruiting || demo, title, studyType, summary, topics,
    paperUrl: link?.href ?? null,
    methods: readText(body.methods, 1600, recruiting ? 'the study design' : 'the study methods', !recruiting),
    findings: recruiting ? null : readText(body.findings, 1600, 'the key findings', true),
    eligibility: recruiting ? readText(body.eligibility, 1000, 'the eligibility criteria', true) : null,
    visits: recruiting ? readText(body.visits, 1000, 'what participation involves', true) : null,
    compensation: recruiting ? readText(body.compensation, 500, 'the compensation details') : null,
  }
}

function registerStudies(app, db) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS studies (
      id INTEGER PRIMARY KEY,
      title TEXT NOT NULL,
      study_type TEXT NOT NULL,
      summary TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS study_details (
      study_id INTEGER PRIMARY KEY REFERENCES studies (id),
      status TEXT NOT NULL CHECK (status IN ('Recruiting', 'Completed')),
      demo INTEGER NOT NULL CHECK (demo IN (0, 1)),
      topics TEXT NOT NULL CHECK (json_valid(topics)),
      methods TEXT,
      findings TEXT,
      paper_url TEXT,
      eligibility TEXT,
      visits TEXT,
      compensation TEXT,
      submission_id TEXT UNIQUE,
      version INTEGER NOT NULL DEFAULT 1,
      deleted_at TEXT
    );
  `)

  const seedStudy = db.prepare('INSERT OR IGNORE INTO studies (id, title, study_type, summary) VALUES (?, ?, ?, ?)')
  const insertStudy = db.prepare('INSERT INTO studies (title, study_type, summary) VALUES (?, ?, ?)')
  const insertDetails = db.prepare(`
    INSERT INTO study_details (
      study_id, status, demo, topics, methods, findings, paper_url, eligibility, visits, compensation, submission_id
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT (study_id) DO NOTHING
  `)

  function saveDetails(id, study) {
    insertDetails.run(id, study.status, Number(study.demo), JSON.stringify(study.topics),
      study.methods ?? null, study.findings ?? null, study.paperUrl ?? null,
      study.eligibility ?? null, study.visits ?? null, study.compensation ?? null, study.submissionId ?? null)
  }

  inTransaction(db, () => {
    const columns = new Set(db.prepare('PRAGMA table_info(study_details)').all().map(column => column.name))
    if (!columns.has('version')) db.exec('ALTER TABLE study_details ADD COLUMN version INTEGER NOT NULL DEFAULT 1')
    if (!columns.has('deleted_at')) db.exec('ALTER TABLE study_details ADD COLUMN deleted_at TEXT')
    for (const study of initialStudies) {
      seedStudy.run(study.id, study.title, study.studyType, study.summary)
      saveDetails(study.id, study)
    }
  })

  const select = `
    SELECT studies.id, title, study_type, summary, status, demo, topics, version,
      methods, findings, paper_url AS paperUrl, eligibility, visits, compensation
    FROM studies JOIN study_details ON study_id = studies.id
    WHERE deleted_at IS NULL
  `
  const list = db.prepare(`${select} ORDER BY studies.id`)
  const find = db.prepare(`${select} AND studies.id = ?`)
  const findSubmission = db.prepare('SELECT study_id FROM study_details WHERE submission_id = ?')
  const findRecruiting = db.prepare(`
    SELECT 1 FROM study_details WHERE study_id = ? AND status = 'Recruiting' AND demo = 1 AND deleted_at IS NULL
  `)
  const updateStudy = db.prepare('UPDATE studies SET title = ?, study_type = ?, summary = ? WHERE id = ?')
  const updateDetails = db.prepare(`
    UPDATE study_details SET status = ?, demo = ?, topics = ?, methods = ?, findings = ?, paper_url = ?,
      eligibility = ?, visits = ?, compensation = ?, version = version + 1
    WHERE study_id = ?
  `)
  const deleteStudy = db.prepare(`
    UPDATE study_details SET deleted_at = ?, version = version + 1
    WHERE study_id = ? AND version = ? AND deleted_at IS NULL
  `)

  function publicStudy(row) {
    return { ...row, demo: Boolean(row.demo), topics: JSON.parse(row.topics) }
  }

  app.get('/api/studies', (_req, res) => {
    res.json(list.all().map(publicStudy))
  })

  app.post('/api/admin/studies', requireRole('admin'), (req, res) => {
    const { submissionId } = req.body ?? {}
    if (typeof submissionId !== 'string' || !/^[\da-f]{8}(?:-[\da-f]{4}){3}-[\da-f]{12}$/i.test(submissionId)) {
      return res.status(400).json({ message: 'Reload the study form and try again.' })
    }
    let study
    try {
      study = readStudy(req.body)
    } catch (error) {
      return res.status(400).json({ message: error.message })
    }

    const result = inTransaction(db, () => {
      const previous = findSubmission.get(submissionId)
      if (previous) return { id: previous.study_id, created: false }

      const { lastInsertRowid: id } = insertStudy.run(study.title, study.studyType, study.summary)
      saveDetails(id, { ...study, submissionId })
      return { id, created: true }
    })

    const published = find.get(result.id)
    if (!published) return res.status(410).json({ message: 'This study was already created and then deleted.' })
    res.status(result.created ? 201 : 200).json({ study: publicStudy(published) })
  })

  app.patch('/api/admin/studies/:id', requireRole('admin'), (req, res) => {
    const id = Number(req.params.id)
    const version = req.body?.version
    if (!Number.isSafeInteger(id) || id < 1 || !Number.isSafeInteger(version) || version < 1) {
      return res.status(400).json({ message: 'Choose a study from the catalog and try again.' })
    }

    let study
    try {
      study = readStudy(req.body)
    } catch (error) {
      return res.status(400).json({ message: error.message })
    }

    const result = inTransaction(db, () => {
      const previous = find.get(id)
      if (!previous) return { status: 404, message: 'This study is no longer in the catalog.' }
      if (previous.version !== version) return { status: 409, message: 'This study has changed. Reopen it from Manage studies and try again.' }

      updateStudy.run(study.title, study.studyType, study.summary, id)
      updateDetails.run(study.status, Number(study.demo), JSON.stringify(study.topics), study.methods, study.findings,
        study.paperUrl, study.eligibility, study.visits, study.compensation, id)
      return { status: 200, study: publicStudy(find.get(id)) }
    })

    const { status, ...body } = result
    res.status(status).json(body)
  })

  app.delete('/api/admin/studies/:id', requireRole('admin'), (req, res) => {
    const id = Number(req.params.id)
    const version = req.body?.version
    if (!Number.isSafeInteger(id) || id < 1 || !Number.isSafeInteger(version) || version < 1 || req.body?.confirm !== true) {
      return res.status(400).json({ message: 'Confirm which study you want to delete.' })
    }

    const result = deleteStudy.run(new Date().toISOString(), id, version)
    if (!result.changes && find.get(id)) {
      return res.status(409).json({ message: 'This study has changed. Review its current details before deleting it.' })
    }
    res.status(204).end()
  })

  return id => Number.isSafeInteger(id) && Boolean(findRecruiting.get(id))
}

module.exports = registerStudies
