# Known limitations — end of Phase 1

As of 10 December 2026. Each item says what the app does today, why, and when it changes. Everything here was checked
against the code on that date. The Phase 2 plan is `docs/post_types_reports_ai_plan.md`.

## Publishing

| Network | What works today | What does not, and when |
|---|---|---|
| **Facebook** | Text, 1–10 photos, or one video (MP4 or MOV), to a Facebook Page (built 22 December 2026). | Photos and a video in the same post are refused at the check. Facebook Reels and Stories are not offered. |
| **Instagram** | One photo, a carousel (2–10 photos and videos), a Reel, or a Story, to a business account linked to a Facebook Page. Chosen in Post Studio (built 22 December 2026). | Text-only posts and GIFs are refused at the check. Stories have no caption, stickers or links. A Reel's cover picture cannot be chosen; Instagram picks it. |
| **LinkedIn** | A person's own profile can be connected (built 22 December 2026, see `linkedin_setup.md`). Text, one photo, or 2–20 photos (JPG, PNG or GIF). | Company pages need LinkedIn's approval for the Community Management API, and their connection is not built. Video is refused. Never run against the real LinkedIn: LinkedIn's documents allow profile posting through the API we use but show no example of it, so the first real post is the test. |
| **X (Twitter)** | Connecting an account, and text or photos (JPG, PNG, WEBP) up to 280 characters (built 22 December 2026, see `x_setup.md`). | X charges for every post ($0.015, or $0.20 with a link, on 22 December 2026). No videos or GIFs. One X account per post. AI writing does not aim for 280 characters. Never run against the real X. |

- **Not yet run against the real Meta API.** Facebook and Instagram publishing is tested with test accounts and faked
  Meta responses. The first real post needs the client's Meta developer app and the Cloudflare R2 bucket (see the
  Phase 1 requirements document). The Graph API version is `v26.0`.
- **Media must be on S3 or R2 for Instagram.** Meta downloads the photo from a link. With local storage
  (`STORAGE_BACKEND=local`, the default for development) Instagram publishing cannot work. Links to private media are
  valid for 30 minutes.
