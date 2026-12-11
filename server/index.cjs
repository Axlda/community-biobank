const express = require('express')
const { DatabaseSync } = require('node:sqlite')
const path = require('node:path')

const app = express()
const db = new DatabaseSync(path.join(__dirname, 'biobank.db'))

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
    compensation: 'Demo plan: 25 BAM per attended visit for time and travel.',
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

app.get('/api/studies', (_req, res) => {
  const studies = db.prepare('SELECT * FROM studies WHERE id IN (1, 2, 3) ORDER BY id').all()
  res.json(studies.map(study => ({ ...study, ...details[study.id] })))
})

app.listen(3001, () => {
  console.log('Study API running at http://localhost:3001/api/studies')
})