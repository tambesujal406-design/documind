# DocuMind: Technical Decisions

Last updated: 2026-12-02 (P2.3 recorded as TD-023; the P2.2 laptop check and the collaborator's agreement to TD-020 recorded)

Status legend: **Accepted** = approved by the owner. **Provisional** = sensible default, to be tuned or verified. **Deferred** = decided later, after live checks.

## Revision log

- 2026-11-20: Phase 0 approved. Seven refinements added: TD-004 (embedding swap and re-index), TD-006 (security), TD-007 (durable processing), TD-008 (evaluation), TD-009 (single-user, multi-user ready), TD-010 (Git and GitHub), TD-011 (free-plan workflow).
- 2026-11-20: TD-007 **replaces** the earlier plan to use FastAPI BackgroundTasks. BackgroundTasks do not survive a restart, so we use a database-backed job queue with one in-process worker.
- 2026-11-21: Collaboration and deployment plans recorded as TD-013 (two-person Git workflow) and TD-014 (deployment constraints and guardrails). The approved architecture is unchanged. TD-010 gains one rule: once a collaborator joins, nothing goes straight to `main`.
- 2026-11-21: P1.4 findings recorded as TD-015 (Windows development conventions: run Python tools as `python -m`, `httpx2` as the test client). TD-013 gains the merge-method rule.
- 2026-11-22: P1.5 findings recorded as TD-016 (ChromaDB kept, PyMuPDF 1.28.2 pinned, dependency check script) and TD-017 (PyMuPDF licence, decision open). TD-012 updated. TD-001, TD-014 and TD-015 gain one note each.
- 2026-11-23: P1.6 findings recorded as TD-018 (frontend toolchain: exact versions, Tailwind 4 as a Vite plugin, Oxlint instead of ESLint, ports). TD-001 gains one note.
- 2026-11-24: P1.7a recorded as TD-019 (backend settings, CORS, the frontend's API address and status badge). TD-018 corrected: Windows blocked Oxlint on 2026-11-24, an open issue. TD-015 gains one note. P1.7 is now split into P1.7a and P1.7b, so references to P1.7 in TD-012, TD-014, TD-017 and TD-018 are updated.
- 2026-11-26: P1.7b recorded. TD-017 is now Accepted (keep PyMuPDF, release under AGPL-3.0) and the `LICENSE` file was added. TD-018 gains a provisional lint plan after Oxlint was blocked again. TD-012 and TD-014 updated.
- 2026-11-27: P1.7c recorded. The repository was found to be public (these documents said private) and the owner kept it public. New TD-020 (public repository safeguards). TD-010, TD-012, TD-013, TD-014 and TD-017 corrected.
- 2026-11-28: P2.1 recorded as TD-021 (design tokens, light and dark theme, layout shell). It is Provisional until the owner has seen it on the laptop. TD-018 and TD-019 gain one note each. Per TD-013 a new decision record needs the collaborator's agreement too, which is asked for in the pull request.
- 2026-11-29: TD-021 updated after the owner built and ran P2.1 on the laptop (the build passed) and after the warning colour was changed from amber to orange.
- 2026-11-29: P2.2 recorded as TD-022 (the Documents screen and its sample-data layer). It is Provisional until the owner has built it on the laptop. TD-021's note about the temporary page is updated.
- 2026-11-30: GitHub shows pull requests #6 (P1.7c, TD-020) and #7 (P2.1, TD-021) merged on 2026-11-29. TD-021 is now Accepted by the owner. The collaborator's agreement to TD-020 and TD-021 (TD-013) is not recorded yet.
- 2026-12-02: the collaborator commented "Agreed" on pull request #6 on 2026-11-29, after reviewing TD-020 and the P1.7c documents (read from the notification email the owner showed on 2026-11-30), so TD-020 has both people's agreement. Their agreement to TD-021 and TD-022 is not recorded. The owner built P2.2 on the laptop on 2026-11-30 (the build passed, and the screen was seen in light mode) and pushed its branch, so TD-022 now waits only for its pull request to be merged. As of 2026-12-02 GitHub shows no pull request for it yet.
- 2026-12-02: P2.3 recorded as TD-023 (upload, processing, retry and delete on the Documents screen, against a pretend server). It is Provisional until the owner has built it on the laptop. TD-022 is updated: ten sample documents instead of nine, the laptop check, and the upload button no longer disabled.

---

## TD-001 Technology stack (Accepted)

- **Frontend:** React, TypeScript, Vite, Tailwind CSS, Lucide Icons, React Router, TanStack Query, react-pdf (PDF preview and jump to page; confirm in Phase 6). Vite, React, TypeScript, Tailwind and Lucide are installed and locked in `frontend/package-lock.json` (P1.6, TD-018). React Router, TanStack Query and react-pdf are added when a screen needs them.
- **Backend:** Python 3.12, FastAPI, Uvicorn, Pydantic, SQLAlchemy 2.x, pytest. Alembic migrations are added in Phase 9, when the schema has settled.
- **Document processing:** PyMuPDF 1.28.2 (text per page, page metadata, PDF outline). Its licence is AGPL-3.0 or commercial, see TD-017.
- **Storage:** SQLite in WAL mode now, PostgreSQL later through SQLAlchemy. ChromaDB 1.5.9 (embedded) for vectors, confirmed in P1.5 (TD-016).
- **AI:** hosted LLM and hosted embeddings behind provider interfaces (TD-004). Providers are Deferred (TD-012).
- **Tooling:** VS Code, Git, GitHub. FastAPI's built-in `/docs` page replaces Postman.
- **Deliberately not used:** Docker (heavy on 8 GB RAM), local models, Celery or Redis, LangChain or LlamaIndex (the RAG pipeline is a few hundred lines; writing it ourselves means it is understood and has fewer dependencies).
- Exact versions are pinned in Phase 1 from installs the owner has verified.

## TD-002 Structure and layering (Accepted)

- Monorepo: `frontend/`, `backend/`, `docs/`.
- Backend layering: **routes → services → repositories and providers**. Routes never call an AI provider or the database directly.
- Prompts live in `backend/app/prompts/` as separate, versioned files.
- No provider SDK is imported outside `backend/app/providers/`.

## TD-003 Persistence and data model (Accepted, draft schema)

- SQLite is the source of truth for documents, chunk text and metadata, chats, summaries and jobs.
- ChromaDB holds vectors plus minimal metadata and can always be rebuilt from SQLite.
- PDFs live on disk at `backend/storage/users/<user_id>/documents/<uuid>.pdf`.

Draft tables (key columns only):

- `users`: id, email (nullable), password_hash (nullable), created_at.
- `documents`: id, user_id, display_name, stored_filename (uuid), size_bytes, sha256, page_count, status, status_detail, index_profile_id, chunker_version, created_at. Unique on (user_id, sha256).
- `chunks`: id, document_id, user_id, chunk_index, page_start, page_end, section, text, embedding_profile_id (nullable until embedded).
- `embedding_profiles`: id, provider, model, dimensions, input_scheme, is_active, created_at.
- `processing_jobs`: see TD-007.
- `conversations`, `conversation_documents`, `messages`, `message_citations` (message_id, chunk_id, label).
- `summaries`, `study_sets`: document_id, kind, content_json, prompt_version, created_at (Phases 7 and 8).

## TD-004 Swappable embeddings, model tracking and re-indexing (Accepted)

Requirement: change the embedding provider without rewriting the RAG pipeline; store model information; support re-indexing.

1. The pipeline depends only on two interfaces. `EmbeddingProvider` has `embed_documents`, `embed_query`, `provider_id`, `model_name` and `dimensions`. `VectorStore` has `upsert`, `query`, `delete_by_document` and `count`.
2. An `embedding_profiles` row identifies a provider, model, dimension count and input scheme. Exactly one profile is active, taken from `.env`.
3. Every embedded chunk records its `embedding_profile_id`. Each profile has its own Chroma collection (`chunks_<profile_id>`), so vectors from different models can never be mixed. A dimension mismatch on write is a hard error.
4. At startup the app compares `.env` with the active profile. If they differ, it registers the new profile and marks existing documents `needs_reindex`. It never mixes models silently.
5. Search covers only documents indexed with the active profile. Others show "Needs re-index".
6. A **re-index job** re-embeds the stored chunk text into the new collection. It does not re-read the PDF or re-chunk. Old vectors are deleted only after the new index for that document is complete, so a failure leaves the old index intact. Re-index is resumable (TD-007).
7. Re-index can run per document or for all documents. It shows a chunk and token estimate first, because free-tier quotas are limited.
8. Changing the chunking method is a separate "reprocess" action, tracked by `chunker_version`.
9. Evaluation reports record the embedding profile (TD-008).

## TD-005 RAG pipeline and citation integrity (Accepted)

- **Ingestion:** validate, store under a UUID name, extract per page, flag pages without text, chunk within page boundaries (about 1,000 characters, small overlap, section taken from the PDF outline when present), embed in batches, mark ready.
- **Answering:** rewrite the follow-up into a standalone question, search only the selected documents, apply a relevance gate (if nothing relevant, answer "not found" without calling the LLM), send labeled sources [S1]…[Sn] to the LLM, and require it to answer only from them.
- **Citation integrity:** the model returns the labels it used. The backend validates them against the retrieved chunks and fills in the real document, page and verbatim snippet from the database. The model never writes page numbers. Messages store chunk IDs, not copied text.
- Uploaded text is untrusted data (prompt-injection stance). The UI distinguishes quoted document text from AI-written explanation.
- Chunk size, overlap and top-k are Provisional and tuned with the evaluation framework (TD-008).

## TD-006 Document security (Accepted)

**Upload validation** (server-side, before any processing):
- Extension `.pdf` AND magic bytes `%PDF-` AND PyMuPDF can open it and finds at least one page. The client-declared MIME type is ignored.
- The upload is streamed to a temporary file with a running size check, never loaded whole into memory.
- Provisional defaults, all in `.env`: 25 MB per file, 500 pages per file, 50 documents and 500 MB per user.
- Encrypted or password-protected PDFs are rejected with a clear message (v1).
- Stored as `<uuid>.pdf`. The original name is sanitized and kept only as display metadata. It is never used to build a path.
- SHA-256 per user: uploading an identical file returns the existing document instead of creating a duplicate.
- PDFs are treated as untrusted input: text extraction only, nothing is executed. Isolating the parser in a separate process is reviewed in Phase 10.

**Access control:**
- Every request resolves a `current_user` dependency (TD-009). Repositories require a `user_id`, and unscoped query functions do not exist.
- Another user's document returns 404, not 403, so existence is not leaked.
- Vector queries always carry user and document filters, but only after ownership of the requested documents is verified in SQLite. The vector filter is a second layer.
- PDFs are served only through an authenticated endpoint (no static folder), with `X-Content-Type-Options: nosniff`.
- From Phase 3, isolation tests create a second user directly in the database and assert that no endpoint leaks across users, even before login exists.

**Safe deletion** (a durable job, so it can resume after a crash):
1. Mark the document `deleting`. It disappears from lists and search at once.
2. Delete its vectors from every collection, then verify the count is zero.
3. Delete the PDF file.
4. Delete chunks, summaries, study sets and citations (database cascade).
5. Delete the document row last.
If any step fails, the document stays `deleting` and is retried, including by a startup sweep. Conversations about only that document are deleted with it. Citations elsewhere show "source removed".

**Secrets and logging:** API keys live only in the backend `.env`. Document text and document-bearing prompts are never logged, and error messages never echo file contents.

## TD-007 Durable document processing (Accepted, replaces BackgroundTasks)

Requirement: survive restarts, track status, support retry, prevent duplicate processing.

- **Queue:** a `processing_jobs` table plus one in-process worker started in the FastAPI lifespan. Concurrency is 1, which suits the i3 and API quotas.
- **Job fields:** id, document_id, job_type (`ingest`, `reindex`, `delete`), status (`queued`, `running`, `succeeded`, `failed`), stage (`extract`, `chunk`, `embed`, `finalize`), attempts, max_attempts (default 3), error_code, error_message, heartbeat_at, timestamps.
- **Duplicate prevention:** a partial unique index on (document_id, job_type) where status is `queued` or `running`. The worker claims a job with an atomic `UPDATE ... WHERE status='queued'` and proceeds only if exactly one row changed. Identical re-uploads are handled by TD-006.
- **Restart recovery:** at startup, `running` jobs return to `queued` (attempts are kept, and jobs over the maximum become `failed`). A stale heartbeat (older than about 2 minutes) also counts as orphaned, which covers the `--reload` double-process case. Documents in `deleting` are resumed.
- **Idempotent stages:** chunks are replaced in one transaction. The embed stage embeds only chunks that have no vector for the active profile. Chroma writes use `upsert` with deterministic IDs (`chunk_<id>`), so repeating a stage is safe.
- **Retry:** transient errors (rate limit, network) retry automatically with exponential backoff up to the maximum. Permanent errors (corrupt file, encrypted file, no extractable text) fail with a readable message and no automatic retry. `POST /documents/{id}/retry` resumes a failed document from the failed stage.
- **Status for the UI:** document status is `pending`, `processing`, `ready`, `failed`, `needs_reindex` or `deleting`, plus stage, progress (chunks embedded of total) and error. The frontend polls with TanStack Query.
- SQLite runs in WAL mode with a busy timeout.

## TD-008 RAG evaluation framework (Accepted, built from Phase 5)

Location: `backend/evals/` with `datasets/` (JSONL cases), `fixtures/` (small self-authored or public-domain PDFs only), `run_eval.py`, `metrics.py` and `reports/`.

**Case types:** answerable, unanswerable, follow-up (with history), injection (the document contains instructions), and multi-document later. Start with about 30 to 40 hand-written cases.

**Metrics, cheapest first:**
- **Retrieval quality:** hit@k, recall@k and MRR against expected pages. This needs embeddings only, no LLM calls.
- **Answer accuracy:** required key facts present, by normalized string or regex match. An LLM judge is optional and off by default to save quota.
- **Citation correctness:** validity (every cited label maps to a retrieved chunk, which must be 100%), page precision and recall against expected pages, and snippet support.
- **Hallucination handling:** correct "not found" rate on unanswerable questions, false-refusal rate on answerable ones, and a check for numbers or names in the answer that appear in no retrieved chunk.

**Rules:**
- Evals call the same service functions as the app, never a separate code path.
- Flags `--retrieval-only`, `--limit N` and `--dry-run` (estimates API calls) protect quotas.
- Each report records the git commit, embedding profile, chunker version, prompt version and LLM model, and is compared against a committed baseline to catch regressions.
- Pass targets are set after the first baseline run, not guessed now.
- Placement: retrieval eval in Phase 5, answer, citation and hallucination eval in Phase 6, expansion in Phase 10.

## TD-009 Single-user development, multi-user ready (Accepted)

- `AUTH_MODE=single_user` is the only mode until Phase 9. The `users` table exists from the first migration with one seeded local user, and `get_current_user` returns it.
- Every user-owned table has a non-null `user_id`. File paths include the user ID, and vector metadata carries it.
- Phase 9 swaps the implementation of one dependency and adds password hashing, tokens, login and register screens, Alembic and rate limiting. It requires no data-model or service rewrite, and the Phase 3 isolation tests prove it.
- Lightweight development: no Docker, no Redis, one worker, SQLite WAL, Vite dev server.

## TD-010 Git and GitHub workflow (Accepted)

- The repository is initialized in Phase 1 before any application code. The first commit is `.gitignore` plus a stub README.
- The GitHub remote was planned to start **private** and become public in Phase 11 after a secret scan. **Correction (2026-11-27): it is public**, and the owner chose to keep it public. The history was checked on 2026-11-27, GitHub's secret scanning and push protection are on, and `.env` files are ignored (TD-020). A final scan stays in P11.1.
- Gitignored: `.env`, `storage/`, virtual environments, `node_modules`, uploaded PDFs, Chroma data and eval reports (except the committed baseline). `.env.example` is committed.
- `main` always works. Each milestone gets its own branch (for example `p1-backend-scaffold`), merged through a pull request. Docs-only fixes may go straight to `main` while the owner works alone. Once a collaborator joins, every change goes through a pull request (TD-013).
- Commits follow Conventional Commits (`feat:`, `fix:`, `docs:`, `test:`, `chore:`, `refactor:`), small and specific.
- **Milestone Definition of Done:**
  1. It works, verified by the owner running it.
  2. Tests pass.
  3. `PROJECT_STATE.md` and `TASKS.md` are updated, plus any other doc it affects.
  4. It is committed with a meaningful message and pushed.
  5. A phase-end tag `phase-N-complete` is created when a phase finishes.

## TD-011 Working within free-plan usage limits (Accepted)

- A milestone is one verifiable outcome, about 5 files at most, ending in a working state and a commit. Every milestone is a safe pause point.
- Planning is just-in-time. The roadmap details the current phase's milestones and outlines later phases.
- Complete code only for files created or changed. The owner pastes back errors or the last ~20 lines of output, and uses `git diff` for reviews.
- `PROJECT_STATE.md` is updated at every milestone, so a usage limit never strands the project. A Handoff Report is produced on request and saved in `docs/handoffs/`.
- **Verification honesty:** Claude's chat sandbox cannot install packages, so "verified" means the owner ran it and pasted the result. Anything else is labeled "written, not yet run".
- Documents are created only when a milestone needs them.

## TD-012 Deferred decisions

| Decision | When | How |
|---|---|---|
| Embedding provider (for example Voyage AI or Gemini) | Phase 5 | Check live free-tier limits, then choose |
| LLM provider | Phase 6 | Check live free-tier limits, then choose |
| react-pdf vs simpler PDF viewer | Phase 6 | Try react-pdf first |
| ChromaDB vs SQLite plus NumPy fallback | Phase 1 (P1.5) | **Resolved 2026-11-22: ChromaDB 1.5.9 kept** (TD-016). The fallback stays possible behind `VectorStore` |
| PyMuPDF licence: keep it with an AGPL-3.0 repository, or switch to a permissive PDF library | Phase 1 (P1.7b) | **Resolved 2026-11-26: keep PyMuPDF, release DocuMind under AGPL-3.0** (TD-017) |
| Chunk size, overlap, top-k | Phases 5 and 6 | Tune against evals |
| Upload limit values | Phase 4 | Adjust after testing real PDFs |
| Cross-origin auth method (tokens vs cookies) | Phase 9 | Decide with separate frontend and backend domains in mind (TD-014) |
| Backend host (needs always-on process and a persistent disk) | Phase 11 | Re-check live pricing and limits, then choose (TD-014) |
| Vercel plan (the repository is already public, TD-020) | Phase 11 | **Updated 2026-11-27:** a public repository removes the Hobby collaboration problem. Re-check Vercel's terms and limits in Phase 11 (TD-014) |

## TD-013 Two-person Git workflow (Accepted, details Provisional)

Context: the owner owns the GitHub repository `documind`. A friend joins as a collaborator and both contribute to the same repository.

- **Ownership and timing:** the owner owns the repository. The friend was invited on 2026-11-26, once `SETUP_GUIDE.md`, the licence and the README were on `main`, so they can set up the same environment from it, and accepted (reported by the owner on 2026-11-27). A personal repository gives a collaborator one fixed access level (read and write): they can push branches and merge pull requests but cannot change settings. Each person sets their own GitHub noreply commit email.
- **No direct pushes to `main`** now that the collaborator has joined. Every change is a branch, then a pull request. The aim is review and merge by the *other* person. GitHub requires the pull request but, for now, no approval (Required approvals is 0, TD-020), so neither person is blocked while the other is away. Raise it to 1 when both agree, after the collaborator's first pull request.
- **Enforcement (updated 2026-11-27):** the repository is public, and rulesets are available on GitHub Free for public repositories. The ruleset "Protect main" enforces the pull request rule, blocks force pushes and deletion of `main`, and has an empty bypass list, so it applies to the owner too. A test push straight to `main` was refused. Details are in TD-020. GitHub's documentation (read 2026-11-26) says rulesets and branch protection are not available for private repositories on GitHub Free, so making the repository private again would switch this protection off.
- **Branch names:** `<yourname>/<milestone-id>-<topic>`, for example `sujal/p2-1-design-tokens`. One milestone has one author.
- **Avoid collisions:** both agree in `TASKS.md` who is on which milestone before starting. Prefer splitting by area (`frontend/` and `backend/`).
- **Shared files** (`PROJECT_STATE.md`, `TASKS.md`, `TECHNICAL_DECISIONS.md`): updated only inside the pull request that completes a milestone, after pulling the latest `main`. Changes to `TECHNICAL_DECISIONS.md` need both people to agree in the pull request.
- **Claude sessions:** each person uses their own Claude account and usage limits. `PROJECT_STATE.md` in the repository is the shared handoff, pasted into a fresh chat.
- **Commits:** Conventional Commits, meaningful messages, authored under each person's own GitHub account so the contribution history is accurate for both.
- **Merging:** pull requests are merged with GitHub's "Create a merge commit" option, so every meaningful commit stays in the history. The branch is deleted after merging, and everyone updates local `main` before starting the next milestone.

## TD-014 Deployment plan, constraints and guardrails (Plan Accepted, hosts Deferred, nothing deployed before Phase 11)

Plan: GitHub holds the source. Vercel hosts the React + Vite frontend (the `frontend/` folder set as the project root). A separate host runs the FastAPI backend, the background worker and the persistent data. One live URL is shared in both LinkedIn posts.

**Constraints found on 2026-11-21 (from the providers' own documentation and comparison articles; re-check before deploying):**
- **Vercel Hobby and collaborators:** Vercel's documentation says the Hobby plan does not support collaboration for private repositories, and that a commit is deployed only if its author is the owner of the Hobby team. Collaboration is free for public repositories, and Pro is the paid alternative. Update 2026-11-27: the repository is already public (TD-020), so this constraint does not apply now. Re-check Vercel's terms before deploying in Phase 11. Vercel is not involved before then.
- **Vercel cannot host the backend.** The backend needs an always-on process (the in-process worker, TD-007), a persistent disk (SQLite, uploaded PDFs, ChromaDB), and exactly one running instance (single SQLite writer, single worker).
- **Free backend hosting is weak for that shape.** Per a Render article and a comparison page: Render's free web services sleep after 15 minutes idle and no free persistent disk is listed; its free Postgres expires after 30 days. Railway's free plan has a small monthly credit and a 0.5 GB volume, and a paid plan of about $5 per month is recommended for persistent uptime. Fly.io has no free tier for new users. Oracle Cloud's Always Free VM exists but needs a credit card and self-management. The Phase 11 decision is between a small paid plan and a free tier with visible trade-offs. TD-007 restart recovery means a sleeping or restarted worker does not lose jobs.
- **Architecture unchanged.** TD-001 already names PostgreSQL as the later path. If no suitable host offers a persistent volume, switching storage would be a new decision recorded here.
- **ChromaDB's size (found in P1.5, TD-016).** It brings dozens of dependencies. That is fine on the owner's laptop, but at P11.2 check that the chosen host has enough memory and disk for the backend with ChromaDB loaded. The `VectorStore` interface (TD-004) allows a lighter store if needed.
- **PyMuPDF licence (TD-017).** A public network deployment is the case the AGPL covers, so that decision was made before Phase 11 and before the collaborator was invited (2026-11-26: AGPL-3.0).

**Guardrails before the deployed app has a public URL** (the source repository is already public, TD-020):
1. Phase 9 authentication is complete. `AUTH_MODE=single_user` must never be exposed publicly, because anyone could read the seeded user's documents and spend the owner's API quota.
2. Per-user daily limits on uploads, questions and re-indexing, tighter upload sizes for the demo, a quota cap, and friendly handling of provider rate-limit errors.
3. A visible notice that uploaded text is sent to third-party AI providers, with working document deletion (TD-006).
4. Secrets only as host environment variables. The frontend receives only `VITE_API_BASE_URL`, which is public by design. Never put keys in `VITE_` variables. Backend CORS allows only the Vercel domain(s). HTTPS only.
5. The frontend never hardcodes `localhost`: the API address comes from `VITE_API_BASE_URL` (done in P1.7a, TD-019).
6. Frontend and backend run on different domains, so the token-versus-cookie decision (SameSite, CORS credentials) is made in Phase 9 with that in mind.
7. Deployment files and a `DEPLOYMENT.md` are written in Phase 11, with separate development and production configuration.

## TD-015 Windows development conventions (Accepted)

Found while building P1.4 on Windows 11 Home with Smart App Control active (2026-11-21).

- **Run Python tools as modules:** `python -m pip`, `python -m pytest`, `python -m uvicorn`. Windows 11's Smart App Control blocked `pip.exe`, one of the small unsigned launcher programs that virtual environments generate, with the message "An Application Control policy has blocked this file". `pytest.exe` and `uvicorn.exe` are the same kind of launcher, so we avoid all of them. `python.exe` is signed and allowed, so the module form works. The compiled packages (pydantic-core, watchfiles, httptools) loaded without problems on the owner's machine. Do not turn off Windows security to work around this.
- **Test client:** `httpx2` (2.16.2) is pinned in `requirements-dev.txt`, not `httpx`. Starlette's `TestClient` now tries `httpx2` first and warns that using `httpx` is deprecated. `httpx2` is a fork of httpx 0.28.1 with the same public API and needs Python 3.11 or newer. Since P1.5, ChromaDB's dependencies install `httpx` 0.28.1 again next to `httpx2`. Starlette still prefers `httpx2`, and pytest showed no warning in a freshly rebuilt environment (2026-11-22).
- **Virtual environment:** `backend/.venv`, created with `py -3.12` (Python 3.12.10) because the machine's default `python` is 3.15. Activation with `.\.venv\Scripts\Activate.ps1` worked without changing PowerShell's script policy.
- **Pinning:** `requirements.txt` pins only the packages we use directly. Their dependencies float within compatible ranges.
- **Native files in Node tools can be blocked too (2026-11-24):** Oxlint's compiled file was blocked by the same Smart App Control. See TD-018. The same rule holds: do not turn off Windows security.

## TD-016 Vector store and PDF library confirmed (Accepted)

Found while running the P1.5 dependency spike on the owner's laptop (Windows 11 Home, Python 3.12.10), 2026-11-21 and 2026-11-22. It settles the ChromaDB row of TD-012.

- **ChromaDB 1.5.9 is kept.** It installed from a prebuilt Windows wheel with no compiler and nothing blocked, then passed a functional check run by `backend/scripts/check_dependencies.py`: three vectors written by one Python process, the folder reopened by a second process (restart persistence), a nearest-neighbour search that returned the right id, metadata and text, and deletion by a `document_id` filter, which is the operation safe deletion needs (TD-006). The SQLite plus NumPy fallback is not needed now. The `VectorStore` interface (TD-004) stays, so we can still switch.
- **Telemetry is off.** The check opens ChromaDB with `anonymized_telemetry=False`. The application must do the same when it opens the store in Phase 5.
- **Size.** ChromaDB pulls in dozens of dependencies (among them grpcio, kubernetes, opentelemetry, onnxruntime and tokenizers). We use none of the AI parts, because embeddings come from a provider (TD-004). The size is fine on the laptop and is a check at P11.2 (TD-014).
- **PyMuPDF is pinned to 1.28.2.** PyMuPDF 2.1 was tried first and pulled in heavy extra dependencies. A `pip install --dry-run` showed 1.28.2 needs none. It passed the check: a 2-page PDF with an outline was created, saved, reopened, and its text and outline read back.
- **Repeatable proof.** `python scripts/check_dependencies.py` prints one `PASS` or `FAIL` line per library. A new library gets one function and one line in `CHECKS`.
- **Reproducibility proven.** The virtual environment was deleted and rebuilt from `requirements-dev.txt` alone, and the checks and pytest all passed. The requirements files are complete for this machine.

## TD-017 PyMuPDF licence (Accepted 2026-11-26: Option A, AGPL-3.0)

Facts, from Artifex's licensing documentation read on 2026-11-21 (not legal advice; re-read the current terms before deciding): PyMuPDF is dual-licensed under the GNU AGPL-3.0 or a commercial licence from Artifex. Artifex states that offering software built on it as a network service requires making the full source of that software available under the AGPL, unless a commercial licence is bought. DocuMind is planned as a public network service (TD-014), so the question applies from Phase 11.

Options:
- **A. Keep PyMuPDF and release DocuMind under AGPL-3.0.** The repository is public anyway (planned for Phase 11, found already public on 2026-11-27), so publishing the source costs a portfolio project nothing. Consequence: the AGPL then applies to our code and to anyone who reuses it.
- **B. Switch to a library with a permissive licence** (for example pypdf or pdfminer.six). That allows a permissive licence such as MIT for our code. Consequence: re-test text quality, page metadata, outline support, speed and scanned-page detection, and redo the P1.5 check.

**Decision (2026-11-26): Option A.** The owner chose to keep PyMuPDF and release DocuMind under AGPL-3.0. The terms were re-read first. Artifex's licensing page says its open-source code cannot be deployed "as part of a server-based application or service" without disclosing the application's full source code under the AGPL to the users who interact with it, and that a commercial licence is required if the AGPL's requirements cannot be met. pypdf is BSD-3-Clause according to its FAQ. pypdfium2 is Apache-2.0 or BSD-3-Clause according to a PyPI page from 2022 (re-check before relying on it). Option B stays possible, because PDF extraction is built behind an interface in Phase 4.
- **The `LICENSE` file** holds the AGPL-3.0 text. It was taken from GitHub's licence data, because `gnu.org` could not be reached from the owner's network. A first attempt used GitHub's template picker and got the plain GPL-3.0 text by mistake (commit `9305ef8`). A check of the title line, the version line (`Version 3, 19 November 2007`) and section 13 ("Remote Network Interaction") caught it, and commit `3d62e66` replaced it. The final file has 661 lines, with section 13 at line 540.
- **In practice:** if someone runs a modified DocuMind as a network service, they must offer its users the source. The README says this in plain words. This is not legal advice.

Guardrails that hold either way:
- PDF extraction is built behind an interface in Phase 4 (P4.3), with no PyMuPDF import outside it, so switching later is one adapter.
- Decided before the collaborator was invited (P1.7b), because the licence changes what contributors are agreeing to. The matching `LICENSE` file was added in P1.7b. Update 2026-11-27: the repository was already public (TD-020), so the licence mattered earlier than planned. The decision stands.

## TD-018 Frontend toolchain confirmed (Accepted)

Found while building P1.6 on the owner's laptop (Windows 11 Home, Node 24.22.3, npm 11.19.1), 2026-11-22 and 2026-11-23.

- **Generated with** `npm create vite@latest frontend -- --template react-ts --no-interactive` (create-vite 9.3.4), after checking Vite's official guide (Node 20.19+ or 22.12+ required).
- **Exact versions** are locked in `frontend/package-lock.json`. `package.json` uses ranges such as `^`, so the lock file is what makes installs identical, and it is committed: Vite 8.3.8, React and React DOM 19.3.1, TypeScript 7.0.2, Tailwind CSS 4.3.5 with `@tailwindcss/vite` 4.3.5, lucide-react 1.78.0, `@vitejs/plugin-react` 6.3.0 and Oxlint 1.94.0. Installing and building reported 0 vulnerabilities.
- **Tailwind 4 is a Vite plugin.** `vite.config.ts` lists `tailwindcss()` next to `react()`, and `src/index.css` began as the single line `@import "tailwindcss";` (it holds the design tokens since P2.1, TD-021). There is no `tailwind.config` file and no PostCSS setup. Colours, fonts, spacing and dark mode became design tokens in CSS in P2.1 (TD-021). The colours on the P1.6 placeholder page were not part of the design.
- **Oxlint instead of ESLint.** The current Vite template ships Oxlint (`npm run lint`, configured in `.oxlintrc.json`). We keep it: it is the template default, it adds no extra dependency, and it reported 0 warnings and 0 errors on 2026-11-23 (Windows blocked it on 2026-11-24, see the Windows bullet below). The ESLint editor extension is not used for the frontend.
- **Icons:** `lucide-react` with named imports only (`import { FileText } from 'lucide-react'`), so unused icons are not bundled. Decorative icons get `aria-hidden="true"`.
- **Scripts and ports:** `npm run dev` (port 5173), `npm run build` (`tsc -b && vite build`, output in `dist/`, ignored by Git), `npm run lint`, and `npm run preview` (serves `dist/` on port 4173). The backend uses port 8000. The browser treats these as different origins, so the backend must allow the frontend's origin (CORS), which P1.7a set up from configuration (TD-019).
- **Windows:** on 2026-11-23 Vite 8, Tailwind 4.3 and Oxlint all ran with Smart App Control active and nothing was blocked. **That changed on 2026-11-24 (open issue, provisional plan below):** `npm run lint` failed three times (the third time after a clean reinstall with `npm ci` on 2026-11-25) with "An Application Control policy has blocked this file", naming `node_modules\@oxlint\binding-win32-x64-msvc\oxlint.win32-x64-msvc.node`. The same lint run had passed the day before. Windows Security showed a notice that it could not confirm who published that file (it has no publisher signature). Why it was allowed on 2026-11-23 is not known. `npm run build` (which includes the TypeScript check), the dev server and Tailwind were not affected. Smart App Control stays on, because turning it off cannot be undone without resetting Windows. **Provisional plan (2026-11-25; the owner did not object, so confirm it before relying on it):** keep Oxlint, because it is the template default and adds no packages. Do not turn off Smart App Control. On this laptop the frontend's gate is the TypeScript check inside `npm run build`. Run lint, build and tests automatically on GitHub for every pull request (GitHub Actions), where Windows and Smart App Control are not involved. That CI milestone is proposed in `TASKS.md` and not yet scheduled. Switching to ESLint was considered and not chosen: it adds many packages to work around one machine, and TypeScript 7 support in the ESLint tooling was not checked. TD-015's rule about running tools as modules is specific to Python.
- **Not added yet:** React Router, TanStack Query and react-pdf wait until a screen needs them (Phases 2 and 6).
- **Starter files removed:** the demo page, `App.css`, the logos, `icons.svg` and the starter README. A DocuMind favicon (`public/favicon.svg`) and the page title `DocuMind` replace them. The template's own `frontend/.gitignore` is kept next to the root one.
- **Clean install:** a rebuild of `node_modules` from the lock file with `npm ci` is part of the P1.7b rehearsal, the same way the Python environment was rebuilt in P1.5.

## TD-019 Backend settings, CORS and the frontend's API address (Accepted)

Built in P1.7a on the owner's laptop, 2026-11-23 and 2026-11-24. It carries out TD-014 guardrails 4 and 5 for local development.

- **Why CORS exists.** The page at `http://localhost:5173` and the API at `http://127.0.0.1:8000` are different origins, and a browser refuses to hand the API's answer to a page from another origin unless the API says that origin is allowed. This is the browser's rule, and curl or pytest would never show the problem.
- **Backend settings live in one place:** `backend/app/config.py`, a `Settings` class (pydantic-settings 2.16.3) read through a cached `get_settings()`. Values come from environment variables, or from a `.env` file in the folder the server is started from (always `backend/`). Everything has a development default, so the API runs with no `.env`. `backend/.env.example` is committed. A real `.env` is for secrets later (provider keys, Phases 5 and 6) and must stay out of Git. Only `frontend/.env.local` has been confirmed as ignored so far, so `backend/.env` is checked in P1.7b.
- **`CORS_ALLOWED_ORIGINS`** is a comma-separated list. The default is `http://localhost:5173,http://127.0.0.1:5173`. Spaces and blank entries are ignored. An allowed origin gets the CORS headers back. Any other origin gets none, so the browser blocks it, and a preflight request from another origin is answered with 400. In production the list is set to the Vercel domain only (TD-014).
- **Left open for Phase 9:** the middleware allows every method and header (`*`), and credentials are off. Phase 9 tightens this when the token-versus-cookie decision is made (TD-014, guardrail 6).
- **Tests:** `backend/tests/test_cors.py` has 6 tests: the allowed origin is echoed back, another origin gets no header, a preflight is accepted for the allowed origin and rejected for another, the list is read from the environment variable, and blank entries are ignored. With the health test, `python -m pytest` gave `7 passed` on the owner's laptop.
- **The frontend's API address** is `VITE_API_BASE_URL`, set in `frontend/.env.local` (ignored through `*.local`), with `frontend/.env.example` committed as the template. Every `VITE_` variable is public: it is built into the code the browser downloads, so it never holds a secret. Vite reads it only when the dev server starts. `src/vite-env.d.ts` gives it a type.
- **One file talks to the backend:** `frontend/src/api.ts` trims the address and any trailing slash and offers `getHealth(signal)`. If the address is not set it throws `ApiNotConfiguredError` without making any network call. Later API functions go beside it.
- **The status badge shows four states** (since P2.1 it is the component `frontend/src/components/BackendStatus.tsx`, shown in the sidebar's Connection card, with the same logic, TD-021): checking (amber, pulsing), connected (green, with the service name from `/health`), address not set (red, with a hint) and not reachable (red, with a hint). The check runs once when the page opens, through an `AbortController`, and a result that arrives after the request was cancelled is ignored. In development React runs the effect twice on purpose (StrictMode), so the backend may log two `GET /health` lines. The production build asks once.
- **Verified on 2026-11-24:** `npm run build` passed with real React types, and the owner watched the badge go green with both servers running, red with the backend stopped, and green again after the restart. A green badge also proves that the browser accepted the CORS headers.
- **Not verified:** the "address not set" badge was not seen in a browser (only the `api.ts` logic behind it, under Node). The frontend has no automated tests yet. Lint could not run (TD-018).

## TD-020 Public repository safeguards (Accepted 2026-11-27)

Found and set up in P1.7c on 2026-11-27, from the owner's screenshots of GitHub's pages and of the terminal. It corrects the earlier documents, which said the repository was private.

- **Finding.** The Collaborators page header read "Public repository". Until then these documents (TD-010, TD-013, TD-014) said the repository was private and would become public in Phase 11. How and when it became public is not known. The owner was asked and chose to keep it public.
- **What public means.** Every commit so far and every future commit is visible to everyone, and `git clone` works without signing in. A secret committed once must be treated as leaked, even if a later commit removes it: replace it at the provider first, then clean the history. Real keys live only in environment variables or in the ignored `backend/.env`, and never in `VITE_` variables (TD-019).
- **History check (2026-11-27, read-only).** (1) Every file name ever added that contains `env`, `key`, `secret`, `credential`, `pem`, `.db`, `sqlite` or `storage`: only `backend/.env.example`, `frontend/.env.example` and `frontend/src/vite-env.d.ts`, which are templates and type definitions. (2) `git grep` over every commit for common API-key and private-key formats (`sk-...`, `AKIA...`, `ghp_...`, `AIza...`, `BEGIN ... PRIVATE KEY`): no output. These checks cover common formats only. No real key had been added to the project at that time.
- **GitHub settings (Settings, Advanced Security).** On: Secret Protection (secret scanning) and push protection, which refuses a push that contains a supported secret. Switched on by the owner on 2026-11-27: the dependency graph and Dependabot alerts. Left off on purpose: Dependabot security updates and grouped updates (they open pull requests by themselves, and there is no automated check on GitHub yet), automatic dependency submission, and all three AI Scan options (the page says they consume AI credits). Not set up yet: CodeQL (it runs through GitHub Actions, so it follows the CI decision in `TASKS.md`), private vulnerability reporting (decide before Phase 11) and malware alerts (optional; off when last seen). Copilot Autofix shows On but needs CodeQL to do anything. "Dependabot auto-triage rules" shows one rule enabled by GitHub, which we did not change.
- **Ruleset "Protect main"** (Settings, Rulesets). Enforcement Active, bypass list empty, target the default branch (`main`, "Applies to 1 target"). Ticked: Restrict deletions, Block force pushes, and Require a pull request before merging with Required approvals 0. Unticked on purpose: Restrict creations; Restrict updates (it would block pull request merges too); Require linear history (it would block the "Create a merge commit" method of TD-013); Require deployments; Require signed commits (our laptops do not sign commits); Require status checks (there are no automated checks on GitHub yet, so nothing could pass); code scanning, code quality and code coverage results; and automatic Copilot code review. "Require an additional approval for unattributed Copilot pull requests" was ticked by default and has no effect while Required approvals is 0. Allowed merge methods stayed Merge, Squash and Rebase. Because the bypass list is empty, the rule applies to the owner too. To change it, the owner edits the ruleset in Settings.
- **Required approvals is 0, on purpose.** GitHub offered 1 as the default. With 1, nobody can approve their own pull request, so every merge would wait for the other person. Review is expected by agreement (TD-013). Raise it to 1 when both agree, after the collaborator's first pull request.
- **Tested.** On 2026-11-27 an empty commit made locally on `main` was pushed with `git push origin main`. GitHub refused it with `GH013: Repository rule violations found for refs/heads/main`, `Changes must be made through a pull request` and `push declined due to repository rule violations`. The commit stayed local. **Not tested:** the blocks on force pushes and on deleting `main` (trying them would risk the real branch), and the saving of Required approvals = 0 (the form showed 0, and a reload was not seen).
- **Collaborator.** GitHub user `prathameshsail72-hue` was invited on 2026-11-26 and accepted (reported by the owner on 2026-11-27). The ruleset applies to them as well.
- **Tag.** The annotated tag `phase-1-complete` points at merge commit `7ffd508` (pull request #5) and is on GitHub.
- **Two-factor authentication.** On 2026-11-27 GitHub's Settings pages showed a banner: two-factor authentication is required on the owner's account before 2027-01-08, or the account is restricted from account actions. A restriction would block pushing and merging. It is an open action in `TASKS.md`.
- **If the repository is ever made private again,** the ruleset and branch protection stop being available on GitHub Free (documentation read 2026-11-26), and Vercel Hobby collaboration is limited (TD-014). Re-check before doing it.
- **Left for later:** a final full-history secret scan and a review of these settings in P11.1; private vulnerability reporting, CodeQL and malware alerts as optional extras; raising Required approvals.

## TD-021 Design tokens, theme and layout shell (Accepted by the owner, 2026-11-29)

Built in P2.1 by Claude in its own sandbox, after the owner asked for the project to be carried forward without step-by-step confirmation. The owner built it and ran it on the laptop on 2026-11-28 and saw it in dark mode; its pull request (#7) was merged on 2026-11-29, so the owner has accepted it. The collaborator's agreement (TD-013) is not recorded yet. It carries out the "colours, fonts, spacing and dark mode become design tokens" plan of TD-018.

- **Visual identity: "paper and ink with a highlighter".** Warm paper-coloured neutrals (not cold grey), one ink-indigo brand colour, and one amber "highlighter" colour that means a citation and nothing else (the same amber is the bar in the logo). Success, warning and error have their own colour sets. Warning is orange (light `#c2570c`, dark `#f08a4b`), so the highlighter never means a warning. The first draft used an amber close to the highlighter, which the owner's dark-mode screenshot made obvious, and it was changed on 2026-11-29. Headings use a serif, the body text a plain sans-serif. The aim is a premium, calm, document-first look that does not read as a default template.
- **Where the colours live.** `frontend/src/index.css`. Each colour is a CSS variable with a light value in `:root` and a dark value in `.dark`. Main light values: canvas `#f7f5f0`, surface `#ffffff`, sunken `#efece4`, line `#e2ddd0`, ink `#1a1c2b`, ink-soft `#494d5e`, ink-faint `#666a7a`, brand `#4f46e5`, brand-hover `#4338ca`, brand-strong `#4036c9`, brand-soft `#ece9fd`, mark `#f6c945`, mark-ink `#4a3600`. Main dark values: canvas `#0f1117`, surface `#171a23`, sunken `#1e2230`, line `#2b3040`, ink `#ece9e1`, ink-soft `#b7bac7`, ink-faint `#8e92a3`, brand `#5a52e6`, brand-hover `#4a42d4`, brand-strong `#a9a6ff`, brand-soft `#24264d`, mark `#e8bf3c`, mark-ink `#f5dc8a`. Success, warning and error each have a base, a soft background and an ink (text) variant. Components never use a raw hex value: they use the names below, so a change in one place changes the whole app.
- **How Tailwind sees them.** An `@theme inline` block maps the variables to utility names: `bg-canvas`, `bg-surface`, `bg-sunken`, `border-line`, `text-ink`, `text-ink-soft`, `text-ink-faint`, `bg-brand`, `hover:bg-brand-hover`, `text-brand-strong`, `bg-brand-soft`, `text-brand-fg`, `bg-mark`, `text-mark-ink`, the `ok`, `warn` and `bad` sets (each with `-soft` and `-ink`), and `shadow-card`. `inline` matters: it makes Tailwind write the variable itself into the class, so the colour follows `.dark` while the page is open. A plain `@theme` holds the two things that do not change with the theme: `font-display` (a system serif stack: Iowan Old Style, Palatino Linotype, Palatino, Book Antiqua, Georgia) and `rounded-card` (1rem).
- **No web fonts.** Fonts come from the visitor's system, so nothing is downloaded, nothing is sent to a font service and the page works offline. The cost is that the look differs a little between Windows, macOS and phones. Revisit in P2.6 if it matters.
- **Dark mode is class-based.** `@custom-variant dark (&:where(.dark, .dark *))` makes `dark:` classes follow the `dark` class on `<html>`, not only the operating system's setting, because the person can choose Light, Dark or System. `frontend/src/theme.ts` holds the choice (`'light' | 'dark' | 'system'`), saves it in the browser's localStorage under `documind-theme` (default `system`), sets the class and the page's `color-scheme` (so scrollbars and form controls match), and while the choice is System it listens for the operating system's setting changing. Storage can be blocked (private windows), so every read and write is guarded and the choice then lasts until the tab closes.
- **No flash of the wrong theme.** React starts after the page is first painted, so a script in `frontend/index.html` applies the saved theme before the first paint. It repeats the logic of `theme.ts` on purpose, so the two must be changed together (each has a comment saying so). The page also has `<meta name="color-scheme" content="light dark">`.
- **Layout shell** (`frontend/src/components/AppShell.tsx`). From 1024 px wide a fixed sidebar (logo, navigation, a "Connection" card holding the backend badge); below that a menu button opens a drawer. The drawer is a native `<dialog>` opened with `showModal()`, so the browser supplies the dimmed backdrop, keeps keyboard focus inside and closes it on Escape, and a click on the backdrop closes it too. A sticky top bar holds the theme switch (`ThemeToggle.tsx`, three buttons: Light, System, Dark). Navigation lists Documents (current) and Chat, Summaries, Compare and Study mode as greyed "Soon" items, which are `aria-disabled` and not links. A router (React Router, TD-001) is added when the second screen exists, and the plain link then becomes a router link.
- **Accessibility built in.** A "Skip to content" link, one global keyboard focus ring (`:focus-visible`, colour `--ring`), `aria-current="page"` on the current item, `aria-pressed` on the theme buttons, text labels for icon-only buttons, `role="status"` on the backend badge, decorative icons with `aria-hidden`, and the pulsing dot only when the person has not asked for reduced motion (`motion-safe:`).
- **Logo.** An inline SVG in `AppShell.tsx` (a brand-coloured square, a white page with a folded corner, an amber highlighted line, one text line) that uses the colour tokens. `frontend/public/favicon.svg` is the same drawing with fixed hex values, because a favicon cannot read the page's CSS variables. If the brand colour changes, change both.
- **Contrast, checked by a script (2026-11-28).** Every text-on-background pair used in the app is at least 4.5 to 1 in both themes (the WCAG AA level for normal text). One dark pair failed: white on the button hover colour measured 4.27, so dark `--brand-hover` was changed to `#4a42d4`. After the warning colour change the warning text on its soft background was recomputed: 7.0 to 1 in light and 8.8 to 1 in dark. The script covered the text and background combinations the app uses; it was run inline and is not kept in the repository, and not every possible pair was checked.
- **The page itself was temporary.** In P2.1 `App.tsx` showed a placeholder empty state and a "Design language" card (swatches, an example answer with `p. 12` and `p. 14` citation chips, buttons). P2.2 replaced both with the Documents screen (TD-022). The citation chip style (amber highlighter, `text-mark-ink`) is not on screen at the moment and comes back with the chat screen in P2.4.
- **Checked in Claude's sandbox on 2026-11-28 (not on the owner's laptop).** Playwright with Chromium, 18 of 18 checks passed (theme switching, persistence, no flash, following the operating system, the drawer opening and closing, no sideways scroll at phone width, the badge's connected and unreachable states). `tsc` 7.0.2 exited 0 against stand-in types, and a negative control showed it does catch errors. Screenshots of wide light, wide dark, phone dark and the phone drawer were looked at. After the warning colour change the 18 checks were run again (18 of 18) and the wide light and dark screenshots were looked at again.
- **Checked on the owner's laptop on 2026-11-28 (before the warning colour change).** `npm run build` passed with the real packages: Vite 8.3.8, 2137 modules, CSS 18.61 kB (4.85 kB gzipped), JavaScript 236.05 kB (74.24 kB gzipped), 1.11 s. `npm run dev` ran, and the page was seen in Edge in dark mode: sidebar, icons, "Soon" tags, theme switch with Dark selected, empty state, the design preview card with its citation chips, and the Connection box in its "Backend not reachable" state (the backend was not running). Because the build passed, every lucide-react icon name imported by the app exists in version 1.78.0, and the Tailwind 4.3.5 build accepted the CSS.
- **Not verified (still open).** Light mode and System mode on the laptop; phone width and the menu drawer (the `Menu` and `X` icons were not seen on screen); the sidebar badge in its green state; the keyboard focus ring; a real phone; the warning colour change on the laptop; `npm run lint`, blocked there (TD-018). There are still no automated frontend tests.
- **Left for later.** The dark mode of the PDF viewer (Phase 6). A review of the type scale and spacing in P2.6. Whether a web font is worth its cost.

## TD-022 Documents screen and its sample-data layer (Provisional, 2026-11-29)

Built in P2.2 by Claude in its own sandbox. The owner built it on the laptop and looked at it on 2026-11-30 (see the bullet "Checked on the owner's laptop") and pushed the branch. It becomes Accepted when its pull request is merged; none was open on 2026-12-02. It follows the roadmap line "the UI is built against a typed mock-data layer that mirrors the planned API shapes, so Phase 3 replaces mocks without rewrites".

- **What the screen does.** `frontend/src/documents/DocumentsPage.tsx` lists the person's documents as cards. Each card shows the file name (cut off with "..." when long, with the full name as a tooltip), pages and size, a status badge, and when it was added. A card also shows what is going on: a progress bar while processing (with "Indexing passages (34 of 120)" and a percentage, or an unfilled-looking pulsing bar while no count exists yet), the readable reason when processing failed, "Waiting in the queue" for a queued document, and "Its search index is out of date and needs rebuilding" for a document that needs a re-index (TD-004). Above the cards are a search box (by name), a status filter and a sort (newest, oldest, name, largest), and a line saying "9 documents" or "1 of 9 documents".
- **The five screen states.** Loading (six placeholder cards, announced as "Loading documents..." to screen readers), load error ("Couldn't load your documents", with "Try again"), no documents at all, a search or filter that matches nothing (with "Clear search and filter"), and the list. The Upload PDF button was shown but disabled until P2.3 (TD-023 enables it).
- **The data shape** (`types.ts`) mirrors TD-003 and TD-007: id, display name, size in bytes, page count (null until the PDF has been opened), status, stage, progress (passages indexed of total, only while indexing), an error message (only for failed documents, never with text from the document, TD-006) and the creation time. The five statuses are `pending`, `processing`, `ready`, `failed` and `needs_reindex`. `deleting` is not shown, because such a document disappears from the list at once (TD-006). **Open:** the frontend uses camelCase names. Whether the API sends camelCase or snake_case (FastAPI's usual style) is decided in P3.4, and the mapping, if any, belongs in `api.ts`.
- **Sample data** (`mockData.ts`): nine documents covering every status (P2.3 added a tenth, a failed document that can be retried, TD-023), one very long name, one with no page count yet, and ages from 40 seconds to 65 days (computed from the current time, so they always look right). `fetchDocuments()` stands in for `GET /documents` and waits a short moment, so the loading state is real. Adding `?mock=empty`, `?mock=error` or `?mock=slow` to the address acts out an empty account, a failed load and a slow load. This file is replaced by real requests in P3.5 and must not exist in a build that talks to a real backend.
- **Loading logic** (`useDocuments.ts`) uses the same pattern as the backend badge (TD-019): an `AbortController`, and a late answer from a cancelled request is ignored. "Try again" loads the list again.
- **Search, filter and sort are plain functions** (`view.ts`) with no React in them, so they can be tested alone, and they work on the whole list in the browser. That is fine for the limits in TD-006 (50 documents per person). The search looks at file names only; searching inside documents is a later feature. The sort never counts as "filtering".
- **Layout.** One column on phones, two from 640 px, three from 1280 px wide screens. The status badge and the date sit in a footer at the bottom of each card, so cards in a row line up. The grid is declared `grid-cols-1` on purpose: the browser's default single column sizes itself to its content, so on a phone a long file name stretched the whole page to 746 px until this was fixed (found by the first browser run).
- **Accessibility.** The cards are an `<ul>` of `<article>`s under a screen-reader-only heading, the count is a polite live region, the search box and both selects have labels, the progress bars are `role="progressbar"` with a value (or a text when there is no value), the status is always a word as well as a colour, and the error card is `role="alert"`.
- **Icons.** Two new lucide-react names are used: `Search` and `Upload`. Both are long-standing names, and the owner's laptop build of 2026-11-30 confirmed that both exist in version 1.78.0. Nothing else new is imported from lucide-react (the status badges use dots, not icons, on purpose).
- **Checked in Claude's sandbox on 2026-11-29 (not on the owner's laptop).** (1) The plain functions under Node: 10 of 10 checks (sizes, ages, search, status filter, four sorts including "Chapter 2" before "Chapter 10", search and filter together, the input list not changed). (2) Playwright with Chromium on the built page: 34 of 34 checks (listed in `PROJECT_STATE.md`, Tests performed). (3) `tsc` 7.0.2 exit code 0 against stand-in types. (4) Contrast of every text and background pair on the screen: at least 4.5 to 1 in both themes (the lowest is 5.37). (5) Screenshots of the wide light and dark pages, the phone, and the empty, error, loading and no-match states were looked at. These checks are not in the repository; the frontend still has no test tools (TD-018) and adding one is a Phase 10 decision.
- **Checked on the owner's laptop on 2026-11-30 (from screenshots).** `npm run build` passed with the real packages: 2145 modules, CSS 21.47 kB (5.34 kB gzipped), JavaScript 246.25 kB (77.20 kB gzipped). `npm run dev` was ready in 498 ms, and the Documents screen was seen in Edge in light mode with the real fonts. The branch was pushed.
- **Not verified.** Dark mode, phone width and the `?mock=` states of this screen on the laptop, a real phone, and `npm run lint` (blocked on the laptop, TD-018).
- **Not built yet, on purpose.** Retry, delete and the upload itself (built afterwards, in P2.3, TD-023), opening a document (Phase 6), paging through a long list (not needed under the 50-document limit), and remembering the search and filter between visits.

## TD-023 Upload, processing, retry and delete on the Documents screen (Provisional, 2026-12-02)

Built in P2.3 by Claude in its own sandbox, on top of the P2.2 branch. It becomes Accepted when the owner has built and tried it on the laptop and the pull request is merged. Like TD-022 it follows the roadmap line "the UI is built against a typed mock-data layer that mirrors the planned API shapes, so Phase 3 replaces mocks without rewrites". Per TD-013 it also needs the collaborator's agreement.

- **What a person can do.** Press Upload PDF (a hidden file input that accepts PDFs, several at a time) or drop PDFs anywhere on the page. A "Drop PDFs to upload" cover appears while a file is dragged over the page. Files go up one at a time, with an "Uploading 2 files..." line. Each new document appears as Queued, then Processing, then Ready. A card can be deleted (after a question), and a failed card can be retried when retrying makes sense. The empty state has its own Upload button and says that dropping a PDF anywhere works.
- **Checks in the browser come first (`uploadRules.ts`).** They are TD-006's quick checks, done so a bad file gets an instant, clear message instead of a slow upload: the name must end in `.pdf`, the file must not be empty, must not be over 25 MB, and its first five bytes must be `%PDF-` (the declared type is ignored, as TD-006 says). These checks are a courtesy and **not security**: the server repeats every check in Phase 3 and Phase 4, because anything in the browser can be bypassed. The limits are the provisional ones of TD-006 (25 MB per file, 50 documents). Only the first five bytes of a file are read in the browser, no file name or content is written to the console or to any log, and names are shown as plain text, never used as a path or as markup. Names longer than 60 characters are shortened in messages. A rejected file never stops the others in the same batch, and the 50-document limit stops the rest of a batch with one message.
- **What the pretend server answers (`mockData.ts`, standing in for `POST /documents`).** A created document (`kind: 'created'`), a document that already exists (`kind: 'duplicate'`, shown as "already in your library, so it was not uploaded again", mirroring TD-006's rule that a duplicate returns the existing document; the pretend server compares name and size, the real one a SHA-256), a refusal because the PDF is password protected ("Remove the password and upload it again"), and the 50-document limit. A refusal is an `UploadRejectedError` whose message is meant to be shown as it is; any other failure shows "Could not upload ... Please try again.".
- **Pretend processing.** The pretend server moves a new document through TD-007's stages on a timer: pending, then `extract`, `chunk`, `embed` (the counter climbs by a fifth each step) and `finalize`, then ready. A step takes 1.1 seconds, or 0.12 seconds with `?mock=fast`. The page count is made up from the file size. The sample documents stay as they are; only what is uploaded or retried moves. Everything lives in memory, so a reload starts again from the sample. The file is never read, so a "PDF" of any content goes through.
- **Acting out failures.** The pretend server decides from the file name, so a real PDF can be renamed to try each case: `fail-temporary` fails at about 40% of indexing with a temporary error, `fail-permanent` fails at the first step because no text can be read, and `encrypted` is refused at upload. These words and `?mock=empty`, `error`, `slow` and `fast` are listed at the top of `mockData.ts` and in `PROJECT_STATE.md`. This file is replaced in P3.5 and must not exist in a build that talks to a real backend.
- **Failed and Retry.** `DocumentSummary` has a new field, `retryable` (meaningful only when the status is failed). **True** means the problem was temporary (the AI service did not answer in time), and the card shows a Retry button that carries on from the stage that failed (TD-007's `POST /documents/{id}/retry`). **False** means the file itself is the problem (an encrypted or corrupt PDF, no text), and the card shows no button and says "Trying again will not help, because the file itself is the problem. Delete it and upload a corrected copy." This is TD-007's rule that only temporary errors are retried. **Open for P3.4:** the backend has to send this flag (or the frontend has to work it out from an error code). The Retry button is disabled and reads "Retrying..." while the request is on its way, so a double click does nothing.
- **Delete.** The trash button on a card opens a question ("Delete this document?" with the file name and "This removes the PDF and everything built from it: its summaries, study material and chats about only this document. It cannot be undone."), worded to match TD-006's safe-deletion rules. It is a native `<dialog>` like the phone menu (TD-021): the browser dims the page, keeps keyboard focus inside and closes it on Escape; a click on the dimmed area also closes it; focus starts on Cancel, the safe choice; focus goes back to the Delete button that opened it. After Delete the card disappears at once and a "Deleted ..." message appears. A document that is still processing can be deleted too (the pretend server stops its timer).
- **Messages (`useNotices.ts`, `Notices.tsx`).** A small area above the list. An error message (`role="alert"`) stays until the person dismisses it. An information message (`role="status"`: "Deleted ...", "already in your library") fades after 8 seconds. At most five are kept. Each has a Dismiss button with a text label for screen readers.
- **Keeping the list fresh (`useDocuments.ts`).** The hook now returns a quiet `refresh` as well as `reload`. A quiet refresh never shows the loading placeholders, cancels the previous quiet request, and on failure leaves what is on screen alone. While any document is queued or processing, the list refreshes every 1.5 seconds (TD-007: "the frontend polls"); it stops when nothing is in progress. The sample data always contains documents that look in progress, so with the sample the polling never stops, which costs nothing here. TanStack Query (planned in TD-001) is **not** added yet, because this small hook does the job and avoids a dependency (the rule is to add one only when a screen needs it); revisit in P3.5 when real requests, caching and retries arrive.
- **Drag and drop (`useFileDrop.ts`).** Four listeners on the window, acting only when the drag carries files (dragging selected text does nothing). They cancel the default for every file drag, because otherwise the browser would open a PDF dropped just outside the target and the app would be gone. A counter handles the enter and leave events fired when the pointer crosses child elements, so the cover does not flicker. The cover itself is decoration (`aria-hidden`, `pointer-events-none`); it never catches the drop. Dragging is a convenience: everything it does can also be done with the Upload PDF button, so keyboard and screen-reader users lose nothing.
- **One seam for Phase 3 (`documentsApi.ts`).** The screens import upload, retry, delete and list only from this file, which at the moment re-exports them from `mockData.ts`. In P3.5 it will export real requests instead (using `api.ts`), and `mockData.ts` is deleted; no screen changes.
- **Accessibility.** Upload, Delete and Retry are real buttons with labels that name the document ("Delete Lease Agreement.pdf", "Retry processing History Essay Draft.pdf"); the hidden file input has a label; the "Uploading..." line is a status; errors are alerts; the dialog has a title and traps focus; the cover and decoration are hidden from assistive technology; the delete and retry buttons are at least 24 by 24 pixels (the trash button is 32).
- **Icons.** One new lucide-react name: `Trash2` (a long-standing name, not yet built against version 1.78.0). `Upload`, `Search`, `X` and `FileText` are already confirmed by earlier laptop builds.
- **Checked in Claude's sandbox on 2026-12-02 (not on the owner's laptop).** `tsc` 7.0.2 exit code 0 against stand-in React and icon types (the first run's six errors came from the stand-ins and were fixed there); the P2.2 browser checks rerun for the new data, 35 of 35; 69 new browser checks, all passed (listed in `PROJECT_STATE.md`, Tests performed; the first run gave 67, the two misses being wrong expectations in the checks, not faults in the screen); contrast of every new pair at least 4.5 to 1 in both themes (lowest text pair 5.55); screenshots of the main states in light, dark and phone width were looked at. These checks are not in the repository (TD-018: the frontend still has no test tools; adding one is a Phase 10 decision).
- **Not verified.** The real `npm run build` and the `Trash2` icon name; a real file dialog and a real drag from Windows Explorer (the sandbox used Playwright's file chooser and synthetic drag events); Edge, Firefox and Safari behaviour (only Chromium was used); a real phone, where dragging does not exist and the picker opens the phone's file chooser; `npm run lint` (blocked on the laptop, TD-018).
- **Not built yet, on purpose.** A progress bar for the upload itself (a 25 MB file on a slow connection will show only "Uploading 1 file..."; real progress needs a different request method and is worth deciding in P3.5), cancelling an upload, deleting several documents at once, undoing a delete, re-indexing a "Needs re-index" document (a different action from Retry, planned with TD-004's re-index work), and opening a document (Phase 6).
