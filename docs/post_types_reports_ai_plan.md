# Post Types, Reports and AI Captions — Plan

**Status:** plan only, written 2026-11-29 · nothing built · decisions in §1 are open
**Scope note:** all three parts are outside the owner's agreed Phase 1 scope
(`docs/phase1_mvp_plan.md` lists carousels, analytics and AI as Phase 2 or later). Confirm with the
owner before building.
**Source:** competitor check of 2026-11-29 and `reports/Social media SaaS competitor features.md`
("Table stakes" and "Build the evidence-and-reliability frontend first, AI second").

---

## 0. Summary

| Part | What | Why | Effort (my estimate) |
|---|---|---|---|
| **A. Post types and networks** | Instagram carousels, Reels and Stories; Facebook multi-photo and video; real LinkedIn connect with image posts. Threads and Google Business Profile after that. | We publish one image to Facebook and Instagram, and text only to LinkedIn. Every competitor does more, and it is the first thing a buyer asks in a demo. | ≈ 4 weeks |
| **B. Performance and monthly report** | Numbers for each published post (views, reach, likes, comments, shares), an Analytics page per brand, and a monthly report with the agency's logo that prints to PDF. | Agencies say reports are one of the two things they cannot work without. We have none today. | ≈ 3.5 weeks |
| **C. AI captions** | "Write with AI", "Rewrite" and "Suggest hashtags" in Post Studio, limited per workspace, always reviewed by a person before it can be published. | Even free tools include an AI caption helper. Ours can be the one that records AI use on the approval certificate. | ≈ 3 weeks |

Three things have long waiting times that we do not control. Start them in the first week, before any code:

1. **Meta App Review** for the insights permissions (Part B).
2. **LinkedIn Community Management API** access (Part A). New apps start in a development tier of 500 calls a day.
3. **Google Business Profile API** access (Part A, later stage). Quota is zero until Google approves.

### What exists today (checked in code, 2026-11-29)

- `InstagramAdapter` refuses more than one media item and sends only `image_url`
  (`backend/app/services/publishing/instagram.py:33`). No video, Reels or Stories.
- `FacebookAdapter` refuses more than one media item and posts to `/photos` or `/feed`
  (`facebook.py:49`). No video.
- **Update 2026-11-29:** `LinkedInAdapter` now posts text, one photo, or 2–20 photos through
  LinkedIn's Images API and Posts API (`LinkedIn-Version` from `LINKEDIN_API_VERSION`). Video and
  WEBP are refused with a clear message. Tested against a fake LinkedIn and the mock account only;
  never run against the real LinkedIn API. There is still **no LinkedIn connect route**: only
  Facebook OAuth and a development-only mock connect exist (`api/v1/social_accounts.py`).
- Adapters receive `media_urls` plus, since 2026-11-29, a `media` list of `MediaItem` (type, format,
  alt text) in carousel order (`publishing/base.py`). Facebook and Instagram ignore it so far.
- Uploads already accept MP4, MOV and WEBM up to 100 MB, behind the `video_uploads` feature, and a
  post can hold 10 media items (`config.py:132`).
- The approval fingerprint covers caption, hashtags, CTA, per-platform overrides and the media IDs
  **sorted**, so media order is not part of what was approved (`core/security.py:113`).
- **Update 2026-12-02:** `META_GRAPH_API_VERSION` is now `v26.0` (`config.py`), the latest version.
  It was `v21.0`, which Meta switches off on 21 January 2027. Not yet run against the real Graph API.
- Facebook login asks for publishing permissions only. It does not ask for any insights permission
  (`services/meta_oauth.py:87`).
- Every publish job keeps the platform's post ID in `publish_jobs.result`. That is the key needed to
  fetch numbers later. No metrics table exists.
- `ai_captions` and `max_ai_tokens_per_month` are registered features, switched off for everyone
  (`core/features.py:83`). `OperationType.AI_GENERATION` is reserved. The "Rewrite with AI" button is
  already in Post Studio, disabled, with the tooltip "Arrives in Phase 2"
  (`frontend/src/pages/posts/PostStudioPage.tsx:796`).
- A brand has `industry`, `target_audience`, `tone_of_voice`, `language` and `brand_guidelines`.
  A workspace has no logo field; only brands do.

---

## 1. Decisions to confirm

