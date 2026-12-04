# DocuMind: Tasks

Last updated: 2026-12-04

Shared task tracker (see TD-013 in `TECHNICAL_DECISIONS.md`). Before starting a milestone, put your name in the Owner column inside your pull request. One milestone has one owner. Status is Todo, In progress or Done.

The full plan for every phase is in `DEVELOPMENT_ROADMAP.md`. The current state of the project is in `PROJECT_STATE.md`.

## Phase 1: Project initialization and environment setup

| ID | Milestone | Owner | Status |
|---|---|---|---|
| P1.1 | Environment audit | Sujal | Done |
| P1.2 | Git and GitHub identity | Sujal | Done |
| P1.3 | Repository skeleton and first commit | Sujal | Done |
| P1.4 | Backend scaffold (virtual environment, `/health`, first pytest) | Sujal | Done |
| P1.5 | Dependency spike (PyMuPDF, ChromaDB) | Sujal | Done |
| P1.6 | Frontend scaffold (Vite, React, TypeScript, Tailwind, Lucide) | Sujal | Done |
| P1.7a | Connect frontend to backend (settings, CORS, `VITE_API_BASE_URL`, status badge) | Sujal | Done |
| P1.7b | Close Phase 1: clean-install rehearsal, `SETUP_GUIDE.md`, lint plan, PyMuPDF licence decision (AGPL-3.0) and `LICENSE`, README | Sujal | Done |
| P1.7c | After the P1.7b merge: collaborator invited and accepted; repository found public and kept public, so history checked for secrets, secret scanning, push protection and dependency alerts confirmed or switched on, ruleset "Protect main" added and tested (TD-020); tag `phase-1-complete` | Sujal | Done |

## Phase 2: Frontend design and implementation

| ID | Milestone | Owner | Status |
|---|---|---|---|
| P2.1 | Design tokens, light and dark theme, layout shell (TD-021) | Sujal | Done. Run on the owner's laptop 2026-11-28, merged by pull request #7 on 2026-11-29 |
| P2.2 | Documents dashboard (cards, status badges, empty state, search, filter, sort) (TD-022) | Sujal | Done. Built and viewed on the owner's laptop 2026-11-30, merged by pull request #8 on 2026-12-02 |
| P2.3 | Upload UI and processing, failed and retry states, delete (TD-023) | Sujal | In progress: built; seen running on the owner's laptop 2026-12-02; the branch is not pushed yet and its pull request is not opened |
| P2.4 | Chat UI with citation chips (mock data) (TD-024) | Sujal | In progress: built and checked in the sandbox on top of the P2.3 branch; waiting for the owner's laptop check |
| P2.5 | Summary, comparison and study screens (skeletons) | Sujal | Todo |
| P2.6 | Loading, error and empty-state polish | Sujal | Todo |

## Decisions waiting

| Decision | Needed by | Reference |
|---|---|---|
| Run lint, build and tests automatically on GitHub for every pull request (GitHub Actions). Proposed. It also gets around Oxlint being blocked by Windows Smart App Control on the owner's laptop | Before the collaborator's first pull request, or early in Phase 2 | TD-018 |
| Embedding provider | Phase 5 | TD-012 |
| LLM provider | Phase 6 | TD-012 |
| Token vs cookie authentication across separate domains | Phase 9 | TD-014 |
| Backend host and Vercel plan (the repository is already public) | Phase 11 | TD-014 |

## Open actions

| Action | Who | By | Reference |
|---|---|---|---|
| Push the P2.3 branch, open its pull request against `main` and merge it ("Create a merge commit"); the P2.4 branch is built on it | Owner | Before the P2.4 pull request | TD-023 |
| Fetch the P2.4 bundle, run `npm run build` and `npm run dev`, and try the chat: "Ask questions" on a Ready card, the sample conversation, clicking the page chips and reading the source panel, new questions, an off-topic one, `fail-temporary` and Try again, `?mock=chat-empty` and `?mock=chat-error`, in light, dark and at phone width; report any error word for word, especially about the `Send` icon | Owner | Before the P2.4 pull request is merged | TD-024 |
| Read TD-021, TD-022, TD-023 and TD-024 and say "agreed" or what to change (TD-013 asks both people to agree to changes in `TECHNICAL_DECISIONS.md`; the collaborator already agreed to TD-020 on pull request #6 on 2026-11-29; the P2.1 and P2.2 pull requests are already merged) | Collaborator | Soon | TD-021, TD-022, TD-023, TD-024 |
| Follow `SETUP_GUIDE.md` on your own computer and report every step that fails (the first test of a fresh clone on a second computer) | Collaborator | Before the first pull request | `SETUP_GUIDE.md` |
| Raise Required approvals on `main` from 0 to 1, so each person reviews the other's pull requests | Both agree | After the collaborator's first pull request | TD-020 |
| Optional extras: private vulnerability reporting, malware alerts, CodeQL scanning | Owner | Before Phase 11 | TD-020 |

## Later phases

Milestones for Phases 3 to 11 are listed in `DEVELOPMENT_ROADMAP.md` and are copied into this file when each phase starts.
