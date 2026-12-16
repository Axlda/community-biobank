const express = require('express')
const { DatabaseSync } = require('node:sqlite')
const path = require('node:path')
const { existsSync } = require('node:fs')
const { registerSessions } = require('./session.cjs')
const registerApplications = require('./applications.cjs')
const registerStudies = require('./studies.cjs')
const registerDocs = require('./docs.cjs')

function createApp(databasePath = process.env.BIOBANK_DB_PATH || path.join(__dirname, 'biobank.db')) {
  const app = express()
  const db = new DatabaseSync(databasePath)

  app.disable('x-powered-by')
  db.exec('PRAGMA foreign_keys = ON; PRAGMA busy_timeout = 5000;')

  app.use('/api', (req, res, next) => {
    res.set('Cache-Control', 'no-store')
    if (['POST', 'PATCH', 'DELETE'].includes(req.method) && !req.is('application/json')) {
      return res.status(415).json({ message: 'Send a JSON request.' })
    }
    next()
  })
  app.use('/api', express.json({ limit: '24kb' }))
  registerSessions(app, db)
  const isRecruitingStudy = registerStudies(app, db)
  registerApplications(app, db, isRecruitingStudy)
  registerDocs(app)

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