| # | Decision | Recommendation |
|---|---|---|
| **G1** | Is this the Phase 2 scope? | Yes, in the order A → B → C, with the B "Stage 0" report slipped in early because it needs no outside approval. |
| **A1** | Where is "post as Reel / Story / feed post" stored? | In `platform_targets[platform].format`. It is per platform (a Reel on Instagram can be a normal video on Facebook), and `platform_targets` is already inside the approval fingerprint, so no change to the fingerprint is needed for it. |
| **A2** | Is media **order** part of what the client approves? | **Yes.** With carousels the first image is the cover. Change the fingerprint to use media IDs in their saved order. For a post with zero or one media item the fingerprint stays identical, so no existing publishable approval is affected. Reordering an approved post then resets it to draft, like any other edit. |
| **A3** | Which networks come after LinkedIn? | Threads first (Meta, same login family), then Google Business Profile. Leave out X (paid per post), TikTok and YouTube for now. |
| **B1** | Ship a report before metrics are available? | **Yes.** Stage 0 uses only what we already own: posts published, approval times, on-time rate and publishing success. Metrics are added to the same report when Meta approves the permissions. |
| **B2** | How often do we fetch numbers for a post? | At 1 hour, 24 hours, 3, 7, 14 and 30 days after publishing. Six fetches per post keeps us well inside platform rate limits. |
| **B3** | Whose logo is on the report? | The agency's. Add a workspace logo (upload works like the brand logo). The brand logo is shown as "prepared for". |
| **C1** | Which AI model? | Default `claude-sonnet-5-5` (changed from `claude-opus-5-5` on 2026-12-21), stored as a setting the super admin can change without a redeploy. Cheaper choices are in §4.5; picking one is the owner's cost decision, best made after the small quality test in §4.6. |
| **C2** | Credits per plan and top-ups | Still open from the AI tokens report of 2026-11-24 (`docs/ai-tokens-and-credits-per-user-limits.pdf`). Needed before AI is switched on for customers, not before building. |
| **C3** | Show AI use on the approval certificate? | **Yes**: "AI-assisted draft, edited by X, approved by Y". No competitor in our price range records this, and it fits the approval-evidence story. |

---

## 2. Part A — Post types and networks

> **Status, 22 December 2026: stage A-1 is built** (migration `0018_publish_progress`).
>
> - **Carousel, Reel and Story**, chosen in Post Studio and stored in `platform_targets.instagram.format` (decision A1;
>   the default, `feed`, is not stored). Previews: swipeable carousel, 9:16 Reel and Story. The reviewer, the client's
>   approval page and the certificate name the format.
> - **Order is approved** (decision A2). `content_matches` in `core/security.py` still accepts approvals recorded with
>   the older, order-blind fingerprint.
> - **Slow videos:** container ids are kept in `publish_jobs.publish_progress`, so a retry continues. If Meta reports the
>   container as already published, nothing is sent again.
> - **Photos are sent as JPEG**, the only format Meta accepts: PNG, WEBP and files over 8 MB get a JPEG copy.
> - **Facebook:** several photos are uploaded unpublished, then one `/feed` call posts them together; their ids are kept
>   in `publish_progress` too. A video is one `/videos` call with `file_url`. Photos and video cannot be mixed. WEBP and
>   files over 10 MB go as JPEG.
> - **Checked in Meta's documents:** a carousel holds 20 items in one place and 10 in another (we allow 10); a caption is not listed
>   for Stories, so none is sent; a single feed video goes out as a Reel.
> - **Still to do:** one real run per format against a test Facebook Page and Instagram business account.

### 2.1 Stages

| Stage | Delivers | Outside approval needed |
|---|---|---|
| **A-1** | Instagram carousel, Reel, Story. Facebook multi-photo and video. | None. Uses the permissions we already have. |
| **A-2** | LinkedIn connect (OAuth), image and multi-image posts, move to LinkedIn's current Posts API. | LinkedIn Community Management API. |
| **A-3** | Threads, then Google Business Profile. | Threads permission through Meta App Review; Google access request. |

### 2.2 Backend changes

1. **Adapter contract** (`publishing/base.py`). Replace `media_urls: list[str]` with a list of media
   objects: `url`, `media_type` (image or video), `mime`, `width`, `height`, `duration_seconds`,
   and add `post_format` (feed, reel or story). `validate_media` receives the same objects, so the
   existing `POST /posts/{id}/validate` endpoint reports every problem before scheduling.
2. **Media metadata at upload** (`api/v1/media.py`). Save width, height and video duration into
   `post_media.metadata`. Needed for Instagram's size and length rules.
