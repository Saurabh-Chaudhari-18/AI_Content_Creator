# Counter Codes — Plan

**Status:** ON HOLD since 2026-12-30 · nothing is built. It helps the shop more than the agency, which is who the app is
for. `docs/client_memory_plan.md` comes first.
**Scope:** new, not in `docs/phase1_mvp_plan.md`. Confirm with the product owner before building.
**Not checked:** what other tools sell today, and advertising rules for discounts. See §10.

---

## 1. Summary

| | |
|---|---|
| **What** | An offer post carries a short code, such as `CHAI20`. The customer shows it in the shop. Staff tap it on a simple phone page that needs no login. The post and the monthly report then say how many times it was used. |
| **Why** | Clients ask "did this bring me business?" Views and likes cannot answer that. |
| **Who** | The team adds the code while writing the post. Owners and managers set up the shop's counter page. Shop staff only tap. |
| **Running cost** | No AI and no paid service. |
| **Waits on** | A public server, because the shop opens the page on its own phone. It does **not** wait for Meta's approval. |

### What the number means

We say **"used 14 times"**, not "brought 14 customers", because:

- one use is **one bill**: four friends on one bill count once, and one person who comes twice counts twice
- some of these people would have come anyway
- customers who forget the code, or staff who forget to tap, are not counted

The report says this in one short line under the number.

---

## 2. Decisions for you

| # | Question | My recommendation |
|---|---|---|
| **D1** | One code per post, or one per network? | **One per post.** It is simpler for the shop. We then cannot say whether Facebook or Instagram brought the customer (stage 3). |
| **D2** | Does the client approve the offer too? | **Yes.** The code, the offer and the last day become part of what is approved. Changing any of them sends the post back for approval, like any other edit. |
| **D3** | Does the counter page need a PIN? | **No, not in stage 1.** A PIN slows staff down. The link is secret, only counts codes, and can be replaced at any time. |
| **D4** | Does the counter link expire? | **No.** A link that dies on a busy Saturday would stop the counting. An owner or manager turns it off. |
| **D5** | Do we ask for the bill amount? | **Not in stage 1.** It slows staff down and some shops won't want to share it. Optional in stage 2. |
| **D6** | Do we ask for the customer's name or phone? | **Never.** We don't need it to count. |
| **D7** | Which plans? | **All plans** at first, with a switch in the admin panel. |
| **D8** | Try it by hand first? | **Yes, stage 0.** The idea fails if staff don't tap, and one cafe with a paper tally can show that before we build. |

---

## 3. Screens

Names and numbers are made up.

### 3.1 Post Studio: add an offer

A new section, "Offer code", closed until someone opens it.

```
Offer code                                                     [Remove]
  Code           [ CHAI20 ]   Suggest one
  Offer          [ 20% off any chai with a snack ]
  Last day       [ 31 Jan 2027 ]   the shop's time zone: India
  Conditions     [ One per bill. Not with other offers. ]   (optional)

  Text for your caption:
  "Show code CHAI20 at the counter for 20% off any chai with a snack.
   Until 31 January. One per bill. Not with other offers."    [Add to caption]
```

| Situation | What the person sees |
|---|---|
| The code isn't in a channel's text | "The Facebook text doesn't show CHAI20. Is it in the photo?" A warning only, because a code can be printed in the photo, and a Story has no text. |
| The brand has no counter page | "Nobody can count this code yet. Set up a counter." with a link. A warning only. |
| The code was used before for this brand | "CHAI20 is already used by another post. Try CHAI21." |
| The post is planned for after the last day | "This offer ends before the post goes out." Scheduling and posting are refused. |

The client's approval page and the approval certificate show the code, the offer, the last day and the conditions.

### 3.2 The counter page (shop staff, no login)

Opened once from a QR code or a WhatsApp link, then kept on the shop's phone.

```
┌──────────────────────────────┐      ┌──────────────────────────────┐
│ Chai Corner · Main branch    │      │ CHAI20                       │
│                              │      │ 20% off any chai with a snack│
│ Which code did they show?    │      │ Until 31 Jan                 │
│ ┌──────────────────────────┐ │      │ One per bill. Not with other │
│ │ CHAI20                   │ │ tap  │ offers.                      │
│ │ 20% off chai with a snack│ │ ───► │                              │
│ └──────────────────────────┘ │      │ ┌──────────────────────────┐ │
│ ┌──────────────────────────┐ │      │ │      Count this bill     │ │
│ │ BUN10                    │ │      │ └──────────────────────────┘ │
│ │ ₹10 off bun maska        │ │      │            Back              │
│ └──────────────────────────┘ │      └──────────────────────────────┘
│ Today: 9 counted             │        then: "Counted, 2:41 pm" [Undo]
└──────────────────────────────┘
```

- **Two taps, no typing.** Only codes that work now are shown, those ending soonest first.
- **Undo** works for 10 minutes, from the phone that counted it.
- Buttons are large, and the page is in the brand's language where we have the words, otherwise English.

