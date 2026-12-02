# DocuMind: PROJECT STATE

Last updated: 2026-12-02

**How to use this file:** paste it at the start of any new Claude conversation, together with any files being changed. A new conversation must not be assumed to know anything about the project. Once the repository has a collaborator, this file is shared: update it only in the pull request that completes a milestone (TD-013).

## Current phase
Phase 2: Frontend design and implementation. Phase 1 is complete (the tag `phase-1-complete` is on `main`), and its last documentation, P1.7c, was merged on 2026-11-29. Phase 0 is complete and approved.

## Current task
**P2.3 (upload, processing, failed and retry states, and delete) is built and committed on branch `sujal/p2-3-upload-and-processing`, and is waiting for the owner to build it on the laptop and open its pull request.** It was checked in Claude's sandbox only (see Tests performed, "Not tested"). It works against a pretend server in the browser (TD-023), because the real upload API does not exist until Phase 3.
**The branch sits on top of the P2.2 branch, and P2.2's pull request has not been opened yet** (GitHub's newest pull request on 2026-12-02 was still #7, and `main` was still at `24637e7`). So the two must go in order: merge P2.2 first, then open P2.3's pull request against the updated `main`, where it will show only its own commits. P2.2 itself was built and run on the owner's laptop on 2026-11-30 (the build passed and the screen was seen in light mode) and its branch was pushed.
P1.7c was merged by pull request #6 (merge commit `df6a238`) and P2.1 by pull request #7 (merge commit `24637e7`), both on 2026-11-29. Both went through without a second person's approval, which shows that Required approvals on `main` is 0, as intended (TD-020). The collaborator commented "Agreed" on pull request #6 on 2026-11-29 after reviewing TD-020 and the P1.7c documents (read from the notification email the owner showed on 2026-11-30). Their agreement to TD-021, TD-022 and TD-023 (TD-013) is not recorded. Separately, enable two-factor authentication on the owner's GitHub account before 2027-01-08 (see Known issues).
After P2.3 the next task is **P2.4: the chat screen with citation chips**, still against sample data.
P1.7b was merged by pull request #5 (merge commit `7ffd508`), and the tag `phase-1-complete` points at that commit. P1.7a was merged by pull request #4 (merge commit `14b703b`).

## Milestone progress (Phase 2)
| ID | Milestone | Status |
|---|---|---|
| P2.1 | Design tokens, light and dark theme, layout shell | Done. Built 2026-11-28, run on the owner's laptop, merged by pull request #7 (merge commit `24637e7`) on 2026-11-29 |
| P2.2 | Documents dashboard (cards, status badges, empty state, search, filter, sort, sample data) | Built 2026-11-29. Built and seen in light mode on the owner's laptop 2026-11-30, branch pushed; its pull request is not opened yet |
| P2.3 | Upload UI and processing, failed and retry states, delete | Built 2026-12-02 and checked in the sandbox (on top of the P2.2 branch); waiting for the owner's laptop check and its pull request |
| P2.4 | Chat UI with citation chips (mock data) | Todo |
| P2.5 | Summary, comparison and study screens (skeletons) | Todo |
| P2.6 | Loading, error and empty-state polish | Todo |

## Milestone progress (Phase 1)
| ID | Milestone | Status |
|---|---|---|
| P1.1 | Environment audit | Done |
| P1.2 | Git and GitHub identity | Done |
| P1.3 | Repository skeleton and first commit | Done |
| P1.4 | Backend scaffold | Done |
| P1.5 | Dependency spike (PyMuPDF, ChromaDB) | Done |
| P1.6 | Frontend scaffold | Done |
| P1.7a | Connect frontend and backend (settings, CORS, status badge) | Done |
| P1.7b | Close Phase 1: clean-install rehearsal, setup guide, lint plan, licence decision, README | Done. Merged by pull request #5 (merge commit `7ffd508`) |
| P1.7c | Collaborator, public-repository safeguards, tag `phase-1-complete` | Done. Documentation merged by pull request #6 (merge commit `df6a238`) on 2026-11-29 |