3. **Format** (decision A1). Allow `format` inside each platform override in
   `schemas.PlatformOverride`. Unsupported combinations are validation errors with plain wording,
   for example "LinkedIn does not have Stories."
4. **Fingerprint order** (decision A2). `compute_content_hash` uses media IDs in `sort_order`.
   `PATCH /media/reorder` on an approved or pending post follows the same reset rule as an edit.
   Check the certificate "standing" check (`services/certificates.py:195`) against posts that were
   approved with several media items before the change.
5. **Instagram** (`instagram.py`).
   - Carousel: one container per item with `is_carousel_item=true`, then a parent container with
     `media_type=CAROUSEL` and the children, then `media_publish`.
   - Reel: `media_type=REELS` with `video_url`. Story: `media_type=STORIES`.
   - Video processing takes longer than the current 30-second wait. Save the container ID on the
     publish job so a retry **continues the same container** and does not create a new one.
   - Before publishing, read `content_publishing_limit` and fail with a clear message when the
     account has used its daily allowance.
   - `media_publish` stays the only irreversible call, so the "unknown outcome → needs review"
     protection is unchanged.
6. **Facebook** (`facebook.py`). Multi-photo: upload each photo unpublished, then one `/feed` post
   that attaches them. Video: the Page videos endpoint. Same unknown-outcome rule on the final call.
7. **Graph API version.** **Done 2026-12-02:** `META_GRAPH_API_VERSION` moved from v21.0 to v26.0 on
   its own, before any new feature. Meta's v22–v26 changelogs change none of the calls we make. Still
   to do: one real Facebook and Instagram publish on v26.0 before the App Review recordings.
8. **LinkedIn** (A-2). `connect/linkedin` and `callback/linkedin` routes modelled on the Facebook
   ones (state, encrypted tokens, audit rows). Token refresh joins the existing `token_refresh` task.
   Photo posts through the Images and Posts APIs are **already built** (2026-11-29); what remains is
   the connect flow, a first real-account run, and LinkedIn video.
9. **Signed media links.** Check `S3_PRESIGN_EXPIRY_SECONDS` is long enough for Meta to download a
   100 MB video, including retries.
10. **New networks** (A-3). Add `threads` and `google_business` to `SocialPlatform`, one adapter and
    one connect flow each, one feature key each (`threads_publishing`, `google_business_publishing`)
    following the admin change process.

### 2.3 Frontend changes

- Post Studio: a format choice per channel (Post, Reel, Story) shown only where the channel has it.
- Previews: carousel with dots and swipe, 9:16 frame for Reels and Stories, LinkedIn with images.
- Media section: mark the cover (first item), show video length, show per-channel problems inline
  from the validate endpoint.
- Accounts page: "Connect LinkedIn" button; the same expiry countdown and reconnect banner.
- Remove the "single image" and "Phase 2" messages once each stage ships.

### 2.4 Tests

- Adapter unit tests with mocked HTTP for every format, including a failure on each step and a
  dropped connection on the final call (must end in `needs_review`, never a retry).
- Integration: approve → reorder → post returns to draft; fingerprint unchanged for single-media posts.
- Browser tests for the format picker and previews in the existing e2e suite.
- One manual run against a real test Page and Instagram business account per format, recorded in
  the known-limitations document.

### 2.5 Effort

| Work | Days |
|---|---|
| Graph version upgrade, adapter contract, media metadata, fingerprint order | 4 |
| Instagram carousel, Reel, Story with container resume and limit check | 5 |
| Facebook multi-photo and video | 3 |
| LinkedIn connect, images, Posts API | 4 |
| Frontend: format picker, previews, validation, accounts | 5 |
| Tests and real-account verification | 3 |
| **Total (A-1 and A-2)** | **≈ 24 days** |

A-3 is about 4 days per network after access is granted.

---

## 3. Part B — Post performance and monthly report

