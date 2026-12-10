# Test summary — end of Phase 1

Run on 10 December 2026, on branch `chore/phase1-wrapup`. What is tested automatically, the results, how to run it,
and what is not tested yet.

## Results

| Suite | Where | Result |
|---|---|---|
| Backend unit tests | `backend/tests/` | 191 passed |
| Backend integration tests (real API, real worker, real migrations, PostgreSQL 16 and Redis) | `backend/tests/integration/` | 240 passed |
| Lint (ruff) | backend | clean |
| Type-check, lint, production build | frontend | clean (0 errors; 32 existing style warnings) |
| Browser tests, desktop Chrome | `frontend/e2e/` | 35 passed |
| Browser tests, Android screen (Pixel 7) | `frontend/e2e/` | 30 passed, 5 skipped by design (they change platform-wide settings or need a desktop width, and run in Chrome only) |
| Public website build | `website/` | 11 pages built |
| Shipped frontend dependencies (`npm audit --omit=dev`) | frontend | 0 known vulnerabilities |

Firefox, Safari's engine (WebKit), Edge and the iPhone screen are in the same browser suite (`npx playwright test`)
and run in CI and on the development PC. They were not part of this run.

## What the tests cover

**Backend (431 tests).**

- **Security:** password hashing, tokens and sessions, sign-out everywhere, CSRF, security headers, rate limits.
  Tenancy: another workspace's posts, brands and accounts answer 404. Roles: the wrong role gets 403.
- **Approval integrity:** the content fingerprint, editing after approval sends the post back to draft, approver ≠
  author when two or more people work together, client approval links (no login, expiry, revoke, guessing), deadlines,
  reminders, escalation, and certificates with their public check.
- **Publishing:** the full create → approve → schedule → publish journey through the real worker, retry rules, the
  "unknown outcome → needs review" protection against double posts, partial success across accounts, failed-post
  notices. Each network's rules (text limits, photos, LinkedIn's Images and Posts APIs), and videos refused for
  Facebook and Instagram before anything is sent.
- **Plans:** every feature switch and limit is enforced by the API, including after staff change it.
- **Staff console API:** 404 for customers, the read-only database role, audit rows with reasons, usage report, alerts
  (list, acknowledge, resolve).
- **Nightly usage check:** counts against the real tables and the usage log, re-running a day, mismatches, over-limit,
  spikes, failure rates, and an alert returning only while its cause remains.
- **Email:** the outbox, opt-outs, and no links or markup from user text in our emails.
- **Website:** the contact form (honeypot, hourly limit, team email) and Terms consent at sign-up and when joining by
  invitation.

**Browser (35 tests per browser).**

- The main journey: sign in, send for approval with a deadline, approve, open the certificate, check it on the public
  page.
- Every main screen opens without script errors and fits the screen (no sideways scrolling) on phone, tablet and
  desktop.
- Password reset by email link, staff creating and managing logins, removing a member.
- Team invitations: new person, existing login, signed in as someone else, lost connection while joining, resend,
  cancel, decline, managers' limits.
- The staff console, page by page: workspaces, plans, feature switches, settings, templates, alerts.
- A smaller plan: what it doesn't include is hidden or locked, and the app notices a change while open.
- Accessibility: axe (WCAG 2.2 A and AA) on every main screen, both themes, desktop, tablet and phone; fails on any
  serious or critical finding.

## How to run

```bash
# Backend (needs PostgreSQL and Redis: docker compose up -d postgres redis)
cd backend
python -m pytest -q
python -m ruff check app tests seeds

# Frontend checks
cd frontend
npm install
npx tsc -b && npx eslint . && npx vite build

# Browser tests (start their own API on :8010 with its own database, and the web app on :5199)
npx playwright test                    # every browser
npx playwright test --project=chrome   # one browser
npx playwright show-report             # the last run, with screenshots of failures
```

## Not tested yet

| Gap | Why | When |
|---|---|---|
| Real Facebook and Instagram publishing | Needs the client's Meta developer app and the R2 bucket | As soon as both arrive |
| Real LinkedIn | Needs LinkedIn's approval of the client's app | After approval |
| Real email delivery | No email provider connected | When the provider is set up |
| The hosted environment, end to end | Not deployed yet | After the Railway account |
| Restoring a backup | Production setup not deployed | Before real customers |
| Real phones, Safari on a Mac, screen readers | Only emulated screens and automated checks so far | Phase 1 review, by people |
| Load (many workspaces and posts at once) | Not needed for the review | Before public launch |
