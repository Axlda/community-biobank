const express = require('express')
const { DatabaseSync } = require('node:sqlite')
const path = require('node:path')
const { existsSync } = require('node:fs')
const { registerSessions } = require('./session.cjs')
const registerApplications = require('./applications.cjs')

const details = {
  1: {
    status: 'Completed',
    demo: true,
    topics: ['diabetes', 'sample donation'],
    methods: 'The fictional team compared sample collection records across two clinics.',
    findings: 'In the demo results, the clinic using appointment reminders recorded fewer missed visits.',
  },
  2: {
    status: 'Recruiting',
    demo: true,
    topics: ['diabetes', 'type 2 diabetes'],
    methods: 'This fictional trial illustrates how researchers might compare two treatment groups.',
    eligibility: 'The example study team screens adults with a documented type 2 diabetes diagnosis.',
    visits: 'Participants attend study visits at the biobank in Sarajevo. The study team explains the schedule during screening. If your assigned group includes study medication, it is provided at the biobank after enrollment.',
    compensation: 'The fictional study plan offers 25 BAM total per attended visit for time and travel.',
  },
  3: {
    status: 'Completed',
    demo: false,
    topics: ['diabetes', 'prevention'],
    methods: 'Researchers randomly assigned 3,234 adults at high risk of diabetes to intensive lifestyle changes, metformin, or placebo.',
    findings: 'Over an average of 2.8 years, diabetes incidence was 58% lower in the lifestyle group and 31% lower in the metformin group compared with placebo.',
    paperUrl: 'https://pubmed.ncbi.nlm.nih.gov/11832527/',
  },
}

function createApp(databasePath = process.env.BIOBANK_DB_PATH || path.join(__dirname, 'biobank.db')) {
  const app = express()
  const db = new DatabaseSync(databasePath)

  app.disable('x-powered-by')
  db.exec('PRAGMA foreign_keys = ON; PRAGMA busy_timeout = 5000;')

  db.exec(`
    CREATE TABLE IF NOT EXISTS studies (
      id INTEGER PRIMARY KEY,
      title TEXT NOT NULL,
      study_type TEXT NOT NULL,
      summary TEXT NOT NULL
    );

    INSERT OR IGNORE INTO studies (id, title, study_type, summary) VALUES
      (1, 'Community Health Sample Study', 'Biobank study',
       'A fictional example of how donated samples could support research.'),
      (2, 'Community Treatment Study', 'Clinical trial',
       'A fictional recruiting trial for adults with type 2 diabetes.'),
      (3, 'Diabetes Prevention Program', 'Clinical trial',
       'A published study on preventing type 2 diabetes in adults at high risk.');
  `)

  app.get('/api/studies', (_req, res) => {
    const studies = db.prepare('SELECT * FROM studies WHERE id IN (1, 2, 3) ORDER BY id').all()
    res.json(studies.map(study => ({ ...study, ...details[study.id] })))
  })

  app.use('/api', (req, res, next) => {
    res.set('Cache-Control', 'no-store')
    if (['POST', 'PATCH', 'DELETE'].includes(req.method) && !req.is('application/json')) {
      return res.status(415).json({ message: 'Send a JSON request.' })
    }
    next()
  })
  app.use('/api', express.json({ limit: '8kb' }))
  registerSessions(app, db)
  const recruitingStudyIds = new Set(Object.keys(details).map(Number).filter(id => {
    return details[id].status === 'Recruiting' && details[id].demo
  }))
  registerApplications(app, db, recruitingStudyIds)

  app.use('/api', (_req, res) => {
    res.status(404).json({ message: 'API route not found.' })
  })

  const clientDirectory = path.join(__dirname, '../client/dist')
  const clientIndex = path.join(clientDirectory, 'index.html')
  if (existsSync(clientIndex)) {
    app.use(express.static(clientDirectory))
    app.get('/{*path}', (req, res) => {
      if (path.extname(req.path)) return res.sendStatus(404)
      res.sendFile(clientIndex)
    })
  }

  app.use((error, _req, res, _next) => {
    if (error.type === 'entity.too.large') {
      return res.status(413).json({ message: 'The request was too large.' })
    }
    if (error.type === 'entity.parse.failed') {
      return res.status(400).json({ message: 'The request was not valid JSON.' })
    }
    console.error(error)
    res.status(500).json({ message: 'Something went wrong. Please try again.' })
  })

  return { app, db }
}

if (require.main === module) {
  const { app } = createApp()
  const port = Number(process.env.PORT || 3001)
  const host = process.env.HOST || 'localhost'
  app.listen(port, host, () => {
    console.log(`Community Biobank is listening at http://${host}:${port}`)
  })
}

module.exports = { createApp }