## Completed
- Phase 0: architecture, RAG pipeline design, folder structure, risk list, workflow and roadmap approved. Seven refinements added (`TECHNICAL_DECISIONS.md`, TD-004 to TD-011).
- P1.1: every tool below was checked and confirmed by the owner, one step at a time.
- P1.2: Git identity set, GitHub email privacy switched on, repository created. These documents recorded it as private until 2026-11-27, when GitHub showed it as public (see TD-020).
- P1.3: project folder, Git repository, remote `origin`, `.gitignore`, `README.md` (commit `f85128b`) and the project documents with `TASKS.md` (commit `9fc6099`), both pushed to GitHub.
- P1.4: `backend/` folder, Python 3.12 virtual environment, FastAPI app with `GET /health`, first pytest passing, server run and `/health` and `/docs` checked in the browser by the owner. Merged by pull request #1 (feature commit `c41ed55`, merge commit `e6f6787`).
- P1.5: PyMuPDF 1.28.2 and ChromaDB 1.5.9 installed, pinned and proven by `backend/scripts/check_dependencies.py`. ChromaDB is kept (TD-016). The PyMuPDF licence question is recorded as an open decision (TD-017). The virtual environment was deleted and rebuilt from `requirements-dev.txt` alone, and every check passed. Merged by pull request #2 (feature commit `d3da4e9`, docs commit `340a6a9`, merge commit `8320643`).
- P1.6: `frontend/` app generated with create-vite 9.3.4 (React and TypeScript), Tailwind CSS 4.3.5 added as a Vite plugin, lucide-react 1.78.0 added, starter demo files removed, own favicon and page title added. A placeholder page proves all of it. Lint, production build and a preview of the built app all checked by the owner. Merged by pull request #3 (feature commit `7886dda`, docs commit `b5fa6a9`, merge commit `9616ff7`) (TD-018).
- P1.7a: the backend reads its settings from `backend/app/config.py` and allows the frontend's origin through CORS, with 6 new tests (7 passed in total). The frontend reads the API address from `VITE_API_BASE_URL`, calls `GET /health` and shows the result as a status badge on the home page. The owner saw the badge go green with both servers running, red with the backend stopped, and green again after restarting it (TD-019). Merged by pull request #4 (commits `48c5bf3` backend, `c6c0634` frontend, `2b44274` docs; merge commit `14b703b`). Windows blocked `npm run lint` during this milestone (see Known issues).
- P1.7b: the clean-install rehearsal passed on both sides (frontend: `node_modules` deleted, `npm ci`, build output identical to the previous build; backend: `.venv` deleted and rebuilt from `requirements-dev.txt`, 7 tests passed, both dependency checks passed). `SETUP_GUIDE.md` was written from the confirmed steps (commit `7d798ef`). Licence decided: keep PyMuPDF and release DocuMind under AGPL-3.0 (TD-017, now Accepted). The `LICENSE` file holds the AGPL-3.0 text: commit `9305ef8` held the plain GPL-3.0 text by mistake and commit `3d62e66` replaced it, after a check of the title line and section 13 caught the error. `README.md` was rewritten (commit `8e161f6`). `backend/.env` and `frontend/.env.local` are both confirmed ignored by Git. A provisional plan for the blocked lint tool is recorded in TD-018. Merged by pull request #5 (commits `7d798ef`, `9305ef8`, `3d62e66`, `8e161f6`, `66d55f1`; merge commit `7ffd508`).
- P1.7c (2026-11-27): the Collaborators page showed that the repository is **public**, not private as these documents said. The owner chose to keep it public, so P1.7c became a set of safeguards (TD-020). Checks of the full Git history found only three sensitive-looking file names, all templates or type files (`backend/.env.example`, `frontend/.env.example`, `frontend/src/vite-env.d.ts`), and no API-key or private-key patterns. GitHub's secret scanning and push protection were already on. The owner switched on the dependency graph and Dependabot alerts. A ruleset named "Protect main" (Active, empty bypass list) requires a pull request for `main` and blocks force pushes and deletions, and a test push straight to `main` was refused (`GH013`, "Changes must be made through a pull request"). The collaborator (GitHub `prathameshsail72-hue`), invited on 2026-11-26, accepted the invitation (reported by the owner on 2026-11-27). The annotated tag `phase-1-complete` was created and pushed on merge commit `7ffd508`.
- P2.1 (2026-11-28, merged 2026-11-29 as pull request #7, branch `sujal/p2-1-design-tokens-and-layout`, TD-021): DocuMind's own look, called "paper and ink with a highlighter" (warm paper neutrals, an ink-indigo brand colour, one amber highlighter colour kept for citations). Colours are CSS variables for light and dark, named for Tailwind (`bg-surface`, `text-ink`, `bg-mark` and so on). The theme is Light, Dark or System, remembered in the browser and applied before the first paint, so there is no flash. The layout shell has a sidebar on wide screens, a menu drawer on phones (a native `<dialog>`), a top bar with the theme switch, a skip link and a keyboard focus ring. The backend badge moved into the sidebar's Connection card with unchanged logic. New logo and favicon. The page itself is still a placeholder with an empty state and a temporary design preview card, both replaced in P2.2. Warning is orange, so it cannot be mistaken for the highlighter (changed 2026-11-29 after the owner's screenshot). The owner's laptop build passed on 2026-11-28.
- P2.2 (2026-11-29, branch `sujal/p2-2-documents-dashboard`, TD-022): the Documents screen. It lists documents as cards (name, pages, size, status badge, age) with five statuses (Ready, Processing, Queued, Failed, Needs re-index), a progress bar while processing, the readable reason when a document failed, and a search box, a status filter and a sort. It has four other states: loading (placeholder cards), load error with "Try again", no documents yet, and no matches with "Clear search and filter". The data is sample data shaped like the planned API (TD-003, TD-007) and is replaced by real requests in P3.5. The temporary "Design language" card from P2.1 is gone. The Upload PDF button was present but disabled until P2.3. The owner built it on the laptop on 2026-11-30 (build passed) and pushed the branch.
- P2.3 (2026-12-02, branch `sujal/p2-3-upload-and-processing`, TD-023): the Documents screen can now take uploads, against a pretend server. The Upload PDF button opens a PDF-only, multi-file picker, and PDFs can also be dropped anywhere on the page (a "Drop PDFs to upload" cover appears). Each file is checked in the browser first (TD-006): it must end in `.pdf`, not be empty, not be over 25 MB, and start with `%PDF-`; a rejected file gets a clear message and the others carry on. An accepted file appears as Queued, then Processing ("Reading the pages", "Splitting into passages", "Indexing passages (n of total)" with a progress bar, "Finishing up"), then Ready; the list refreshes by itself every 1.5 seconds while anything is queued or processing. The pretend server also refuses a password-protected PDF, recognises a file that is already in the library, and stops at 50 documents. A failed document shows its readable reason and, when the problem is temporary, a Retry button that carries on from where it stopped; when the file itself is the problem there is no Retry, and the card says to delete it and upload a corrected copy. Each card has a Delete button that asks first (the question explains what is removed, and focus starts on Cancel). Messages appear above the list: errors stay until dismissed, information fades after 8 seconds. The sample data now has ten documents (a failed one that can be retried was added). Upload, retry and delete go through one small file (`documentsApi.ts`), so P3.5 replaces the pretend server with real requests without touching the screens.
- Product features: none yet. The backend exposes only `GET /health`. The frontend shows the app shell and a Documents screen with pretend upload, processing, retry and delete, all against sample data.

## Files created or modified
On `main` (pushed): `.gitignore`, `README.md`, `TECHNICAL_DECISIONS.md`, `DEVELOPMENT_ROADMAP.md`, `PROJECT_STATE.md`, `TASKS.md`, and the backend: `backend/app/__init__.py` (empty), `backend/app/main.py` (FastAPI app and `/health`), `backend/tests/test_health.py`, `backend/requirements.txt`, `backend/requirements-dev.txt`, `backend/scripts/check_dependencies.py`.

Added by P1.6 (branch `sujal/p1-6-frontend-scaffold`, commit `7886dda`), all in `frontend/`:
- `package.json`, `package-lock.json` (exact versions), `index.html`, `vite.config.ts`, `tsconfig.json`, `tsconfig.app.json`, `tsconfig.node.json`, `.oxlintrc.json`, `.gitignore`.
- `public/favicon.svg` (own icon), `src/main.tsx`, `src/index.css` (the Tailwind import), `src/App.tsx` (placeholder page).
- Updated in the P1.6 documentation commit: `PROJECT_STATE.md`, `TASKS.md`, `DEVELOPMENT_ROADMAP.md`, `TECHNICAL_DECISIONS.md`.

Added by P1.7a (branch `sujal/p1-7a-connect-frontend-backend`):
- Backend (commit `48c5bf3`): `backend/app/config.py` (settings), `backend/.env.example`, `backend/tests/test_cors.py` (6 tests). Changed: `backend/app/main.py` (CORS middleware) and `backend/requirements.txt` (added `pydantic-settings==2.16.3`).
- Frontend (commit `c6c0634`): `frontend/.env.example`, `frontend/src/api.ts` (the only code that calls the backend), `frontend/src/vite-env.d.ts` (types for the environment variable). Changed: `frontend/src/App.tsx`, now showing the backend status badge.
- Updated in the P1.7a documentation commit: `PROJECT_STATE.md`, `TASKS.md`, `DEVELOPMENT_ROADMAP.md`, `TECHNICAL_DECISIONS.md` (new TD-019).

Added by P1.7b (branch `sujal/p1-7b-close-phase-1`), all in the repository root:
- `SETUP_GUIDE.md` (new, Windows setup), `LICENSE` (new, AGPL-3.0 text), `README.md` (rewritten: status, stack, setup pointer, document index, licence).
- Updated in the P1.7b documentation commit: `PROJECT_STATE.md`, `TASKS.md`, `DEVELOPMENT_ROADMAP.md`, `TECHNICAL_DECISIONS.md` (TD-017 Accepted, TD-018 lint plan).

Added by P1.7c (branch `sujal/p1-7c-repo-safeguards`), documentation only, all in the repository root:
- Updated: `PROJECT_STATE.md`, `TASKS.md`, `DEVELOPMENT_ROADMAP.md`, `TECHNICAL_DECISIONS.md` (new TD-020; TD-010, TD-012, TD-013, TD-014 and TD-017 corrected), `README.md` (Contributing line) and `SETUP_GUIDE.md` (repository access, working together).
- Not files in the repository: the GitHub ruleset "Protect main", the Advanced Security settings and the tag `phase-1-complete`. They are described in TD-020.

Added by P2.1 (branch `sujal/p2-1-design-tokens-and-layout`), all in `frontend/`:
- New: `src/theme.ts` (theme choice, saved in the browser, `useTheme()`), `src/components/AppShell.tsx` (sidebar, drawer, top bar, logo, navigation), `src/components/ThemeToggle.tsx` (Light, System, Dark), `src/components/BackendStatus.tsx` (the badge from P1.7a, moved here).
- Changed: `index.html` (a `color-scheme` meta tag and a small script that applies the saved theme before first paint), `src/index.css` (the design tokens, dark mode, focus ring, selection colour), `src/App.tsx` (now uses the shell; placeholder page), `public/favicon.svg` (new logo).
- Updated in the P2.1 documentation commit: `PROJECT_STATE.md`, `TASKS.md`, `DEVELOPMENT_ROADMAP.md`, `TECHNICAL_DECISIONS.md` (new TD-021; notes in TD-018 and TD-019), `README.md` (status) and `SETUP_GUIDE.md` (where the badge is).

Added by P2.2 (branch `sujal/p2-2-documents-dashboard`), all in `frontend/src/documents/` except `App.tsx`:
- New: `types.ts` (the document shape), `status.ts` (status words and order), `format.ts` (sizes and ages), `view.ts` (search, filter and sort as plain functions), `mockData.ts` (sample documents and the stand-in for `GET /documents`), `useDocuments.ts` (loads the list, with reload), `StatusBadge.tsx`, `DocumentCard.tsx`, `DocumentsPage.tsx`.
- Changed: `src/App.tsx` (now only the shell around `DocumentsPage`).
- Updated in the P2.2 documentation commit: `PROJECT_STATE.md`, `TASKS.md`, `DEVELOPMENT_ROADMAP.md`, `TECHNICAL_DECISIONS.md` (new TD-022; a note in TD-021), `README.md` (status).

Added by P2.3 (branch `sujal/p2-3-upload-and-processing`, on top of the P2.2 branch), all in `frontend/src/documents/`:
- New: `errors.ts` (the error for a refused upload), `uploadRules.ts` (the browser-side file checks and their messages), `documentsApi.ts` (the one place the screens get upload, retry, delete and list from), `useNotices.ts` and `Notices.tsx` (the messages above the list), `useUploads.ts` (checks and sends the chosen files one at a time), `useFileDrop.ts` (drag and drop on the whole page), `DeleteDialog.tsx` (the "Delete this document?" question).
- Changed: `types.ts` (a `retryable` flag and the upload result), `mockData.ts` (now a small pretend server: ten sample documents, pretend processing, upload, retry and delete), `useDocuments.ts` (quiet refresh and polling), `DocumentCard.tsx` (Retry, Delete), `DocumentsPage.tsx` (Upload button, drop cover, messages, dialog).
- Updated in the P2.3 documentation commit: `PROJECT_STATE.md`, `TASKS.md`, `DEVELOPMENT_ROADMAP.md`, `TECHNICAL_DECISIONS.md` (new TD-023; TD-022 updated with the laptop check; revision log), `README.md` (status).

Local only, never committed: `backend/.venv/`, `frontend/node_modules/`, `frontend/dist/`, `frontend/.env.local` (all gitignored; the last one was confirmed with `git check-ignore`).

## Architecture (summary, unchanged)
- React + TypeScript + Vite frontend; FastAPI backend (routes, services, repositories and providers).
- SQLite (source of truth) plus ChromaDB (rebuildable vectors); PDFs on disk under per-user folders.
- Swappable `EmbeddingProvider`, `LLMProvider` and `VectorStore` interfaces; embedding profiles tracked for re-indexing.
- Database-backed job queue with one in-process worker for restart-safe processing.
- Single local user until Phase 9, `user_id` everywhere so authentication can be added without a rewrite.
- Evaluation framework in `backend/evals/` from Phase 5.
Details: `TECHNICAL_DECISIONS.md`.

## Collaboration and deployment plan (recorded 2026-11-21, details in TD-013 and TD-014)
- The owner (GitHub user `tambesujal406-design`) owns the public repository `documind` (found public on 2026-11-27 and kept public by the owner's choice, TD-020). The collaborator, GitHub user `prathameshsail72-hue`, was invited on 2026-11-26, after `SETUP_GUIDE.md`, the licence decision (TD-017), the `LICENSE` file and the new README were on `main`, and accepted (reported by the owner on 2026-11-27). A personal repository gives a collaborator one fixed access level (read and write): they can push branches and merge pull requests but cannot change the repository's settings.
- Both contribute through branches and pull requests, with meaningful commits. GitHub enforces the pull request rule on `main` (ruleset "Protect main", TD-020).
- Deployment target: GitHub for source, Vercel for the React + Vite frontend, a separate host for the FastAPI backend, worker and persistent data. Goal: one live URL shared in both LinkedIn posts.
- **Nothing is deployed before Phase 11.** The deployed app gets no public URL before Phase 9 authentication exists. The source repository is public already, so no secret may ever be committed (TD-020).
- The frontend reads the API address from `VITE_API_BASE_URL` (done in P1.7a, TD-019), never a hardcoded address.

## Technologies and dependencies
Confirmed installed on the owner's laptop (Windows 11 Home Single Language, 64-bit):
| Tool | Version | Notes |
|---|---|---|
| Git | 2.56.0 | `init.defaultBranch` set to `main`; commit email is the GitHub noreply address |
| Python | 3.12.10 | Use `py -3.12` for DocuMind. Also installed: 3.15.2 (default), 3.14, 3.13 (Store) |
| Node.js | 24.22.3 | Vite 8 needs 20.19+ or 22.12+ |
| npm | 11.19.1 | |
| VS Code | 1.147.0 (x64) | Extensions installed: Python, Pylance, ESLint, Tailwind CSS IntelliSense (plus Claude Code, Live Server). The frontend uses Oxlint, so the ESLint extension is unused there (TD-018) |

Backend packages in `backend/.venv`, pinned in `backend/requirements.txt` and `backend/requirements-dev.txt`:
| Package | Version | Purpose |
|---|---|---|
| fastapi | 0.165.0 | Web framework |
| uvicorn[standard] | 0.54.0 | Server |
| pydantic-settings | 2.16.3 | Reads settings from environment variables and a `.env` file (TD-019) |
| pymupdf | 1.28.2 | PDF text, pages and outline (AGPL-3.0 or commercial; DocuMind uses it under AGPL-3.0, TD-017) |
| chromadb | 1.5.9 | Embedded vector database (TD-016) |
| pytest | 9.2.0 | Test runner (dev) |
| httpx2 | 2.16.2 | Used by Starlette's `TestClient` (dev, see TD-015) |

Installed automatically and not pinned directly: pydantic 2.14.4, starlette 1.10.0, numpy 2.5.5, onnxruntime 1.32.0, and dozens more, mostly ChromaDB's dependencies. `httpx` 0.28.1 is among them (ChromaDB needs it) and sits next to `httpx2` without causing a warning.

Frontend packages in `frontend/node_modules`, exact versions locked in `frontend/package-lock.json` (`package.json` uses ranges):
| Package | Version | Purpose |
|---|---|---|
| vite | 8.3.8 | Dev server and build |
| react, react-dom | 19.3.1 | UI library |
| typescript | 7.0.2 | Type checking (`tsc -b` runs before every build) |
| tailwindcss, @tailwindcss/vite | 4.3.5 | Styling, as a Vite plugin (no config file) |
| lucide-react | 1.78.0 | Icons |
| @vitejs/plugin-react | 6.3.0 | React support in Vite |
| oxlint | 1.94.0 | Code checker (the template's default, TD-018) |
| @types/react, @types/react-dom, @types/node | 19.3.0, 19.3.0, 24.19.2 | Type definitions |

Not installed yet (added when a screen needs them): React Router, TanStack Query, react-pdf.

## Commands to run the application
Backend: run in PowerShell from `C:\dev\documind\backend`.
- Activate the virtual environment (once per terminal window; the prompt then shows `(.venv)`): `.\.venv\Scripts\Activate.ps1`
- Run the API (port 8000): `python -m uvicorn app.main:app --reload`, then open http://127.0.0.1:8000/health and http://127.0.0.1:8000/docs. Stop it with `Ctrl+C`.
- Without activating, from the same folder: `.\.venv\Scripts\python.exe -m uvicorn app.main:app --reload`
- Settings (TD-019): the API works with built-in development defaults. To change one, copy `.env.example` to `.env` and edit it. The server must be started from `backend/`, because it looks for `.env` in the folder it starts in.
- Run the tests: `python -m pytest` (expect `7 passed`)
- Check that PyMuPDF and ChromaDB really work on this machine: `python scripts/check_dependencies.py` (expect two `PASS` lines and `All checks passed`)
- Rebuild the environment (proven on 2026-11-22): `deactivate`, `Remove-Item -Recurse -Force .venv`, `py -3.12 -m venv .venv`, `.\.venv\Scripts\Activate.ps1`, `python -m pip install -r requirements-dev.txt`
- Always run Python tools as `python -m ...` (TD-015).

Frontend: run in PowerShell from `C:\dev\documind\frontend`. The Python environment does not need to be active.
- Install packages (first time, or after `package.json` changes): `npm install`
- Install exactly what the lock file says (new machine or clean rebuild): `npm ci`. Proven on 2026-11-25: `Remove-Item -Recurse -Force node_modules`, then `npm ci`, then `npm run build` gave an identical build.
- First time only (TD-019): `Copy-Item .env.example .env.local`. This holds `VITE_API_BASE_URL=http://127.0.0.1:8000`. Vite reads it when it starts, so restart `npm run dev` after any change. `.env.local` is gitignored.
- Run the app (port 5173): `npm run dev`, then open http://localhost:5173/. Stop it with `Ctrl+C`.
- Run both together: backend in one PowerShell tab (`Ctrl+Shift+T` opens another), frontend in the other. The "Connection" box in the sidebar (on a phone: the menu button) should read "Backend connected (documind-api)". With the backend stopped it reads "Backend not reachable".
- Check the code: `npm run lint` (blocked by Windows since 2026-11-24, see Known issues). `npm run build` also runs the TypeScript check.
- Build the production version into `dist/`: `npm run build`
- Serve the built version (port 4173): `npm run preview`
- See the other states of the Documents screen (sample data and a pretend server, until P3.5): add `?mock=empty`, `?mock=error`, `?mock=slow` or `?mock=fast` to the address, for example http://localhost:5173/?mock=empty. Words can be combined with a comma (`?mock=empty,fast`). `fast` makes uploads and processing about ten times quicker. The documents live in memory, so a reload starts again from the sample.
- Act out upload cases with any PDF by renaming it first (the word can be anywhere in the name): `fail-temporary` fails while indexing and Retry then works; `fail-permanent` fails straight away and offers no Retry; `encrypted` is refused as password protected. Uploading the same file twice shows "already in your library".

## Tests performed and results
- 2026-11-21: `python -m pytest` gave `1 passed` with no warnings (`tests/test_health.py`).
- 2026-11-21: the server started with `python -m uvicorn app.main:app --reload`. The owner confirmed `/health` returned `{"status":"ok","service":"documind-api"}` and `/docs` showed the interactive documentation.
- 2026-11-21: PyMuPDF 1.28.2 passed the check (made a 2-page PDF with an outline, saved it, reopened it, read the text and outline). ChromaDB 1.5.9 installed from a prebuilt Windows wheel and imported.
- 2026-11-22: `python scripts/check_dependencies.py` gave `PASS PyMuPDF` and `PASS ChromaDB` (stored 3 vectors, kept them across a restart in a separate process, found the nearest, deleted one document's vectors), then `All checks passed`. `python -m pytest` gave `1 passed` with no warnings.
- 2026-11-22: the virtual environment was deleted and rebuilt from `requirements-dev.txt` alone. The same checks and pytest passed again, so the requirements files are complete.
- 2026-11-22: `npm install` added 28 packages with 0 vulnerabilities. `npm run dev` started Vite 8.3.8 and the owner confirmed the starter page loaded at http://localhost:5173/ and its counter button worked. After adding Tailwind, the owner confirmed the placeholder page was styled (centered, bold heading, rounded badge).
- 2026-11-23: after adding lucide-react, the owner confirmed the icon tile renders. `npm run lint` gave 0 warnings and 0 errors. `npm run build` passed (2132 modules transformed; JavaScript 223.73 kB, 70.39 kB gzipped; CSS 8.14 kB). `npm run preview` served the built app at http://localhost:4173/ and the owner confirmed the page, the `DocuMind` title and the 412-byte favicon file. The unused starter files were gone.
- 2026-11-23: `python -m pytest` gave `7 passed` on the owner's laptop: the health test plus 6 CORS tests (`tests/test_cors.py`).
- 2026-11-24: frontend `npm run build` passed with the new code (2133 modules transformed; JavaScript 225.38 kB, 71.09 kB gzipped; CSS 10.17 kB). `git check-ignore -v .env.local` showed it is ignored (`frontend/.gitignore` line 13, `*.local`). With both servers running, the owner saw the badge read "Backend connected (documind-api)". With the backend stopped it read "Backend not reachable" with the start hint, and after restarting the backend it was green again. Before that, the logic of `api.ts` was tested under Node with a fake `fetch`: address unset gives `ApiNotConfiguredError` with no network call, a trailing slash is trimmed, and an error status throws.
- 2026-11-24: `npm run lint` failed twice because Windows blocked Oxlint's native file (see Known issues).
- 2026-11-24: `git check-ignore -v` confirmed that `backend/.env` is ignored (root `.gitignore` line 3, rule `.env`) and that `frontend/.env.local` is ignored.
- 2026-11-25: frontend clean rebuild: `node_modules` deleted, `npm ci`, then `npm run build` passed with identical output (2133 modules; `index-CnFYzOV-.css` 10.17 kB and `index-BkS5E6j9.js` 225.38 kB). `git status` stayed clean, so `package-lock.json` was not changed. `npm run lint` was blocked a third time, even after the reinstall, and Windows Security showed a notice that it could not confirm who published `oxlint.win32-x64-msvc.node`.
- 2026-11-25: backend clean rebuild: `.venv` deleted and recreated with `py -3.12`, installed from `requirements-dev.txt` alone. `python -m pytest` gave `7 passed`, and `check_dependencies.py` gave `PASS PyMuPDF`, `PASS ChromaDB` and `All checks passed`.
- 2026-11-26: the `LICENSE` file's title line (`GNU AFFERO GENERAL PUBLIC LICENSE`, `Version 3, 19 November 2007`), its line count (661) and its section 13 ("Remote Network Interaction", line 540) were checked.
- 2026-11-27: on `main` (merge commit `7ffd508`) the annotated tag `phase-1-complete` was created and pushed. `git tag -n1` listed it, and a second `git push` answered "Everything up-to-date". The history check listed only `backend/.env.example`, `frontend/.env.example` and `frontend/src/vite-env.d.ts` as added files with sensitive-looking names, and `git grep` for common API-key and private-key patterns across every commit printed nothing. These checks cover common formats only.
- 2026-11-27: GitHub Settings, Advanced Security (read from screenshots): Secret Protection on, push protection on, dependency graph and Dependabot alerts off and then on after the owner switched them (second screenshot), Dependabot security updates off, malware alerts off at last sight, CodeQL not set up, the three AI Scan options off, private vulnerability reporting not enabled.
- 2026-11-27: the ruleset "Protect main" was read back from screenshots: Active, bypass list empty, target `main` ("Applies to 1 target"), rules as listed in TD-020. A test commit made locally on `main` was pushed with `git push origin main` and GitHub refused it: `GH013: Repository rule violations found for refs/heads/main` and `Changes must be made through a pull request`. The whole push was rejected, so the test commit never reached GitHub.
- 2026-11-28, P2.1, **in Claude's sandbox, not on the owner's laptop**: Playwright with Chromium drove the built page, 18 of 18 checks passed: the theme buttons switch the page between light and dark and the chosen button is announced as pressed; the choice survives a reload; a saved dark choice shows dark colours on the first paint (no flash); with System selected the page follows a change of the operating system's setting; at phone width the menu opens, and closes with Escape and with a click on the dimmed area; no sideways scrolling at phone width; the badge showed "Backend connected" against a stand-in server and "Backend not reachable" with none. Screenshots (wide light, wide dark, phone dark, phone drawer) were looked at. A script checked the text-on-background colour pairs: every text pair is at least 4.5 to 1 in both themes (one dark pair, white on the button hover colour, measured 4.27 and was darkened). `tsc` 7.0.2 exited 0 on the new files, and a deliberate mistake (an unused variable and a bad import) was caught, so the check does bite. **Differences from the laptop:** the icons were stand-ins from another icon set (the real names in lucide-react 1.78.0 were not checked), React's types were a simplified stand-in, Tailwind was 4.3.3 instead of 4.3.5, and the fonts differ on Windows. So the laptop's `npm run build` is the real gate.
- 2026-11-28, P2.1, **on the owner's laptop** (from the terminal and browser screenshots): the bundle was fetched into the repository and `git switch` moved to the branch. `npm run build` (`tsc -b && vite build`) passed with real types and the real packages: Vite 8.3.8, 2137 modules transformed, `index.html` 1.34 kB, CSS 18.61 kB (4.85 kB gzipped), JavaScript 236.05 kB (74.24 kB gzipped), built in 1.11 s. `npm run dev` started (ready in 401 ms) and http://localhost:5173/ was opened in Edge in the dark theme: the sidebar with the logo, the navigation icons and the "Soon" tags, the theme switch with Dark selected, the empty-state card, the "Design language" card with its swatches and the `p. 12` and `p. 14` citation chips, and the Connection box reading "Backend not reachable" with its hint (the backend was not running, so that is the expected state). The serif headings and all the icons that are visible on a wide screen rendered. This build and screenshot were made before the warning colour change of 2026-11-29.
- 2026-11-29, P2.1, in Claude's sandbox: the warning colour was changed from amber to orange (the owner's dark-mode screenshot showed it almost the same as the citation highlighter). The 18 browser checks were run again and passed (18 of 18), and the wide light and dark screenshots were looked at again.
- 2026-11-29, P2.2, **in Claude's sandbox only**: (1) the plain functions behind the screen were run under Node, 10 of 10 checks passed (sizes such as 1536 bytes to "1.5 KB", ages such as "Yesterday" and "6 days ago", search ignoring case and surrounding spaces, the status filter, the four sorts including "Chapter 2" before "Chapter 10", search and filter together, the input list left unchanged); (2) Playwright with Chromium drove the built page, 34 of 34 checks passed (the 9 sample cards and "9 documents", newest first, the badge counts 4, 2, 1, 1 and 1, the 28% progress bar and the "34 of 120" text, the indeterminate bar, the failed reason, search, no-match and clear, the status filter, three sorts, a long name cut off with its full name as a tooltip, three columns on a wide screen and one on a phone, no sideways scroll on a phone, a visible keyboard focus outline, the empty state, the error state and "Try again", the loading placeholders and the cards arriving afterwards, no console errors); the first run found a real bug (on a phone a long file name stretched the page to 746 px because the grid column sized itself to the name; fixed with `grid-cols-1`); (3) `tsc` 7.0.2 exited 0 against stand-in React and icon types; (4) every text and background pair used by the screen is at least 4.5 to 1 in both themes (lowest 5.37); (5) screenshots of the wide light and dark pages, the phone, and the empty, error, loading and no-match states were looked at.
- 2026-11-30, P2.2, **on the owner's laptop** (from screenshots): `npm run build` passed with the real packages (2145 modules; CSS 21.47 kB, 5.34 kB gzipped; JavaScript 246.25 kB, 77.20 kB gzipped), so the new lucide-react icon names `Search` and `Upload` exist in version 1.78.0. `npm run dev` was ready in 498 ms, and the Documents screen was seen in Edge at http://localhost:5173/ in light mode with the real fonts (with the Connection box reading "Backend not reachable", the backend not running). `git push -u origin sujal/p2-2-documents-dashboard` succeeded. Dark mode, phone width and the `?mock=` states of this screen were not reported.
- 2026-12-02, P2.3, **in Claude's sandbox only**: (1) `tsc` 7.0.2 against stand-in React and icon types. The first run gave six errors, all caused by the stand-ins differing from React's real types (a `useRef` holding a number reported as possibly null, and a `key` not allowed on a component), none in the code; the stand-ins were corrected to match and the run exited 0. (2) The 34 P2.2 browser checks were updated for the tenth sample document and the enabled Upload button and run again: 35 of 35 passed. (3) 69 new browser checks (Playwright and Chromium, against the real built page) passed: the Upload button opens a multi-file PDF picker; a file appears as Queued, then Processing with "Indexing passages (n of total)", then Ready with a page count; the same file again gives the "already in your library" notice and no second card; a `.txt`, an empty file, a fake `.pdf` and a 26 MB file are each refused with the right message and nothing is added; exactly 25 MB is accepted; a password-protected PDF is refused with a clear message; good files still upload when mixed with bad ones; a temporary failure ends as Failed with a Retry button and Retry then finishes as Ready; a permanent failure has no Retry and says why; the sample "History Essay Draft" retries from 18 of 45 and finishes; the Delete question closes with Escape, with Cancel and with a click on the dimmed backdrop and keeps the document, and Delete removes it with a "Deleted" message; information fades after about 8 seconds while an error stays; a document deleted while processing stays gone; deleting every document shows the empty state; dragging text does nothing, dragging a file shows the cover and stops the browser opening the PDF, leaving hides it, dropping uploads, and a dropped non-PDF is refused; 41 files at once stop at exactly 50 documents with the limit message; the empty state uploads; at phone width nothing scrolls sideways with long names and the dialog open; keyboard focus stays inside the dialog and returns to the Delete button after Escape; no console errors or warnings. The first run gave 67 of 69: both misses were wrong expectations in my own checks (a size printed as "26 MB" and not "26.0 MB", and a hint that appears in two places), not faults in the screen. (4) Contrast of the 16 new text and background pairs (messages, dialog, Delete and Retry buttons, drop cover, hints): at least 4.5 to 1 in both themes (the trash icon, which only needs 3 to 1, is 5.37 and 5.62; the lowest text pair is 5.55). (5) Screenshots of uploading, processing, failed states, rejected files, the Delete question, the drop cover, the dark theme and the phone were looked at.
- Not tested: the dependency checks ran only on the owner's laptop (Windows, Python 3.12.10, Node 24.22.3). The collaborator's machine and the future backend host are untested. A fresh `git clone` followed by `SETUP_GUIDE.md` on a second computer has not been done yet; the collaborator's first setup is that test. The frontend has no automated tests yet. The "Backend address not set" badge was not seen in a browser; only the `api.ts` logic behind it was tested (under Node). P2.1: not yet seen on the laptop are System mode, phone width and the menu drawer (the `Menu` and `X` icons), the sidebar badge in its connected state, and the keyboard focus ring (light mode was seen on 2026-11-30), and nothing was tried on a real phone. The warning colour change of 2026-11-29 was built on the laptop as part of the P2.2 build, but the orange has not been seen on screen there. P2.2: built and seen in light mode on the laptop, but not dark mode, phone width or the `?mock=` states. P2.3 has not been built or seen on the laptop at all: `Trash2` is one new lucide-react icon name that must exist in version 1.78.0; a real file dialog and a real drag of a file from Windows Explorer were not tried (the sandbox used Playwright's file chooser and synthetic drag events); how a 25 MB upload feels is unknown, because the pretend server has no real transfer and the screen shows no byte progress yet; and the sandbox used stand-in React types and stand-in icons. There are still no automated frontend tests (the checks above were run by hand and are not kept in the repository). The ruleset's blocks on force pushes and on deleting `main` were not tried (only the pull-request rule was), and that Required approvals = 0 was saved was not confirmed by a reload (the form showed 0). The first merge under the ruleset will show it: a pull request that still needs approval cannot be merged by its author.

## Known bugs and unresolved issues
- No known bugs.
- **Decided (TD-017, 2026-11-26):** PyMuPDF is AGPL-3.0 or commercial. DocuMind keeps PyMuPDF and is released under AGPL-3.0, with a `LICENSE` file. PDF extraction is still built behind an interface in Phase 4, so switching later stays possible. This is not legal advice.
- **The repository is public (found 2026-11-27, TD-020).** Every commit so far, and every commit from now on, is visible to everyone. Never commit a key, a password, a token or a `.env` file. If a secret is ever pushed, treat it as leaked: replace it at the provider first, then clean the history. How and when the repository became public is not known; these documents said private until 2026-11-27.
- **GitHub requires two-factor authentication on the owner's account before 2027-01-08** (banner on the Settings pages, 2026-11-27). After that date the account is restricted from account actions, which would block pushing and merging. Not done at the time of writing. The collaborator may see the same banner.
- Windows 11 Smart App Control blocked `pip.exe` ("An Application Control policy has blocked this file"). Workaround: run Python tools as `python -m ...` (TD-015). Compiled packages loaded fine (pydantic-core, watchfiles, httptools, PyMuPDF, ChromaDB, Vite, Tailwind). Oxlint is the exception since 2026-11-24 (next item). Do not disable Windows security.
- **Oxlint blocked (open, provisional plan, since 2026-11-24).** `npm run lint` failed three times (the third time after a clean `npm ci` on 2026-11-25) with "An Application Control policy has blocked this file", naming `node_modules\@oxlint\binding-win32-x64-msvc\oxlint.win32-x64-msvc.node`. The same lint run passed with 0 warnings on 2026-11-23, and why it changed is unknown. Nothing else is affected: `npm run build` (which includes the TypeScript check), the dev server and Tailwind all work. Smart App Control stays on, because turning it off cannot be undone without resetting Windows. Windows Security said it could not confirm who published that file (it has no publisher signature). Provisional plan (TD-018): keep Oxlint (the template default, no extra packages), treat the TypeScript check in `npm run build` as the frontend's gate on this laptop, and add a GitHub Actions check that runs lint, build and tests on every pull request, where Windows is not involved. That CI milestone is proposed and waits for the owner's confirmation (`TASKS.md`). Switching to ESLint was considered and not chosen, because it adds many packages and its TypeScript 7 support was not checked.
- `gnu.org` could not be reached from the owner's network on 2026-11-26 (PowerShell: unable to connect; browser: connection timed out), while GitHub worked. The AGPL text was taken from GitHub's licence data instead. Any step that needs `gnu.org` may fail on this network.
- The "new pip release available" notice is ignored for now (pip is 25.0.1).
- VS Code showed one "Error refreshing packages" notice from its Python Environments extension on 2026-11-23. It did not affect the project and was not investigated.
- Open risks: free-tier API quotas, scanned PDFs without text, ChromaDB's size and memory on a small backend host (check in P11.2, TD-014). The ChromaDB install risk on Windows is retired.
- Deployment constraints (TD-014): Vercel Hobby does not support collaboration on private repositories, which does not apply while the repository is public (re-check Vercel's terms in Phase 11). Free backend hosting is weak for a persistent-disk, always-on service, which is a Phase 11 decision.
- Deferred decisions: embedding provider (Phase 5), LLM provider (Phase 6), PDF viewer (Phase 6), backend host and Vercel plan (Phase 11), cross-origin auth method (Phase 9). See TD-012.

## Owner environment
Windows 11 laptop (an earlier version of this file said Windows 10, which was wrong), 8 GB RAM, Intel Core i3, integrated graphics, 512 GB storage. Free Claude plan with usage limits. Project folder: `C:\dev\documind`. Repository: https://github.com/tambesujal406-design/documind.git (public).

## Working agreements
- From 2026-11-28 Claude works through the plan on its own and asks the owner only for what only the owner can do (GitHub actions, commands on the laptop, looking at the screen). Claude has no push access to the repository, so work is delivered as a Git bundle file; the owner fetches it, pushes the branch and opens the pull request.
- Earlier rule, still true for anything that touches the owner's machine or accounts: each command explained, exact Windows commands, and where to run it.
- Do not repeat completed checks. Do not overwrite or recreate existing files or working configuration.
- Each code milestone is built on its own branch named `sujal/<milestone-id>-<topic>` and merged through a pull request (TD-010, TD-013).
- Small milestones, each with a meaningful commit and updated docs (TD-010, TD-011).
- `PROJECT_STATE.md` is updated after every completed milestone.
- Run Python tools as `python -m ...` (TD-015).
- "Verified" means the owner ran it and reported the result. Anything Claude checked only in its own sandbox is labelled that way.
- Complete code for every created or changed file, with exact file paths.

## Exact next steps
1. Owner: open the pull request for the P2.2 branch (the link is in the delivery message), merge it with "Create a merge commit", and update local `main`. Do not delete the P2.2 branch yet, because the P2.3 branch is built on it.
2. Owner: fetch the P2.3 bundle (commands are in the delivery message), run `npm run build` and `npm run dev`, and try it: upload a real PDF with the button and by dragging it onto the page, upload the same one twice, try a `.txt` file, rename a PDF to include `fail-temporary`, `fail-permanent` and `encrypted` and upload each, press Retry, delete a document, and look at it in light, dark and at phone width. Add `?mock=fast` to the address to speed it up. Report any build error word for word, especially one about the `Trash2` icon.
3. Owner: if it looks right, push the P2.3 branch, open its pull request against `main`, merge it with "Create a merge commit", delete both branches, and update local `main`. Ask the collaborator to read TD-021, TD-022 and TD-023 and say "agreed" or what to change (TD-013).
4. Owner: enable two-factor authentication on the GitHub account before 2027-01-08.
5. Collaborator: follow `SETUP_GUIDE.md` on their own computer and report every step that fails. That is the first test of a fresh clone on a second computer.
6. Decide whether to add the proposed GitHub Actions check (lint, build and tests on every pull request), which also gets around the Oxlint block (TD-018) and could carry CodeQL scanning (TD-020).
7. Claude: P2.4 (chat screen with citation chips, sample data), then P2.5 and P2.6, working on top of the P2.3 branch until it is merged.
8. After the collaborator's first pull request, decide whether to raise Required approvals on `main` from 0 to 1 (TD-020).