> **Status, 24 December 2026: stage B-1 is built, not released** (migration `0020_post_metrics`). What changed from the
> plan below:
>
> - **Two switches.** The feature `post_analytics` (staff console, off for everyone) shows the screens and lets the job
>   run. `META_INSIGHTS_ENABLED` adds the two permissions to the Facebook login and allows real calls; asking for them
>   before Meta approves could break connecting an account.
> - **Facebook and Instagram only.** X charges per read ($0.005 on 24 December 2026) and LinkedIn needs another permission.
> - **Names checked in Meta's documents:** Facebook `post_media_view` and `post_total_media_view_unique` replaced the
>   impressions; Instagram `views` replaced impressions and plays. All names live in `services/insights.py`.
> - **Stories are read at 1, 6 and 23 hours,** because Instagram drops their numbers after 24.
> - **No followers table yet,** and reach is shown per post but never added up (it would count people twice).
> - A Meta data-deletion request also deletes the numbers read through that login.
>
> **To release:** Meta approves the permissions, set `META_INSIGHTS_ENABLED=true`, run one real post of each kind, turn on
> "Performance numbers" in Feature switches, and add the screens to the customer guide.
>
> **Status, 22 December 2026: stage B-0 is built** (migration `0017_monthly_reports`).
>
> - **Reports** in the menu: pick a brand and month, then print or save as PDF. `GET /brands/{id}/report?month=YYYY-MM&tz=`
>   answers any workspace member. The month starts and ends in the viewer's time zone.
> - **Agency logo** in Settings (`POST` and `DELETE /workspaces/{id}/logo`, owner and managers).
> - Behind the plan feature `branded_reports`, switched on in every existing plan.
> - Approval time is the median, measured from the submission that was answered. "In time" counts only approvals
>   that had a deadline. A share with nothing to measure shows a dash, never 0%.
> - A send whose outcome is unknown ("needs review") counts against the success rate until someone resolves it.
> - **Deleted posts are not in the report:** their publishing and approval records go with them.

### 3.1 Stages

| Stage | Delivers | Outside approval needed |
|---|---|---|
| **B-0** | Monthly brand report from our own data: posts published per channel, approval turnaround, share approved before the deadline, publishing success rate, list of posts with links. Agency logo. Print to PDF. | None. |
| **B-1** | Numbers per post, Analytics page per brand, the same numbers added to the report (totals, top posts, follower change). | Meta App Review for insights permissions. LinkedIn statistics permission. Customers reconnect once to grant the new permission. |

### 3.2 Data

Two new tables, one migration:

- `post_metric_snapshots`: `publish_job_id`, `fetched_at`, `stage` (1h, 24h, 3d, 7d, 14d, 30d),
  `views`, `reach`, `likes`, `comments`, `shares`, `saves`, `clicks` (all nullable), unique on
  job + stage. The latest row is what screens show.
- `account_metric_snapshots`: `social_account_id`, `date`, `followers`, unique on account + date.

Only counts are stored. No comment text, no usernames, no raw platform responses, matching the rule
already used for `publish_jobs.result`.

### 3.3 Backend

1. **Insights adapters**, one per platform, beside the publish adapters:
   `fetch_post_metrics(platform_post_id, token, metadata) -> dict` and `fetch_followers(...)`.
   Each maps the platform's names onto our columns. A metric the platform does not give stays empty
   and the screen says "not available", never zero.
2. **Metric names move.** Instagram replaced `impressions` and `plays` with `views` in 2025, and
   Meta is retiring more reach and impression metrics on the Facebook side. Keep the names in one
   mapping file per platform so a change is a one-file fix.
3. **Collection task** in Celery beat, every 15 minutes: find completed jobs with a stage now due,
   fetch, save. A failed fetch is retried at the next stage, not in a loop. An expired token marks
   the account `needs_reauth` as publishing already does.
4. **Mock accounts** return stable made-up numbers outside production so the demo works. Never in
   production, the same rule as mock publishing.
5. **Login permissions.** Add the insights permissions to `facebook_authorization_url`. Accounts
   connected before the change keep publishing; the Analytics page shows "Reconnect to see numbers".
6. **API.**
   - `GET /posts/{id}/metrics`
   - `GET /workspaces/{id}/analytics?brand_id=&from=&to=`
   - `GET /brands/{id}/report?month=YYYY-MM`
   - `POST /workspaces/{id}/logo`
   All behind workspace membership like every other route; apply the endpoint security checklist.
7. **Features** (admin change process): `post_analytics` and `branded_reports`, both on/off.
8. **Report numbers we own** come from `approval_logs`, `publish_jobs` and `approval_certificates`.
   `services/approval_stats.py` already has the pattern for the queries.

### 3.4 Frontend

- Post detail: a "Performance" panel under the publish panel, one row per channel.
- New **Analytics** page: date range and brand filter, totals, a chart by channel, top five posts,
  and a small table of results by weekday and hour. That table later becomes "best time to post".
- New **Monthly report** page: built like the approval certificate (a print layout the browser saves
  as PDF). Sections: summary, published posts, performance, approvals, reliability. Agency logo top
  left, "prepared for" brand logo top right.
