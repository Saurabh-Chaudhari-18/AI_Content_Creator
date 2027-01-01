# Competitors Page — Plan

**Status:** plan only, written 2026-12-30 · nothing on this page is built · the decisions in §2 are open
**What exists:** a small read-only test script, `backend/tools/competitor_check.py`. It read five real cafes on
2026-12-30 and gave usable numbers. The page reuses its rules.
**Scope:** new, not in `docs/phase1_mvp_plan.md`. Confirm with the product owner before building.

---

## 1. Summary

| | |
|---|---|
| **What** | For each brand, the team saves up to 5 other businesses by Instagram username. The app reads their public numbers once a week and shows them next to the brand's own: followers, posts a week, usual likes and comments, Reel views, which kind of post works, and their best posts with links. |
| **Why** | An agency can tell a client "this is what works near you" from numbers, not opinion. |
| **Who** | Owners and managers choose the competitors. Everyone in the workspace can see the page. |
| **Running cost** | No charge from Instagram, and no AI in stage 1. |
| **Waits on** | Meta's approval of `instagram_manage_insights`, which our own performance numbers already need. |

### What the page can never show

Instagram does not give these, so the page says so in words and never shows a zero instead:

- the text of comments on another account (we link to the post, where a person can read them)
- views of photos and carousels, or reach, saves and shares
- likes the owner has hidden
- anything about personal or age-restricted accounts
- Reel views without paid ads: the number includes them

---

## 2. Decisions for you

| # | Question | My recommendation |
|---|---|---|
| **D1** | Where does it live? | Its own menu item, **Competitors**, under Analytics. "Nearby" is left out of the name because stage 1 does not search by location. |
| **D2** | How many per brand? | **5**, changeable per plan from the admin panel. |
| **D3** | Which plans? | **All plans** at first. It costs us almost nothing to run. |
| **D4** | How often is it read? | **Once a week**, plus a "Check now" button for owners and managers, once a day per brand. |
| **D5** | How long do we keep it? | Posts: **90 days**. Weekly follower counts: **12 months**. Everything goes at once when a competitor is removed. |
| **D6** | AI ideas? | **Not in stage 1.** Decide after people have used the numbers (stage 3). |

---

## 3. What people see

**Adding competitors.** Competitors → "Add competitor" → type or paste an Instagram username or profile link. The row
says "Checking…" and then shows either numbers or the reason there are none: *"We can't read this account. The username
is wrong, or the account is personal or age-restricted."*

**Our own account.** The first time, the page asks which connected Instagram account belongs to this brand. Accounts
belong to the workspace today, not to a brand, so the app cannot know. Our own numbers are read the same way as
everyone else's, so the comparison is fair.

```
Competitors · Brand name                 [30 days | 90 days]  [Check now]  [Add competitor]
─────────────────────────────────────────────────────────────────────────────────────────
Side by side                                                        Last read 28 Dec
  Account     Followers  Posts/week  Usual likes  Usual comments  Per 100 followers  Reel views
  Our brand       …          …            …              …                …               …
  @cafe_a         …          …            …              …                …               …
  @cafe_b         …          …     hidden on most posts  …         can't compare          …

What kind of post works              Best posts
  Reel · Carousel · Photo              date · type · likes · comments · views · caption · Open
```

**Empty, waiting and problem states**

| State | What the page says |
|---|---|
| No Instagram account connected | "Connect an Instagram account to compare", with a link to Social accounts |
| No competitors yet | What the page does, and "Add competitor" |
| Connection expired or lacks the permission | "Connect it again to read new numbers." Old numbers stay, with their date |
| Account became private or changed its name | The reason on that row; the others still work |
| Not in the plan | The usual "not in your plan" message |

---

## 4. Rules for fair numbers

These come from the test, where the first version got two of them wrong.

1. **"Usual" is the middle post**, not the average, so one viral post does not mislead.
2. **Compare per 100 followers**, so a small account can be compared with a large one.
3. **Posts younger than 2 days do not count** towards "usual". They are still collecting likes.
4. **Hidden likes are unknown, never zero.** With fewer than 5 posts to count, the account is not ranked. In the test,
   one cafe hid likes on 26 of 30 posts and would have been ranked last from only 4.
5. **Small samples are marked.** A type with fewer than 5 posts is shown as a hint.
6. **No "best day to post"** in stage 1. In the test the differences were too small to trust.

The calculations move from the script to `services/competitors.py`. The script then uses that file, so there is only
one version of each rule.

---

## 5. Database (one new migration)

**`brand_competitors`** — who is compared

| Column | Notes |
|---|---|
| `id`, `workspace_id`, `brand_id` | removed with the brand or workspace |
| `username` | lower case, checked against Instagram's format; unique per brand |
| `is_own` | our own account; at most one per brand, and it must be connected in this workspace |
| `status` | `checking`, `ok`, `unreadable` |
| `last_checked_at`, `created_by`, `created_at` | |

**`competitor_checks`** — one row per weekly reading, kept 12 months: `competitor_id`, `checked_at`, `followers`,
`total_posts`, `read_through_account_id`.

