const { createHash, randomBytes, scrypt, scryptSync, timingSafeEqual } = require('node:crypto')
const { promisify } = require('node:util')

const deriveKey = promisify(scrypt)
const cookieName = 'biobank_session'
const lifetime = 8 * 60 * 60 * 1000

function account(role, username, name, password) {
  const salt = randomBytes(16)
  return {
    user: { role, username, name },
    salt,
    key: scryptSync(password, salt, 64),
  }
}

function registerSessions(app, db) {
  const accounts = {
    patient: account('patient', 'patient_1', 'Amira Kovač', process.env.DEMO_PATIENT_PASSWORD || 'Patient123'),
    admin: account('admin', 'admin_1', 'Study team', process.env.DEMO_ADMIN_PASSWORD || 'Reviewer123'),
  }

  db.exec(`
    CREATE TABLE IF NOT EXISTS sessions (
      token_hash TEXT PRIMARY KEY,
      username TEXT NOT NULL,
      expires_at INTEGER NOT NULL
    );
    CREATE INDEX IF NOT EXISTS session_expiry ON sessions (expires_at);
  `)
  const lookup = db.prepare('SELECT username FROM sessions WHERE token_hash = ? AND expires_at > ?')
  const insert = db.prepare('INSERT INTO sessions VALUES (?, ?, ?)')
  const remove = db.prepare('DELETE FROM sessions WHERE token_hash = ?')
  const removeExpired = db.prepare('DELETE FROM sessions WHERE expires_at <= ?')

  function cookieOptions(req) {
    return {
      httpOnly: true,
      sameSite: 'lax',
      secure: req.secure || process.env.SESSION_COOKIE_SECURE === '1',
      path: '/',
    }
  }

  function tokenHash(token) {
    return createHash('sha256').update(token).digest('hex')
  }

  app.use('/api', (req, _res, next) => {
    req.sessionHash = req.headers.cookie
      ?.split(';')
      .map(value => value.trim())
      .find(value => /^biobank_session=[A-Za-z0-9_-]{43}$/.test(value))
      ?.slice(cookieName.length + 1)

    if (req.sessionHash) req.sessionHash = tokenHash(req.sessionHash)
    const session = req.sessionHash && lookup.get(req.sessionHash, Date.now())
    req.user = session
      ? Object.values(accounts).find(item => item.user.username === session.username)?.user
      : undefined
    next()
  })

  app.get('/api/session', (req, res) => {
    res.json({ user: req.user ?? null })
  })

  app.post('/api/session', async (req, res) => {
    const { role, username, password } = req.body ?? {}
    const selected = role === 'patient' || role === 'admin' ? accounts[role] : undefined
    if (!selected || typeof username !== 'string' || typeof password !== 'string' ||
        username.length > 40 || password.length > 128) {
      return res.status(400).json({ message: 'Enter a username and password for this demo role.' })
    }

    const key = await deriveKey(password, selected.salt, 64)
    if (!timingSafeEqual(key, selected.key) || username !== selected.user.username) {
      return res.status(401).json({ message: `Those credentials do not match the ${role} demo account.` })
    }

    const now = Date.now()
    const token = randomBytes(32).toString('base64url')
    removeExpired.run(now)
    if (req.sessionHash) remove.run(req.sessionHash)
    insert.run(tokenHash(token), selected.user.username, now + lifetime)
    res.cookie(cookieName, token, { ...cookieOptions(req), maxAge: lifetime })
    res.json({ user: selected.user })
  })

  app.delete('/api/session', (req, res) => {
    if (req.sessionHash) remove.run(req.sessionHash)
    res.clearCookie(cookieName, cookieOptions(req)).status(204).end()
  })
}

function requireRole(role) {
  return (req, res, next) => {
    if (!req.user) return res.status(401).json({ message: 'Log in to continue.' })
    if (req.user.role !== role) {
      return res.status(403).json({ message: 'This action requires the other demo account.' })
    }
    next()
  }
}

module.exports = { registerSessions, requireRole }
