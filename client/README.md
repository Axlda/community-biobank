# Community Biobank

Community Biobank is a student web application for CS412 Web Application Development. It shows how a community biobank could help people explore health research, apply for trial screening, and read findings from completed studies.

The project models the biobank as the place where study visits happen and where enrolled participants receive any study medication assigned to them. The Q&A explains how to apply, what a screening invitation means, and how to check or cancel an application.

## Features

- **Study library:** Search by title or topic, such as `diabetes`. Completed study pages show the methods, key findings, and a link to the original paper when available. Fictional studies are labeled **Demo study**.
- **Patient view:** Fill out a trial application with a fictional age, diagnosis status, medical history, and optional current medications. Track the decision in **My Applications** or cancel an active application.
- **Reviewer view:** Read submitted applications, invite an applicant for screening, mark an application as ineligible, or cancel an invitation.
- **Q&A:** Find answers about screening, study visits, and receiving study medication at the biobank.
- **Theme:** Switch between light and dark mode.

## Run locally

Use Node.js 24 and npm. From the repository root, open two terminals.

**Terminal 1 — Backend**

```bash
cd server
npm install
node index.cjs
```

The backend creates and seeds its SQLite database on startup. The study API is available at `http://localhost:3001/api/studies`.

**Terminal 2 — Frontend**

```bash
cd client
npm install
npm run dev
```

Open the local URL printed by Vite.

## Demo walkthrough

1. Open **Q&A** and expand “Where would I receive the study medication?”
2. Open **Research studies**, search `diabetes`, and select the **Diabetes Prevention Program** to see its findings.
3. Open **Community Treatment Study** and apply using fictional information.
4. Switch to **Reviewer** and click **Invite for screening**.
5. Switch back to **Patient** and check **My Applications**.
6. To demonstrate cancellation, switch to **Reviewer** again and click **Cancel invitation**. The patient view shows the updated status. A patient can also cancel their own application while it is submitted or invited for screening.

Use a fresh private browser window to start with an empty application history.

## Technical implementation

| Technology or concept | Where it is used |
| --- | --- |
| React, TypeScript, Vite, Tailwind CSS | Frontend and styling |
| Express and SQLite | Study catalog and `/api/studies` endpoint |
| `useState` | Study search, demo role, and application state |
| `useRef` | Returns focus to the search field after clearing it |
| Props | Pass study data to reusable study cards and detail views |
| `useReducer` and `useEffect` | Manage API loading, success, and error states in the `useStudies` custom hook |
| Theme Context | Shares the light or dark theme across the site |

## Demo data

Use fictional medical information in the trial form. The role switch simulates the patient and reviewer views in the same browser, and application records are saved in that browser. The study library includes both fictional examples and published research.

## Team

- Luka
- Abdulkader
- Muhamed