| Situation | What staff see |
|---|---|
| No code works now | "No offers are running now." |
| The offer ended while the page was open | "This offer ended on 31 January. It was not counted." |
| No internet | "Not counted. Check the internet and try again." It never looks counted when it wasn't. |
| The link was replaced or turned off | "This page no longer works. Ask your marketing team for a new link." |

### 3.3 Counter Codes page (the team)

A new menu item beside Reports. It follows the brand chosen in the menu.

```
Counter Codes · Chai Corner
─────────────────────────────────────────────────────────────────
Codes
  CHAI20   20% off any chai…   Running until 31 Jan   used 14 times   Open post · Stop
  BUN10    ₹10 off bun maska   Ended 20 Dec           used 6 times    Open post
  NEWYR    Free cookie         Waiting for the post   –               Open post

Counters                                                  [Add a counter]
  Main branch      last count today, 2:41 pm        New link · Turn off
  Station Road     not opened yet                   New link · Turn off
```

- **Opening a code** shows uses per day and per counter, and the list of counts. An owner or manager can take out a
  wrong count. It stays in the history as "taken out by …".
- **Adding a counter** asks for a name, then shows a QR code, "Share on WhatsApp" and "Copy link". The link is shown
  **once**. If it is lost, "New link" makes another and stops the old one.

### 3.4 On the post, and in the monthly report

- **Post page:** "CHAI20 · used 14 times · last used today, 2:41 pm".
- **Monthly report:** a section "Offers used in the shop" with code, offer, post and times used **in that month**. A
  December post used in January counts in January's report. The section is left out when the brand had no codes.

---

## 4. Rules

### When a code works

1. It starts when the post is out on **at least one** channel. A post marked "Needs review" also counts as out, because
   customers may have seen it.
2. It ends at midnight after the last day, in the shop's time zone.
3. **Stop** ends it at once. Stopping cannot be undone, and the page warns that customers may still arrive with it.
4. After the post is out, the code, offer, last day and conditions cannot be changed. To extend an offer, make a new
   post. If a person confirms that a "Needs review" post never went out, the offer can be changed again.

### Honest numbers

5. **Zero and unknown are different.** If no counter of the brand has been opened since the post went out, we show
   "Not counted yet", not "0".
6. **One tap is one count.** If the phone sends the same tap twice on bad internet, it still counts once.
7. Counts that were undone or taken out are never in any total.
8. The time of a count comes from our server, not the phone.

### Codes

9. 4 to 12 letters and numbers, shown in capitals. Suggested codes avoid O, 0, I and 1, which are easy to mix up.
10. Two posts of the same brand never share a code, also after it ends. Different brands may use the same code.
11. The app has no "copy post" button today. If one is added, it must not copy the code.

### Safety

12. The counter link shows only the brand's name, logo and running offers. It never shows drafts, captions, planned
    offers, other brands or the team.
13. The link holds a long random secret, and we store only its fingerprint, like client approval links.
14. A wrong, replaced or turned-off link always gives the same answer, so guessing teaches nothing.
15. When someone leaves the team, their counter links **keep working**, unlike approval links, because the shop still
    needs them. The owner is told which counters that person set up, so they can make new links.
16. **We cannot stop a staff member from tapping without a customer.** We show the time and counter of every count so
    unusual ones stand out, and a manager can take them out.

### Who can do what

| Action | Member | Manager, owner | Shop staff (link) |
|---|---|---|---|
| Add a code to a post they can edit | Yes | Yes | – |
| See codes and counts | Yes | Yes | Today's total only |
| Stop a code, take out a count | – | Yes | Undo their own, 10 minutes |
| Add, replace or turn off a counter | – | Yes | – |

---

## 5. Database (one new migration)

**`post_offers`** — at most one per post

| Column | Notes |
|---|---|
| `id`, `workspace_id`, `brand_id` | removed with the brand or workspace |
| `post_id` | unique. Empty after the post is deleted, if the code was ever used |
| `code` | capitals; unique per brand |
| `offer`, `conditions` | plain text, up to 120 and 200 characters |
| `last_day`, `timezone` | a date and a zone, not a moment |
| `stopped_at`, `stopped_by`, `created_by`, `created_at` | |

**`counters`** — `id`, `workspace_id`, `brand_id`, `name`, `token_hash` (unique), `last_opened_at`, `turned_off_at`,
`created_by`, `created_at`. At most 10 working counters per brand.

**`offer_uses`** — one row per count

| Column | Notes |
|---|---|
| `id`, `offer_id`, `counter_id` | indexed by offer and time |
| `tap_id` | made by the phone; unique per counter. This is what makes rule 6 true |
| `used_at` | our server's clock |
| `removed_at`, `removed_by` | an undo leaves `removed_by` empty |

