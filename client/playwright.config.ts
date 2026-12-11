import { defineConfig } from '@playwright/test'
import { env } from 'node:process'

const port = 3011
const baseURL = `http://127.0.0.1:${port}`

export default defineConfig({
  testDir: './e2e',
  workers: 1,
  use: {
    baseURL,
    launchOptions: { executablePath: env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH },
  },
  webServer: {
    command: 'node ../server/index.cjs',
    url: `${baseURL}/api/studies`,
    reuseExistingServer: false,
    env: {
      HOST: '127.0.0.1',
      PORT: String(port),
      BIOBANK_DB_PATH: ':memory:',
      SESSION_COOKIE_SECURE: '0',
      DEMO_PATIENT_PASSWORD: 'TestPatient123',
      DEMO_ADMIN_PASSWORD: 'TestAdmin123',
    },
  },
})