**`competitor_posts`** — the latest numbers of each post, kept 90 days: `competitor_id`, Instagram's post id,
`posted_at`, `kind`, first 300 characters of the caption, link, `likes`, `comments`, `views`, `read_at`.

- Every reading **overwrites** a post's numbers. A post that has disappeared from Instagram is deleted here too.
- Instagram gives 50 posts per call. Reading weekly builds up the full 90 days, which one reading cannot do for an
  account that posts daily.
- We never store photos, videos, comments or the names of people who liked or commented.

---

## 6. Backend

**Reading (background job).** Every hour, pick the accounts not read for 7 days, at most 50 per run. A new competitor is
read straight away. One call per account.

- It asks through a connected Instagram account **of the same workspace**, never another customer's.
- If Meta says "slow down", stop until the next run. `insights.py` does not yet know Meta's Instagram code for this
  (80002) and would treat it as a refusal; add it.
- One unreadable competitor never stops the others.
- Practice accounts (`mock-`) get made-up numbers in development only, never in production.

**Endpoints**

| Endpoint | Who |
|---|---|
| `GET /brands/{id}/competitors?days=30\|90` | any member |
| `POST /brands/{id}/competitors` | owner, manager |
| `PUT /brands/{id}/competitors/own` | owner, manager |
| `DELETE /brands/{id}/competitors/{competitor_id}` | owner, manager |
| `POST /brands/{id}/competitors/check` | owner, manager; once a day per brand |

Each one checks the workspace, the role and the plan. Adding, removing and changing are written to the activity log.

**Feature switch.** One new limit, `max_competitors_per_brand`, works like `max_client_contacts_per_brand`. It is
created **off for everyone** and switched on in the admin panel after Meta's approval.

---

## 7. Meta's rules

Read on 2026-12-30. This is my reading, not legal advice.

| Rule | What we do |
|---|---|
| `instagram_manage_insights` is described as also covering reading **other business profiles and their media** ([permissions](https://developers.facebook.com/docs/permissions/)) | Use only this official route. No scraping. |
| Customers who have no role on our Meta app need **Advanced Access**, which needs business verification ([access levels](https://developers.facebook.com/docs/graph-api/overview/access-levels/)) | Stays off until approved. **Show this page in the review recording**, so build stage 1 before recording if the request has not been sent yet. |
| Data from Meta must not be sold, and must be deleted when no longer needed or when asked ([terms](https://developers.facebook.com/terms/)) | Each workspace reads its own; nothing is shared between customers. Limits in D5. |
| A person can ask Meta to delete their data | The existing deletion request also erases competitor data read through that person's account. |
| Calls are limited to about 200 an hour × users of our app ([rate limits](https://developers.facebook.com/docs/graph-api/overview/rate-limiting/)) | 100 brands with 6 accounts each is 600 calls **a week**, spread out. |

Meta's terms neither name nor forbid comparing businesses. If a reviewer objects, the switch turns the page off without
touching anything else.

---

## 8. Stages

Each stage is useful alone and needs your go-ahead.

| Stage | What | Needs |
|---|---|---|
| **1. The page** | Everything in §3 to §6 | Your decisions in §2 |
| **2. Monthly report** | A "Compared with nearby businesses" section and follower growth over time | A few weeks of readings |
| **3. AI ideas** | Topics that work, and 3 to 5 post ideas in the brand's own style, each opening in Post Studio as a draft that still needs approval | AI captions released; see below |
| **4. Find nearby** | Search cafes around an address with Google Maps, then add their Instagram username by hand | A Google Cloud billing account |

**Stage 3 notes.** By the price list in `backend/tools/ai_quality_test.py`, one run on about 150 captions costs roughly
$0.05 to $0.10 per brand. Captions are written by strangers, so the AI must treat them as text to study, never as
instructions. Meta allows sending its data to a service provider only under a written agreement with certain terms;
check the AI provider's agreement first.

**Stage 4 notes.** Google does not give Instagram usernames and does not allow storing names or addresses, only its own
place ID.

---

## 9. How we know stage 1 works

- A person in another workspace cannot see, add or remove a brand's competitors.
- A member can look but not change; the sixth competitor is refused with the plan message.
- Hidden likes, a missing Reel view, an empty account and an unreadable account each show words, never zero.
- An account with fewer than 5 countable posts is not ranked.
- Removing a competitor, and a Meta deletion request, leave none of its data behind.
- "Slow down", an expired connection and no answer from Instagram do not lose old numbers.
- Captions from Instagram are shown as plain text; links open only instagram.com.
- The page works on a phone, with a keyboard and in dark mode.
- One reading of five real accounts matches the script's numbers.

---

## 10. Risks

| Risk | What we do |
|---|---|
| Meta refuses or delays approval | Our own team can still use the script. The page stays off. |
| A client reads "per 100 followers" as sales | The page says it shows attention, not customers. |
| Competitors use paid ads, so views look high | The page says views include ads and ranks by likes and comments. |
| People copy a competitor's posts | We show links and short captions only, never download their photos or videos. |
