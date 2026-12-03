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

  INSERT OR IGNORE INTO studies (id, title, study_type, summary)
  VALUES
    (1, 'Community Health Sample Study', 'Biobank study',
     'A fictional study about how donated samples can support health research.'),
    (2, 'Community Treatment Study', 'Clinical trial',
     'A fictional trial showing what people can ask about before participating.');
`)

app.get('/api/studies', (req, res) => {
  const studies = db.prepare('SELECT * FROM studies ORDER BY id').all()
  res.json(studies)
})

app.listen(3001, () => {
  console.log('Study API running at http://localhost:3001/api/studies')
})