- Charts follow the app's existing palette; use the dataviz skill when building them.

### 3.5 Effort

| Work | Days |
|---|---|
| B-0: report queries, report page, workspace logo, print layout | 4 |
| B-1 backend: tables, insights adapters (Facebook, Instagram, LinkedIn), collection task, API | 6 |
| B-1 frontend: performance panel, Analytics page, numbers in the report | 5 |
| Tests (mapping, missing metrics, tenancy, reconnect state) | 3 |
| **Total** | **≈ 18 days** |

---

## 4. Part C — AI captions

> **Status, 10 December 2026: built** on branch `feat/ai-captions` (migration `0014_ai_captions`). What changed
> from the plan below while building:
>
> - **Routes are brand-scoped** (`/brands/{id}/ai/captions`, `/ai/rewrite`, `/ai/hashtags`), not post-scoped, so a
>   draft that isn't saved yet can use them. `GET /workspaces/{id}/ai/allowance` tells the app what it may show.
> - **Rewrite keeps the hashtags and call to action**; only the caption is rewritten. "In the brand's language" is
>   offered when the brand's language isn't English.
> - **Metering is in tokens** (`max_ai_tokens_per_month`, already in the plans). The app shows a percentage, so
>   credits (decision C2) can be a display change later.
> - **No server-side fallback for refusals:** it is still a beta on the Claude API and needs the beta client.
>   A refusal is shown in plain words and costs the customer nothing.
> - **Structured output via `messages.create` with a JSON schema**, not `messages.parse()`: `parse()` raises on a
>   reply cut off at `max_tokens`, so the stop reason is checked first.
> - **Practice writer** (`AI_PRACTICE_MODE`, development and browser tests only): placeholder text, no key, no cost.
> - **Words to avoid** are set in the brand form (add and edit, up to 50) and saved as
>   `brand_guidelines.banned_terms`; the brand's other guidelines are kept.
> - **Staff see AI use per workspace** for the current month in the Usage report (and its CSV) and on the
>   workspace's Usage tab: requests by result, tokens used and the share of the allowance. Only completed requests
>   count as used. Numbers only, never prompts or captions.
> - **A limit per person** (migration `0015_ai_member_limits`): the owner, or a manager for members, sets a monthly
>   token limit for one person in Settings → Team (or 0 for no AI writing); without one they share the workspace's
>   allowance. Each person's use this month shows there, in the AI window, and on the staff console's Members tab.
> - **The owner's workspace switch** (migration `0016_ai_workspace_switch`, §4.4): Settings → AI writing. Off means
>   no one in the workspace can use it, whatever the plan includes; only the owner can change it, and it is audited.
> - **The quality test** (§4.6) is `backend/tools/ai_quality_test.py`: 30 briefs across the template industries,
>   including Hindi, Marathi and Hinglish, through each model with the app's own prompt and checks. It writes a
>   blind scoring page and a summary of cost, time and rule breaks to `docs/ai-quality-test/<date>/` (git-ignored).
> - Still open: running the test and having two people score it (decision C1), and allowance numbers per plan (C2).

### 4.1 What the user gets (v1)

| Action | Input | Result |
|---|---|---|
| **Write with AI** | A short brief ("Diwali offer, 20% off, ends Sunday") and the chosen channels | Three caption options, each with hashtags and a call to action |
| **Rewrite** | The current caption and one choice: shorter, friendlier, more formal, or in the brand's language | Three rewrites |
| **Suggest hashtags** | The current caption | A hashtag list |

The result is placed in the editor as a draft. Nothing is published or approved by AI. Editing after
approval resets the post to draft, exactly as today. Image generation is not in v1.

### 4.2 Backend

1. `services/ai/captions.py` with one small provider interface, so the provider can change later.
2. First provider: the official Anthropic Python SDK (`AsyncAnthropic`), called inside the API
   request because the user is waiting.
3. Request shape:
   - Model from a super-admin setting, default `claude-sonnet-5-5` (decision C1).
   - Brand profile (industry, audience, tone, language, guidelines, banned terms) in the system
     prompt; the brief or caption in the user message.
   - Structured output through `client.messages.parse()` with a schema of
     `{options: [{caption, hashtags[], cta}]}`, so the reply is always valid data.
   - Low effort setting; captions are short.
   - Check `stop_reason` before reading the reply: a `refusal` or a cut-off reply becomes a friendly
     message and is **not charged** to the customer's allowance.
   - Server-side fallback switched on for refusals.