- **Instagram limits posts per account in 24 hours** (Meta's documents say 100 in one place and 50 in others). The app
  asks Meta for the account's real limit before sending, and fails the post with a clear message when it is used up.
- **Instagram video is processed by Meta first.** A post waits, and is checked again for up to four attempts over about
  ten minutes. A video still not ready then shows as failed; "Try again" continues with the same upload.
- **Instagram checks the video itself.** We check type, length and (for photos) shape. We do not check or convert the
  video's encoding; Meta asks for H264 or HEVC with the header at the front of the file, and may refuse others.
- **Facebook video is posted before it is processed.** Facebook accepts the video, then prepares it. If that later fails,
  the app still shows the post as published. Meta's documents disagree on whether the login also needs the
  `publish_video` permission; we do not ask for it, so test one real video first.
- **Instagram photo shape.** Meta's documents allow 4:5 to 1.91:1 for a single photo, so an uncropped upright phone
  photo (3:4) is refused at the check. There is no crop tool in the app yet.
- **Meta access expires after about 60 days.** Seven days before, the account is flagged and the app asks the person
  to reconnect from Social accounts. A post that comes due after expiry is not posted; it fails with Meta's error.
- **Scheduling precision.** The scheduler checks for due posts every 60 seconds, so a post goes out within about a
  minute of its time. Meta's own scheduling is not used.
- **A post whose outcome is unknown** (the connection dropped after Meta received it) is marked "Needs review", never
  retried automatically: a person checks the page first. This prevents double posts.

## Content and approvals

- **AI writing (Phase 2 Part C) is built but not switched on for customers.** Write with AI, Rewrite and Suggest
  hashtags work in Post Studio, behind the `ai_captions` feature switch. Still open before customers get it: the
  model choice from the quality test (`backend/tools/ai_quality_test.py`, decision C1) and the allowance per plan
  (decision C2). The workspace owner can switch AI writing off for the whole workspace in Settings.
- **Photo order is part of what was approved** since 22 December 2026: reordering an approved or scheduled post sends it
  back for approval. Approvals of several photos given before that date stay valid.
- **Performance numbers are built but not released** (24 December 2026). Views, likes, comments and shares on the post,
  an Analytics page and the same numbers in the monthly report, behind the `post_analytics` switch, which is off for
  everyone. Real accounts also need Meta's approval of `read_insights` and `instagram_manage_insights`, then
  `META_INSIGHTS_ENABLED=true`; accounts connected before that must be connected again. First read from
  real accounts on 29 December 2026, from posts nobody had liked or commented on: still test a Facebook photo, a
  Facebook video and an Instagram post of each kind that people have reacted to.
- **Numbers come from Facebook and Instagram only.** LinkedIn needs the `r_member_postAnalytics` permission, and X charges
  for every read. Follower counts are not collected. Stories have numbers for 24 hours only, and none below five viewers.
- **A deleted post is not counted** in its month's report.
- **A Meta data-deletion request is carried out at once** (25 December 2026): account names, IDs, keys, links to published
  posts and their numbers. Activity log rows written before that date can still hold the ID of a post on Meta. LinkedIn
  and X data is erased by hand, on request.
- **Posts are deleted for good** when someone deletes them. Brands and social accounts are deactivated, not deleted.

## Team and accounts

- **Invitations by email** work (the person accepts a one-time link), but the email itself is only sent once an email
  provider is connected (below).
- **Only platform staff can transfer ownership.** The owner removes people and changes roles in Settings → Team (built
  24 December 2026); managers cannot. A removed person is not told by the app or by email.
- **Client memory is built but not released** (30 December 2026): a client's rules and past change requests beside the
  caption, behind the `client_memory` switch, which is off for everyone. The AI writer is given the rules, and
  points out a photo it was shown that may break one; in two small checks with the real AI (30 and 31 December 2026) none of 154
  captions broke a rule, and 32 of 34 photos that did were noticed. It can miss things, such as very small print. Text a person types, and photos the AI isn't shown, are not checked. Changes asked for by WhatsApp or phone must be added by hand. Requests made before this version
  have no saved wording.
- **Client approval links stop with the person who sent them** (25 December 2026). When someone is removed, the owner is
  told how many links ended and should share those posts again.
- **An email address can't be changed,** by the person or by staff: a new one must be proved first, which needs working
  email. Names and passwords are changed on the profile page (built 24 December 2026).
- **No "delete my account".** Needed before public launch under India's Digital Personal Data Protection Act. Until
  then, staff deactivate a login on request.

## Email

- **No email is sent for real yet.** The code sends through any SMTP provider (`EMAIL_BACKEND=smtp`), but no provider
  or verified sending address is set up. Until then: no password-reset emails, invitation emails, approval reminders or
  failed-post emails, and the website's contact form only stores messages.

## Plans and billing

- **Free and Pro limits are placeholders** until the owner gives the real numbers.
- **No payment.** Plans are assigned by staff in the staff console; charging and credits are Phase 3.
- **"Usage export"** exists as a plan feature, but there is no customer download yet.
- **What a plan doesn't include is hidden or locked** in the app (Smart Templates, scheduling, videos, client links,
  second-person approval). Limits (brands, members, posts per month, storage) are enforced by the server with a clear
  message, but the app does not yet show "3 of 5 brands used" before someone reaches the limit.

## Hosting and operations

- **Not deployed yet.** The app runs on the development PC. The production setup in `deploy/` (HTTPS, restricted
  database logins, daily backups) is written and checked, but has not been run on a real server. A hosted review link
  needs the Railway account (see the Phase 1 requirements document).
- **Backups hold the database only.** They are encrypted, copied to a second place, and were restored in a test with
  the production setup on the development PC (2026-12-29). Photos and videos are only in the object storage.
- **Monitoring is basic:** server logs, an ERROR log when posts are overdue or failing, and Sentry error reporting if
  `SENTRY_DSN` is set (it is off by default). No uptime alerts.
- **The nightly usage check** (alerts in the staff console) runs only where Celery beat runs.
- **No load test** has been run.

## Website and legal

- The public website's Terms, Privacy, Cookie and Data Deletion pages are **drafts** and say so until a lawyer approves
  them (`PUBLIC_LEGAL_DRAFT=false` removes the note). Company name, address and grievance officer are placeholders
  until set in `website/.env`.
- Meta's App Review (needed before outside customers connect their pages) also needs these pages live.

## Browsers, devices and accessibility

- Tested by automated browser tests in Chrome, Firefox, Safari's engine (WebKit), Edge and emulated Android and iPhone
  screens. **Real phones and real Safari on a Mac have not been tested.**
- An automated accessibility check (axe, WCAG 2.2 A and AA) passes on every main screen in both themes. **No one has
  yet tried the app with a screen reader or keyboard only** from start to finish.
