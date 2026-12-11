# Community Biobank

Community Biobank is a student web application for CS412 Web Application Development at the International University of Sarajevo. It helps people explore health studies, apply for trial screening, and read findings from completed research.

The project models the biobank as the site for study visits and for receiving assigned study medication after enrollment. The classroom demo uses fictional trial applications.

## Features

- **Research studies:** Search by title or topic. Completed study pages show the methods, key findings, and a link to the original paper when available. Fictional studies are clearly labeled.
- **Patient view:** Submit a fictional trial application, check its status in **My Applications**, or cancel an active application.
- **Reviewer view:** Review applications, invite applicants for screening, mark them as ineligible, or cancel an invitation.
- **Q&A:** Learn how applications, screening, and study visits work.
- **Light and dark mode:** Change the theme from the navigation bar.

## Run locally

Use Node.js 24 and npm. Open two terminals from the repository root.

**Terminal 1 — Backend**

```bash
cd server
npm install
node index.cjs
```

The backend initializes the SQLite study catalog. The API is available at `http://localhost:3001/api/studies`.

**Terminal 2 — Frontend**

```bash
cd client
npm install
npm run dev
```

Open the local URL printed by Vite.

## Demo walkthrough

1. Open **Research studies** and search for `diabetes`. Open the **Diabetes Prevention Program** to read its methods and findings.
2. Open the fictional **Community Treatment Study** and select **Apply to this demo trial**.
3. Sign in as a patient with `patient_1` and `Patient123`, then submit an application using fictional information.
4. Log out, select **Log in as admin**, and sign in with `admin_1` and `Reviewer123`. Select **Invite for screening**.
5. Log out and return to **Patient login**. Open **My Applications** to see the decision.
6. To demonstrate cancellation, withdraw the application as the patient or cancel the invitation as the reviewer.

The login forms accept any fictional username and password that meet the displayed rules. Applications are stored in the current browser. Use a fresh private window to start with an empty application history.

## Technical implementation

| Technology or concept | Where it is used |
| --- | --- |
| React, TypeScript, Vite, Tailwind CSS | Frontend and styling |
| Express and SQLite | Study catalog and `/api/studies` endpoint |
| `useState` | Study search, login form, and application state |
| `useRef` | Returns focus to the search field after clearing it and manages focus in the login modal |
| Props | Pass study data to reusable cards and detail views |
| `useReducer`, `useEffect`, and a custom hook | Fetch studies and manage loading, success, and error states in `useStudies` |
| Theme Context | Shares the selected theme across the application |

## Team

- Luka
- Abdulkader
- Muhamed