4. **After generation**: check each option against the channel's character limit and the brand's
   banned terms; drop or flag options that fail.
5. **Endpoints**: `POST /brands/{id}/ai/captions`, `POST /posts/{id}/ai/rewrite`,
   `POST /posts/{id}/ai/hashtags`. Members only; `require_feature("ai_captions")`.
6. **Limits**, following the 2026-11-24 report: check and reserve from the workspace's monthly
   allowance before the call, settle with the real token counts from the reply after it, a
   per-minute limit per user in Redis, and a spending cap set on the provider account as the last
   safety net. Write each call to `usage_logs` as `ai_generation` with the model and token counts.
7. **Provenance** (decision C3): mark the post as AI-assisted and write an audit event with the
   action, the model and the person. The approval certificate reads it.
8. **Settings** (admin change process): AI model, per-minute limit, and a global AI on/off switch.
   Release is the existing `ai_captions` kill switch.

### 4.3 Frontend

- Enable the existing "Rewrite with AI" button and add "Write with AI" next to "Smart Template".
- A side panel shows the three options with "Use this" and "Try again".
- A small allowance meter ("412 of 1,000 AI credits left this month") and a clear message at zero.
- An "AI-assisted" tag on the post and on the certificate.
- The Usage screen already has an `ai_generations` count; it starts showing real numbers.

### 4.4 Privacy

- The brand profile and the brief are sent to the AI provider. Say so in the privacy policy and in
  a one-line note the first time someone uses the feature.
- Never send client contact names, phone numbers or email addresses in a prompt.
- A workspace owner can switch AI off for the whole workspace.

### 4.5 Cost per generation (my estimate)

Assumes about 1,500 tokens in and 800 tokens out for three options. Prices are the list prices in
the Claude API reference dated 2026-11-03; check them again before deciding.

| Model | Per generation | Per 1,000 generations |
|---|---|---|
| `claude-opus-5-5` ($4 in / $20 out per million tokens) | ≈ $0.022 | ≈ $22 |
| `claude-sonnet-5-5` ($2 / $10) | ≈ $0.011 | ≈ $11 |
| `claude-haiku-5-5` ($0.10 / $0.50) | ≈ $0.0006 | ≈ $0.55 |

### 4.6 Quality test before choosing the model

Write 30 realistic briefs across our template industries, including Hindi and Hinglish. Run each
model, have two people score the captions blind for tone, accuracy and "would I post this". Half a
day of work, and it turns decision C1 from a guess into a measured choice.

### 4.7 Effort

| Work | Days |
|---|---|
| AI service, prompts, structured output, refusal and limit handling, endpoints | 5 |
| Allowance reserve and settle, per-minute limit, usage rows, admin settings | 3 |
| Provenance on post, audit and certificate | 2 |
| Frontend: panel, meter, tags | 3 |
| Quality test and automated tests (mocked provider) | 3 |
| **Total** | **≈ 16 days** |

---

## 5. Order of work

```
Week 0   Send: Meta App Review (insights), LinkedIn API access, Google Business Profile access.
         Owner confirms G1 and the decisions in section 1.
Week 1   A: Graph version upgrade, adapter contract, media metadata, fingerprint order.
         B-0: monthly report from our own data (4 days, no approvals needed).
Week 2-3 A-1: Instagram carousel, Reel, Story; Facebook multi-photo and video; Post Studio changes.
Week 4   A-2: LinkedIn connect and images (when LinkedIn access is granted; otherwise swap with B-1).
Week 5-6 B-1: metrics collection, Analytics page, numbers in the report (when Meta approves).
Week 7-9 C: AI captions, quality test, limits, certificate tag.
```

If an approval is late, the next block moves up. Nothing in C depends on A or B.

---

## 6. To verify before building

These came from memory or from secondary sources and were not confirmed against the official
documentation on 2026-11-29:

- The exact names of the Meta insights permissions and which Facebook Page metrics are being retired, and when.
- The current `LinkedIn-Version` value and the permission names for posting as an organisation and reading its statistics.
- Whether `S3_PRESIGN_EXPIRY_SECONDS` is long enough for large videos.

## 7. Not in this plan

Comments on posts, feed-grid preview, bulk upload, best time to post, hashtag groups, WhatsApp
alerts, rupee billing, link-in-bio, inbox. They stay on the list from the 2026-11-29 competitor check.
