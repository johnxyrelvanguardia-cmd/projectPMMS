# IPMIMS frontend (HTML, CSS, JavaScript)

A working front end of the Figma design (SRS roles, review flow, happy and error states). No build step and no framework.

## Run
Open `index.html` in a browser (it opens the login page), or serve the folder: `python3 -m http.server 8000` then visit http://localhost:8000.
`screens.html` lists every screen and links to each of its states (also reachable from the PREVIEW bar).

## Folder
- `css/styles.css`: design tokens (`:root` variables), layout, and components (buttons, fields, banners, pills, tables, tabs, empty state, drawer, modal, login, report).
- `js/app.js`: builds the header, role-based sidebar and bell dropdown, and switches page states.
- 17 pages: login, dashboard, dashboard-year, projects, project-new, project-details, update-progress, review, return, schedule, documents, reports, log-history, accounts, account-log, notifications, access-denied.

## States and roles
- Every page has the states from the Figma frames. Use the PREVIEW bar at the bottom left, or the URL: `reports.html?state=e3`.
- Change the role with the PREVIEW dropdown or `?role=Project Engineer`. Roles: Engineering Aid, Project Engineer, Management Viewer, System Administrator. The sidebar follows the SRS permission matrix.
- Content is switched with `data-show="state ids"`; red field errors with `data-invalid="state ids"`.

## Using it in your real project
1. Keep `css/styles.css` as is. Change colors only in the `:root` block.
2. Delete the `.statebar` block in the CSS and the PREVIEW code at the end of `app.js` before deploying.
3. Replace `onsubmit="return false"` with your form handling, and replace the placeholder text such as `[Project title]` with data from your back end.
4. The JavaScript only shows states. It does not log in, save, or check roles. Role checks must be done on the server.

## Class names
`.btn .btn--primary|ghost|sm` | `.field .is-invalid .field__error` | `.banner--ok|error|info` | `.pill--gold|navy|err` | `.card .stat .form-card` | `.table-wrap table` | `.tabs` | `.empty` | `.skeleton` | `.drawer .scrim .modal` | `.notice .is-unread`
Fonts: IBM Plex Sans and IBM Plex Mono (loaded from Google Fonts).

## GitHub
1. Create a new repository on GitHub (no README, so it starts empty).
2. In this folder run:
```
git init
git add .
git commit -m "Add IPMIMS frontend"
git branch -M main
git remote add origin https://github.com/<your-username>/<repo-name>.git
git push -u origin main
```
3. To get a live link (GitHub Pages): repository Settings > Pages > Source "Deploy from a branch" > Branch `main`, folder `/ (root)` > Save. After a minute the site is at `https://<your-username>.github.io/<repo-name>/`.
4. All links are relative, so the site works under the repository name. `.nojekyll` is included so GitHub serves the files as they are.
5. Group work: create a branch per feature (`git checkout -b feature/review-page`), push it, and open a pull request.

## Mock data and what works (no server needed)
All data is mock data saved in your browser (`localStorage`), so changes stay after a reload. Use **DEMO > Reset data** (bottom-left bar) to go back to the starting data.
- **Data:** 10 projects across 2024, 2025 and 2026 (real-looking titles, locations, contractors, start and end dates), 25 progress updates, conditions, documents, a log, and notifications. See `js/mock.js`.
- **Login accounts** (password `Passw0rd1`): `ea.santos` (Engineering Aid), `pe.ramirez` (Project Engineer), `mv.cruz` (Management Viewer), `sa.reyes` (System Administrator), `ea.diaz` (deactivated). 5 wrong passwords lock the login for 15 minutes. A session expires after 30 minutes of inactivity.
- **By role:** pages a role may not open go to Access denied (permission matrix in the SRS).
- **Dashboard:** counts by status, years, then projects of a year with search and status filter.
- **Projects:** filters by title, year and status; New project with the SRS checks (required fields, end date, duplicate title).
- **Update progress (Engineering Aid):** 0-100 check, Ongoing-only check, photo type and size check. Saved as For Review.
- **Review (Project Engineer):** Validate (the official percentage and dashboard change), Edit, or Return with a required remark. Notices go to the Engineering Aid.
- **Schedule and conditions:** Time Extension and Work Suspension Order move the revised end date; a suspension sets the project to Suspended.
- **Documents, Reports (Save as PDF uses the browser print), Log History (date and user filters, paging, detail), Account management (add, edit, activate, deactivate), Notifications (tabs, mark all as read, badge).**
- Not real: no server, no real file upload (only the name and size are kept), and passwords are stored in plain text for the demo. Do not use real data.