**Deleting a post:** today this deletes everything that belongs to it. A code that was never used goes too. A code that
was used is stopped and kept with its counts, so a past report does not change.

**Staff console:** its separate database login gets no access to these tables in stage 1.

---

## 6. Backend

**Approval.** The offer joins the content fingerprint (`compute_content_hash` in `core/security.py`) **only when a post
has one**. Every existing post keeps the same fingerprint, so no existing approval is lost. `content_matches` has a
second path for older approvals of several photos; it needs the same change, or it could accept a changed offer. The
certificate's saved copy also gets the offer.

**When is a post "out"?** When at least one of its publish jobs is completed or marked "Needs review". The post's own
status is not enough: if every channel's result is unknown, the post is stored as `failed`, and `assert_editable` in
`api/v1/posts.py` lets people edit it. The offer endpoints must check the publish jobs themselves (rules 1 and 4).

| Endpoint | Who |
|---|---|
| `PUT`, `DELETE /posts/{id}/offer` | whoever may edit the post |
| `POST /offers/{id}/stop` | owner, manager |
| `GET /brands/{id}/offers`, `GET /offers/{id}/uses` | any member |
| `DELETE /offers/{id}/uses/{use_id}` | owner, manager |
| `GET /brands/{id}/counters` | any member; never returns the link |
| `POST /brands/{id}/counters`, `POST /counters/{id}/new-link`, `POST /counters/{id}/turn-off` | owner, manager |
| `POST /public/counter/view`, `/count`, `/undo` | the counter link |

- Team endpoints check the workspace, the role and the plan. Changes are written to the activity log. Counts are not:
  `offer_uses` is their own history.
- The public ones follow `public_approval.py`: the secret is in the page address after `#` and travels in the request
  body, never in server logs, and answers are never stored by the browser.
- **Request limits need their own settings.** Approval pages allow 30 requests a minute per internet address. Several
  shops can share one address on mobile internet, so the main limit here is per counter link.
- `/count` checks the code again at the moment of the tap, on the server.

**Feature switch.** `counter_codes`, created **off for everyone**. Switching it off later stops new codes and new
counters. Codes that customers have already seen keep working until their last day.

**Frontend.** `qrcode.react` is already installed. Nothing new is needed.

---

## 7. Stages

Each stage needs your go-ahead.

| Stage | What | Go on when |
|---|---|---|
| **0. By hand** | One real cafe, one offer post, two weeks. Staff mark each use on paper. No code. | Staff really marked the uses, and the owner cares about the number |
| **1. Counting** | Everything in §3 to §6 | Two or three shops have used it for a month |
| **2. More for the shop** | Optional bill amount ("₹8,400 in bills"), "first 50 bills only", a printable card for the counter | Shops ask for it |
| **3. More for the agency** | A code per network, which kinds of offer work best, and codes for orders on WhatsApp or online | There are enough counts to compare |

**Stage 0 questions to answer**

- Did customers mention the code without being asked?
- How long did it take at a busy time, and who forgot?
- Did the paper number match what the owner believed?
- Would the owner pay more, or stay longer, for this number?

---

## 8. How we know stage 1 works

- A code works only after its post is out, and stops at midnight after its last day in the shop's time zone.
- A post whose only result is "Needs review" has a working code, and its offer cannot be changed.
- Changing the offer on an approved post sends it back for approval. Posts without an offer keep their approval.
- The same tap sent twice, or two phones tapping at the same moment, give the right count.
- With no internet, the page never says "Counted".
- A replaced, turned-off or invented link gives the same answer and shows nothing about the brand.
- A counter link of one brand cannot count, undo or see another brand's codes.
- A member can look but cannot stop a code, take out a count or create a counter.
- Undo works at 9 minutes and is refused at 11.
- Deleting a post that had uses leaves past monthly reports unchanged.
- "Not counted yet" and "0" appear in the right cases.
- The counter page works on a real Android phone and a real iPhone, **also when opened from the home screen**: the
  secret is in the address after `#`, and we must see that the phone keeps it.
- The page works with a screen reader, large text and dark mode.

---

## 9. Risks

| Risk | What we do |
|---|---|
| **Staff forget to tap** (the biggest one) | Stage 0 first. Two taps, no typing. "Last count" shows a quiet counter, so the agency can call the shop. |
| Counts are made up, by staff or with a leaked link | Time and counter on every count, taking out wrong ones, and a new link in one step. |
| Customers share the code with people who never saw the post | We say "used", never "saw the post". For most shops this is welcome. |
| The shop refuses an offer the client approved | The client sees the offer and its conditions before approving, and the certificate proves it. |
| A low number disappoints the client | The report shows it honestly, with the line about what it does not count. |

---

## 10. To check before release

- **Discount and advertising rules** where the shops are, and whether our Terms should say that the shop is responsible
  for honouring its offers. This needs someone qualified; it is not covered here.
- **Meta's rules** for offers in ordinary posts.
- **What similar tools do**, before the website calls this unique.
