# Client Memory — Plan

**Status:** approved 2026-12-30 with the recommendations in §2 · **stage 1 is built, not released** (migration
`0024_client_memory`) · the owner chose to build without stage 0, so we still don't know how often clients repeat a
request · stage 2 is not built
**Built early from stage 3 (30 December 2026):** Write with AI, Rewrite and Suggest hashtags get the brand's rules, which
win over the brief and any text in a photo. When someone writes from photos, the AI also says which photo may break which
rule ("Photo 1 shows “SALE”"). It never blocks a post. 
**Checked with the real AI on 30 December 2026** (`claude-sonnet-5-5`, 12 drawn banners, 4 in Hindi, each twice, $0.25):

- Text: none of 68 captions used a forbidden word or showed a price, also when the person's own words asked for it.
- Photos that break a rule: 17 of 18 noticed. Missed once: a tiny "End of season sale" tag in a corner.
- Harmless photos: 1 false alarm in 6 ("SALEM" for the word "sale").
- A rule about a word is taken literally: "Never write the word sale" still gave "50% off". "Never mention discounts or
  offers" left the discount out completely.
- Both runs of one banner gave one usable option, not three (the AI left the second empty). One hashtag had a wrong
  year (#दीवाली2024).

**Second check, 31 December 2026,** after clearer instructions (whole words only, read small print, three full options,
no invented year): the 12 banners again plus 8 harder ones, 30 requests, $0.31.

- Text: none of 86 captions broke a rule, and no invented year.
- Photos that break a rule: 15 of 16 noticed, including new small Hindi and edge print and faint handwriting. The same
  corner tag as before was missed once in two tries.
- Harmless photos: 2 false alarms in 14, both on "WHOLESALE FLOUR" for the word "sale". "SALEM" and "सेलिब्रेशन" are
  now left alone.
- Still 2 of 30 answers had one full option, not three. The window now says so and offers to ask again. A past year
  nobody gave is also pointed out on the option.

Small samples, clean drawn banners: real photos with bad light or handwriting may do worse. Files:
`docs/ai-quality-test/2026-12-30-client-rules/` (not in git). Not built: checking typed text, and suggested rules.
**To release:** switch on "Client memory" in the staff console's Feature switches, and add it to the customer guide.
**Scope:** new, not in `docs/phase1_mvp_plan.md`. Confirm with the product owner before building.
**Replaces:** `docs/counter_codes_plan.md`, which is on hold because it helps the shop more than the agency.
**Not checked:** whether other tools already do this. See §11.

---

## 1. Summary

| | |
|---|---|
| **What** | The app remembers what each client has asked for. While writing, the handler sees the client's rules and past comments. Before sending, the app warns when a post seems to break a rule. |
| **Why** | The same change gets asked for twice, often because another person wrote the post. Each round trip costs the agency time and patience. |
| **Who** | Everyone on the team, while writing. The client never sees it. |
| **Running cost** | None in stages 1 and 2. Stage 3 uses AI. |
| **Waits on** | Nothing for stage 1. AI checks (stage 3) wait for AI writing to be released. |

### Two kinds of memory

| | **Comments** | **Rules** |
|---|---|---|
| What | What was said about one post: "Please remove the price" | What is always true for this client: "Never show prices" |
| Where from | Saved by the app when someone asks for changes | Written by a person, or made from a comment with one click |
| Used for | Reading | Reading **and** warnings |

**The app never turns a comment into a rule by itself.** Most comments are about one post only ("the phone number is
wrong"). If those became rules, the warnings would soon be noise and people would ignore them.

---

## 2. Decisions for you

| # | Question | My recommendation |
|---|---|---|
| **D1** | Is the memory per client person, or per brand? | **Per brand**, showing who said it. A post belongs to a brand, and a brand can have several contacts. |
| **D2** | Do managers' comments count too? | **Yes**, marked "Team". Managers often pass on what a client said by phone. |
| **D3** | Who can add a rule? | **Everyone on the team.** The person who added it, managers and owners can change or remove it. |
| **D4** | Can a warning stop a post from being sent? | **Never.** It warns, and the person decides. The client may have changed their mind. |
| **D5** | How many rules per brand? | **Up to 30**, each up to 200 characters. A longer list won't be read. |
| **D6** | Does the client see the rules? | **No.** Handlers must be able to write plainly. A client can still ask what is stored about them, so people should write only what they could show. |
| **D7** | Which plans? | Stages 1 and 2 on **all plans**. Stage 3 wherever AI writing is included. |
| **D8** | Test the idea first? | **Yes, stage 0**, about an hour with one or two agencies. |

---

## 3. Screens

Names and comments are made up.

### 3.1 Post Studio: "What this client asked for"

A panel next to the caption. It follows the post's brand.

```
What this client asked for                         Chai Corner
──────────────────────────────────────────────────────────────
Rules                                            [Add a rule]
  • Never show prices                    Ramesh · 12 Mar 2026
  • Always write "Chai Corner", never "CC"    Priya · 2 Apr 2026
  • Hindi for festival posts             Ramesh · 20 Oct 2026

Recent comments
  "Please remove the price, we change it often."
     Ramesh (client) · 3 Jun · on "Monsoon offer"   [Keep as a rule]
  "Logo is too small in the photo"
     Amit (team) · 28 May · on "New menu"           [Keep as a rule]
                                                    See all 14
```

- On a phone it is one closed line: "3 rules, 14 comments".
- **Opening a comment** shows the wording the person was commenting on. Without that, "remove this line" means nothing
  a month later.
- **Empty state:** "Nothing yet. When a client asks for changes, it shows here. If you already know what they like, add
  a rule."

### 3.2 When a client asks for changes

This is the best moment to save a rule, because the person is reading the comment anyway.

```
Ramesh (client) asked for changes.
  "Please remove the price, we change it often."
Edit the post, then send it for approval again.        [Keep as a rule]
```

Today this box says only "A reviewer asked for changes" when the reviewer is a client. The name is stored, so stage 1
shows it.

### 3.3 Adding a rule

```
Keep as a rule for Chai Corner
  Rule          [ Never show prices                      ]
  From          Ramesh, 3 Jun 2026: "Please remove the price, we…"
  Warn me when the text has        (optional, stage 2)
     (•) nothing   ( ) a price   ( ) these words [            ]
                                          [Cancel]  [Save rule]
```

A handler can also add a rule by hand, for example from a phone call or a WhatsApp message, and say who asked for it.

### 3.4 Before sending (stage 2)

Inside the existing "Who should approve this?" window:

```
  Check before you send
  ! Never show prices · Ramesh, 12 Mar
    The caption has "₹199".                     [Go back and edit]
```

The normal send button stays active. Nothing is recorded against a person who sends anyway.

### 3.5 Brands page: the whole memory

A "Client memory" link on each brand, next to its contacts. It opens the full list of rules and comments, where they
can be searched, changed and removed. This is what a new team member reads on the first day.

That page already has "Approval rules", which are about deadlines. To avoid confusion, the new link is always called
"Client memory", never "Rules".

---

## 4. Rules for the feature

### What counts as a comment

1. Only a real "asked for changes" answer, from a client link or a manager. The app keeps its own notes in the same
   place ("Withdrawn by the author", "Reassigned from…"). Those are never shown as comments.
2. The words are shown exactly as written, as plain text, never as links or formatting.
3. The panel shows the last 12 months, newest first. The full list shows everything.

### Rules

4. A rule shows who asked for it, when, and who saved it.
5. A rule stays until a person removes it. When a client changes their mind, someone edits the rule.
6. A rule made from a comment keeps that comment's words, also after the post is deleted.

### Privacy

7. Memory belongs to one brand in one workspace. It is never shown to, or learned from, another brand or customer.
8. It never appears on the client's approval page, the certificate or the monthly report.
9. Our staff console gets no access to rules or to the saved wording.
10. Comments can hold personal details, such as a phone number. A manager can **hide** a comment from the memory. It
    stays in the post's approval record, which is evidence and cannot be changed. Its words also leave any rule made
    from it.
11. When a contact is erased with "forget", the app keeps only their name today. Rules follow that: the name stays, and
    the person erasing is told how many rules and comments mention them, so they can remove those too.

### Who can do what

| Action | Member | Manager, owner |
|---|---|---|
| Read rules and comments | Yes | Yes |
| Add a rule | Yes | Yes |
| Change or remove a rule | Their own | Any |
| Hide a comment | – | Yes |

---

## 5. How the warnings work

### Stage 2: simple checks, no AI

| Check | Finds | Misses |
|---|---|---|
| **A price** | ₹199, Rs. 199, INR 199, 199/- | "One ninety-nine only", or a price printed in the photo |
| **These words** | Exactly those words, in any capitals | Other spellings |
| **Words to avoid** | The brand's existing list | – |

- The third one closes a gap. The brand form already has "Words to avoid", but today the app checks only text the
  **AI** wrote. Words typed by a person are never checked.
- The check reads what really goes out on every chosen network, including a network's own wording and hashtags.
- Whole words only, so "free" does not match "freedom". This must also work for Hindi and Marathi text.

### Stage 3: AI

| Part | What it does |
|---|---|
| **Prevention** | "Write with AI" gets the brand's rules, so its drafts follow them from the start |
| **Check** | Finds what simple checks miss: "too formal", "don't promise delivery times" |
| **Suggestions** | "Ramesh asked for this three times. Keep it as a rule?" A person still presses save |

- **Every AI warning names the rule and quotes the words** in the post that seem to break it. The server confirms both
  are real, and drops the warning if they are not.
- It runs when someone presses send, once per version of the text. If it takes more than 8 seconds or fails, the post
  goes on without it, and the window says "Not checked against the rules".
- It says **"may break"**, never "breaks", and never "all fine". No warning is not a promise that the client will agree.
- It does not look at photos. (Photos are checked only when someone uses Write with AI with them.)
- **Comments are written by outsiders.** The AI must treat them as text to study, never as instructions. For the check
  and for writing, only the rules are sent, not the comments.
- **No names, phone numbers or emails go to the AI**, as is true today. Phone numbers and emails inside a rule or
  comment are removed first. Names inside a comment cannot be removed reliably, so only "Suggestions" carries that
  risk, and it needs its own decision before stage 3.
- It uses the workspace's AI allowance and follows the owner's "AI writing off" switch.

**Cost.** In our test of 16 December, one caption request on `claude-sonnet-5-5` cost about $0.0065. A check should be of a
similar size, but this is a guess until measured. Measure it, and how often it is wrong, before release.

---

## 6. Database

**Stage 1, one new migration**

**`client_rules`**

| Column | Notes |
|---|---|
| `id`, `workspace_id`, `brand_id` | removed with the brand or workspace |
| `rule` | up to 200 characters |
| `asked_by_name` | who asked for it; may be empty |
| `asked_on` | the date they asked |
| `source_log_id`, `source_words` | the comment it came from. The link empties when the post is deleted; the words stay |
| `created_by`, `updated_by`, `created_at`, `updated_at` | |

**`change_request_texts`** — one row per change request from now on, also while the feature is off: `approval_log_id`
(unique), `wording` (the shared text and each network's own), `hidden_at`, `hidden_by`. Removed with the post.

- **Why a separate table?** Our staff can already open a post's current text and its comments, and each view is logged.
  The staff database login can also read every column of `approval_logs`, so a new column there would add all earlier
  wordings to what staff can read. New tables are closed to that login until we open them.
- **Older comments** have no saved wording. The app stored only a fingerprint of the text, and the text cannot be got
  back from it. They show "The wording at that time wasn't saved".
- Hiding an older comment creates its row, with the text left empty.

**Comments are not copied.** They are read from `approval_logs`, so when a post is deleted its comments go too, as they
do today. Rules stay. The delete message should say so.

**Stage 2** adds `check_kind` (`none`, `price`, `words`) and `check_words` to `client_rules`.
**Stage 3** adds new kinds of AI request. `ai_generations` accepts only `write`, `rewrite` and `hashtags` today, so it
needs a migration too.

---

## 7. Backend

| Endpoint | Who | Stage |
|---|---|---|
| `GET /brands/{id}/memory` (rules and recent comments) | any member | 1 |
| `GET /brands/{id}/memory/comments` (all, in pages, with search) | any member | 1 |
| `POST /brands/{id}/memory/rules` | any member | 1 |
| `PATCH`, `DELETE /brands/{id}/memory/rules/{rule_id}` | the person who added it, manager, owner | 1 |
| `POST /brands/{id}/memory/comments/{log_id}/hide` | manager, owner | 1 |
| `POST /posts/{id}/rule-check` | whoever may send the post | 2 |

- Each one checks the workspace, the role and the plan. The activity log records who added, changed or removed a rule
  and when, but **not its text**, because staff can read that log.
- The wording is saved in both places where changes can be asked for: `reject_post` in `api/v1/posts.py` and `decide`
  in `api/v1/public_approval.py`, in the same transaction as the answer.
- **Rules are not part of the approval fingerprint.** Adding one never sends a post back for approval.
- **Feature switch:** `client_memory`, created **off for everyone** until release. Switching it off hides the panel and
  deletes nothing.

---

## 8. Stages

Each stage is useful alone and needs your go-ahead.

| Stage | What | Go on when |
|---|---|---|
| **0. Check the idea** | Ask one or two agencies for the last 20 changes their clients asked for, also from WhatsApp. Count how many repeat an earlier one. No code. | At least 4 of 20 are repeats, and the handlers say it annoys them |
| **1. Remember** | The panel, rules, comments with their wording, "Keep as a rule", the page for each brand | Teams are saving rules |
| **2. Warn, no AI** | Price, chosen words, and "Words to avoid" for typed text | People act on the warnings instead of skipping them |
| **3. AI** | Drafts that follow the rules, the smarter check, suggested rules | – |

**"4 of 20" is my own line, not a known standard.** If repeats are rare, stop here: the feature would be nice to read
but would not save much time.

**How to run stage 0.** Send `docs/client-memory-check/last-20-changes-sheet.pdf` to one or two agencies. Read each
sheet on its own:

- Count the "Yes" answers under "asked before". A "?" is not a Yes. 4 or more of 20: build stage 1. Fewer: stop and talk.
- Many "?" answers mean the agency can't tell, so ask them about it before deciding.
- Among the repeats, look at "All". Those could become rules. If the repeats are mostly "One", rules won't help much.
- Don't tell the agency the number we hope for. It would change what they write.
- Keep filled sheets out of git: the GitHub repo is public.

**A second thing to learn in stage 0:** how many of those changes came through WhatsApp or phone and not through our
link. If it is most of them, adding a rule by hand must be very quick, and matters more than automatic comments.

---

## 9. How we know it works

**It helps.** Compare each workspace before and after:

- the share of client answers that are "changes requested" (already counted from the approval history)
- how many times a post goes back before it is approved

Clients and posts differ from month to month, so read this as a sign, not proof.

**It is correct (stage 1)**

- A person in another workspace cannot read, add, change or remove a brand's memory.
- A member cannot change another person's rule or hide a comment.
- The app's own notes never appear as comments.
- A comment shows the wording of that moment, also after the post was edited.
- Deleting a post removes its comments and keeps its rules with their words.
- The memory is absent from the client's page, certificate, monthly report and staff console.
- Text with HTML or a link inside a comment shows as plain text.
- The 31st rule is refused with a clear message, also when two people save at the same moment.
- The panel works on a phone, with a keyboard, with a screen reader and in dark mode.

**It is correct (stage 2)**

- "₹199", "Rs. 199" and "199/-" are found. A phone number, a date and "24/7" are not.
- A price only in the Instagram wording is found when Instagram is chosen, and ignored when it is not.
- A warning never stops a post from being sent.

---

## 10. Risks

| Risk | What we do |
|---|---|
| **Most feedback comes by WhatsApp or phone**, so the memory stays empty | Adding a rule by hand takes one short form. Stage 0 measures this. |
| New clients have no history | The empty state asks for what the team already knows. |
| Too many warnings, so people ignore them all | Rules are chosen by people, 30 at most, and simple checks are off unless someone turns one on. |
| Rules get old | Each rule shows its date. Later: "Ramesh approved a post with a price. Keep this rule?" |
| Someone writes something rude about a client | The form says "Write only what you could show the client." Changes are in the activity log. |

---

## 11. To check before release

- **What similar tools do**, before the website calls this unique.
- **Privacy text:** our privacy policy should say that comments are kept and used to help the team write, and in stage 3
  that rules are sent to the AI provider. This needs someone qualified; it is not covered here.
