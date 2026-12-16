# Community Biobank

Community Biobank is a CS412 Web Application Development classroom prototype at the International University of Sarajevo. Volunteers can browse recruiting studies, apply for screening with fictional information, and track a screening decision. The Study Library is public and includes published papers and labeled fictional examples.

In the prototype, enrolled participants would attend visits at the biobank in Sarajevo and receive study medication there if it were part of their assigned group. The recruiting study, applications, and website photography are illustrative. Use fictional information throughout the demo.

## Run locally

Use Node.js 24 and npm. From the repository root, install both sets of dependencies.

```bash
npm --prefix server ci
npm --prefix client ci
```

Start the API and frontend in separate terminals.

```bash
npm --prefix server start
```

```bash
npm --prefix client run dev
```

Open the local URL printed by Vite. Vite proxies API requests to port 3001. SQLite creates `server/biobank.db` on first run.

To build and serve the frontend and API together, run these commands from the repository root and open [http://localhost:3001](http://localhost:3001).

```bash
npm --prefix client run build
npm --prefix server start
```

## Demo accounts

| Role | Username | Password |
| --- | --- | --- |
| Patient | `patient_1` | `Patient123` |
| Admin | `admin_1` | `Reviewer123` |

These are classroom credentials. Visitors can also select **Register** to create a volunteer account and sign in. Staff accounts are provisioned separately. Set `DEMO_PATIENT_PASSWORD` and `DEMO_ADMIN_PASSWORD` to override them. When hosting behind HTTPS, set `SESSION_COOKIE_SECURE=1`. Use `BIOBANK_DB_PATH` to start an independent demo database.

## Presentation walkthrough

1. Open **Q&A** and expand the questions about study medication and screening. Follow an in-site link to **Be a volunteer**.
2. Open **Community Treatment Study**. Show eligibility, what visits involve, and compensation. Select **Apply for screening**, register or log in as a volunteer, and enter a fictional name, email address, and health information. The patient sees **Pending review** in **My Applications**.
3. Sign out. Open **Log in** in the header and select **Log in as admin**. The staff dashboard lists pending applications first. Use **Applications** and the status filter to find and open the patient’s application. The admin can invite the patient, mark them as ineligible, revise a decision, or cancel an active invitation.
4. Open **Users** to find the volunteer account. Staff can deactivate or reactivate volunteer accounts while keeping their applications in the review history. Sign back in as the patient and show the latest decision in **My Applications**. The patient can cancel an active application.
5. Open the public **Study Library** and search for `diabetes`. Point out the fictional **Community Health Sample Study** in the topic matches. Open the published **Diabetes Prevention Program** to read its methods, findings, and original-paper link.

To start over, use **Clear all applications** in the admin dashboard and confirm the reset. It deletes the fictional applications and decisions. The study catalog and demo accounts remain available. Applications from the earlier browser-only demo stay local to that browser and are not imported into SQLite.

## Manage studies

Log in as admin, open **Admin dashboard**, and choose **Add study**. Select **Recruiting Studies** for a fictional volunteer study or **Study Library** for completed research. Enter the study information and, if available, a study website or original-paper link. The new study appears in the selected public section after publishing.

Open **Manage studies** from the admin dashboard to edit a listing or delete it after confirmation. Deleted studies disappear from the public catalog and stop accepting new applications. Existing applications remain available to the patient and admin.

## API documentation

With the backend running, open [Swagger UI](http://localhost:3001/api/docs). The [OpenAPI document](http://localhost:3001/api/openapi.json) describes registration, sessions, studies, applications, and staff account management. Try `GET /studies` to check the public catalog. For protected operations, sign in with the appropriate demo account through `POST /session` in Swagger first. The browser sends the session cookie with subsequent requests.

## Implementation and checks

- React and TypeScript render the public pages, role-specific application views, and login dialog.
- React Router switches pages without reloading the app. The public catalog and current session are shared across pages, and dashboards show the latest loaded records while checking for updates.
- Vite and Tailwind CSS provide the client build and base styles. Theme Context shares the light or dark theme across pages.
- The study catalog hook uses a reducer for loading, success, and error states. The library matches terms across study titles, summaries, and topics.
- Express verifies account credentials and role permissions on the server. An HTTP-only session cookie identifies each login. SQLite persists accounts, sessions, applications, and status changes.

```bash
npm --prefix client run lint
npm --prefix client run build
npm --prefix server test
```

Run the browser regression tests with Playwright. From the repository root, install Chromium once and run the suite.

```bash
npm --prefix client exec -- playwright install chromium
npm --prefix client run test:e2e
```

The browser tests start a separate server with an in-memory SQLite database on port 3011.

## Team

- Luka
- Abdulkader
- Muhamed
