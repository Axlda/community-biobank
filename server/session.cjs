const { createHash, randomBytes, scrypt, scryptSync, timingSafeEqual } = require('node:crypto')
const { promisify } = require('node:util')

const deriveKey = promisify(scrypt)
const cookieName = 'biobank_session'
const lifetime = 8 * 60 * 60 * 1000
const usernamePattern = /^[a-z0-9_]{3,20}$/

function publicUser(row) {
  return { role: row.role, username: row.username, name: row.name }
}

function registerSessions(app, db) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS accounts (
      username TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      role TEXT NOT NULL CHECK (role IN ('patient', 'admin')),
      active INTEGER NOT NULL DEFAULT 1 CHECK (active IN (0, 1)),
      salt BLOB NOT NULL,
      password_hash BLOB NOT NULL
    );
    CREATE TABLE IF NOT EXISTS sessions (
      token_hash TEXT PRIMARY KEY,
      username TEXT NOT NULL,
      expires_at INTEGER NOT NULL
    );
    CREATE INDEX IF NOT EXISTS session_expiry ON sessions (expires_at);
    CREATE INDEX IF NOT EXISTS sessions_by_username ON sessions (username);
  `)

  const seed = db.prepare(`
    INSERT INTO accounts (username, name, role, salt, password_hash) VALUES (?, ?, ?, ?, ?)
    ON CONFLICT (username) DO UPDATE SET salt = excluded.salt, password_hash = excluded.password_hash
  `)
  for (const [username, name, role, password] of [
    ['patient_1', 'Amira Kovač', 'patient', process.env.DEMO_PATIENT_PASSWORD || 'Patient123'],
    ['admin_1', 'Study team', 'admin', process.env.DEMO_ADMIN_PASSWORD || 'Reviewer123'],
  ]) {
    const salt = randomBytes(16)
    seed.run(username, name, role, salt, scryptSync(password, salt, 64))
  }

  const find = db.prepare('SELECT * FROM accounts WHERE username = ?')
  const lookup = db.prepare(`
    SELECT accounts.username, name, role FROM sessions
    JOIN accounts ON accounts.username = sessions.username
    WHERE token_hash = ? AND expires_at > ? AND active = 1
  `)
  const insert = db.prepare('INSERT INTO sessions VALUES (?, ?, ?)')
  const remove = db.prepare('DELETE FROM sessions WHERE token_hash = ?')
  const removeExpired = db.prepare('DELETE FROM sessions WHERE expires_at <= ?')
  const revoke = db.prepare('DELETE FROM sessions WHERE username = ?')
  const create = db.prepare(`
    INSERT INTO accounts (username, name, role, salt, password_hash) VALUES (?, ?, 'patient', ?, ?)
    ON CONFLICT (username) DO NOTHING
  `)
  const listUsers = db.prepare('SELECT username, name, role, active FROM accounts ORDER BY username')
  const changeStatus = db.prepare('UPDATE accounts SET active = ? WHERE username = ? AND role = \'patient\'')
  const dummySalt = randomBytes(16)
  const dummyHash = randomBytes(64)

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

  function signIn(req, res, user) {
    const now = Date.now()
    const token = randomBytes(32).toString('base64url')
    removeExpired.run(now)
    if (req.sessionHash) remove.run(req.sessionHash)
    insert.run(tokenHash(token), user.username, now + lifetime)
    res.cookie(cookieName, token, { ...cookieOptions(req), maxAge: lifetime })
  }

  app.use('/api', (req, _res, next) => {
    const token = req.headers.cookie
      ?.split(';')
      .map(value => value.trim())
      .find(value => /^biobank_session=[A-Za-z0-9_-]{43}$/.test(value))
      ?.slice(cookieName.length + 1)

    req.sessionHash = token ? tokenHash(token) : undefined
    const session = req.sessionHash && lookup.get(req.sessionHash, Date.now())
    req.user = session ? publicUser(session) : undefined
    next()
  })

  app.get('/api/session', (req, res) => {
    res.json({ user: req.user ?? null })
  })

  app.post('/api/session', async (req, res) => {
    const { role, username, password } = req.body ?? {}
    if ((role !== 'patient' && role !== 'admin') || typeof username !== 'string' || typeof password !== 'string' ||
        !username.trim() || !password || username.length > 40 || password.length > 128) {
      return res.status(400).json({ message: 'Enter a username and password for this account.' })
    }

    const normalizedUsername = username.trim().toLowerCase()
    const selected = find.get(normalizedUsername)
    const key = await deriveKey(password, selected?.salt ?? dummySalt, 64)
    const matches = timingSafeEqual(key, selected?.password_hash ?? dummyHash)
    if (!matches || selected?.role !== role) {
      return res.status(401).json({ message: 'The username or password is incorrect for this sign-in option.' })
    }
    if (!find.get(normalizedUsername)?.active) {
      return res.status(403).json({ message: 'This account is inactive. Contact the study team.' })
    }

    const user = publicUser(selected)
    signIn(req, res, user)
    res.json({ user })
  })

  app.delete('/api/session', (req, res) => {
    if (req.sessionHash) remove.run(req.sessionHash)
    res.clearCookie(cookieName, cookieOptions(req)).status(204).end()
  })

  app.post('/api/register', async (req, res) => {
    const body = req.body ?? {}
    const username = typeof body.username === 'string' ? body.username.trim().toLowerCase() : ''
    const name = typeof body.name === 'string' ? body.name.trim() : ''
    const { password } = body
    if (!usernamePattern.test(username) || !name || name.length > 100 ||
        typeof password !== 'string' || password.length < 8 || password.length > 64 ||
        !/[A-Z]/.test(password) || !/[a-z]/.test(password) || !/[0-9]/.test(password)) {
      return res.status(400).json({
        message: 'Enter a name, a 3–20 character username using letters, numbers or underscores, and an 8–64 character password with uppercase, lowercase and a number.',
      })
    }

    const salt = randomBytes(16)
    const key = await deriveKey(password, salt, 64)
    const result = create.run(username, name, salt, key)
    if (!result.changes) return res.status(409).json({ message: 'That username is already in use.' })

    const user = publicUser(find.get(username))
    signIn(req, res, user)
    res.status(201).json({ user })
  })

  app.get('/api/admin/users', requireRole('admin'), (_req, res) => {
    res.json({ users: listUsers.all().map(row => ({ ...row, active: Boolean(row.active) })) })
  })

  app.patch('/api/admin/users/:username', requireRole('admin'), (req, res) => {
    const { active } = req.body ?? {}
    if (typeof active !== 'boolean') return res.status(400).json({ message: 'Choose an account status.' })

    db.exec('BEGIN IMMEDIATE')
    try {
      const target = find.get(req.params.username)
      if (!target || target.role !== 'patient') {
        db.exec('ROLLBACK')
        return res.status(target ? 403 : 404).json({ message: target
          ? 'Only volunteer accounts can be changed here.'
          : 'That account could not be found.' })
      }
      changeStatus.run(Number(active), target.username)
      if (!active) revoke.run(target.username)
      db.exec('COMMIT')
      res.json({ user: { ...publicUser(target), active } })
    } catch (error) {
      if (db.isTransaction) db.exec('ROLLBACK')
      throw error
    }
  })
}

function requireRole(role) {
  return (req, res, next) => {
    if (!req.user) return res.status(401).json({ message: 'Log in to continue.' })
    if (req.user.role !== role) {
      return res.status(403).json({ message: 'This action is unavailable for your account.' })
    }
    next()
  }
}

module.exports = { registerSessions, requireRole }
