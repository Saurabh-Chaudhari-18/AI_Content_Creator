# Staff Roles and Two-Step Sign-In for the Staff Console — Plan

**Status:** draft for the product owner · 2026-11-26 · not started
**Scope note:** outside the agreed Phase 1 scope (the owner's roadmap leaves "advanced organization
administration" out). Recommended timing: **before any support person gets a staff login**, not for the
Phase 1 review.

---

## 0. Summary

| | |
|---|---|
| **Today** | The staff console has **one role: super admin**. Every staff login can do all **41** console actions, including making other people super admin, changing prices and plans, suspending workspaces, and issuing a set-password link for any customer. Staff sign in with a password only. |
| **What** | (1) **Four fixed staff roles** (Owner, Support, Billing, Read-only), each a fixed set of **permissions** defined in code and checked by the server on every action. (2) **Two-step sign-in** (password + a code from an authenticator app) required for every staff login. |
| **Why** | So each person can do only what their job needs. A support person can help a customer without being able to change prices or create new admins, and a stolen staff password alone is not enough to get in. |
| **Unchanged** | Staff still never act inside a customer's content (the "read-only observer" rule). Every change still needs a reason and goes in the audit trail. Customers notice nothing. |
| **Effort** | **About 5–6 days**: roles about 3–4 days, two-step sign-in about 2 days (section 8). |

### What exists today (checked in code, 2026-11-26)

- `users.platform_role` has one value, `super_admin` (`models/enums.py`, `PlatformRole`). NULL means a customer.
- One check guards the whole console: `require_super_admin` on the `/admin` router (`api/v1/admin/__init__.py`).
  It answers **404** to everyone else, so the console "does not exist" for customers. It reads the role from the
  database on every request, so removing a role works at once.
- 41 actions: 18 that only view, 23 that change something (section 3).
- Every change already writes an audit row with the reason and `actor_platform_role` (a snapshot of the role).
- Safety rules already in place: a staff member cannot deactivate themselves or remove their own role.
- **There is no two-step sign-in** anywhere in the app today.

---

## 1. Decisions to confirm

| # | Decision | Recommendation |
|---|---|---|
| **S1** | **Which roles?** | **Owner, Support, Billing, Read-only** (section 2). Optional fifth role **Content** for whoever maintains the Smart Templates library; until then templates are Owner-only. |
| **S2** | **Who may issue a set-password link for a customer?** This link lets the staff member choose the customer's password, which is the most sensitive power in the console. | **Owner and Support**, with one extra safeguard: **the customer gets an email** ("Our support team created a password link for your account on <date>. If you didn't ask for this, reply to this email."). The link still shows in the customer's own audit log as "done by staff". |
| **S3** | **Who may suspend a workspace?** | **Owner and Support**: support handles abuse. A reason is required as today. |
| **S4** | **May Read-only see the text and photos of customers' posts?** | **No.** Viewing customer content stays with Owner and Support, and every view is already recorded in that customer's audit log. Read-only sees counts, plans, usage and the audit trail. |
| **S5** | **Two-step sign-in: required or optional for staff?** | **Required for every staff login.** Without it, roles are only as strong as one password. Customers are not affected (it can be offered to them later). |
| **S6** | **Who gives staff their roles?** | **Owners only.** Nobody can raise their own role, and there must always be at least one Owner. Later, if wanted: making someone an Owner needs a second Owner to confirm. |
| **S7** | **What happens to today's super admins?** | They all become **Owners**, so nothing breaks on the day this ships. |

---

## 2. The roles

| Role | Who it is for | In one line |
|---|---|---|
| **Owner** | The product owner, 1–2 people | Everything, including staff roles, prices, plans and platform settings. |
| **Support** | The support team | Helps customers: logins, password links, members, workspaces. Not money, not platform settings. |
| **Billing** | Accounts team (once payments exist) | Plans and trials for workspaces, usage numbers. Nothing about logins or passwords. |
| **Read-only** | Accountant, auditor, investor | Sees the console and the audit trail. Changes nothing. |
| *(Content, optional)* | Whoever writes Smart Templates | Creates and edits templates only. |

---

## 3. Permissions: every console action

Each permission is a code-defined key (like the plan features registry). Roles are fixed sets of these keys.

| Permission | Console actions (API) | Owner | Support | Billing | Read-only |
|---|---|:-:|:-:|:-:|:-:|
| `console.view` | Overview, lists and details of workspaces, logins, members, plans, features, settings, templates; usage report; brands and social accounts of a workspace; audit trail (16 views) | ✓ | ✓ | ✓ | ✓ |
| `content.view` | A workspace's posts list; one post's full content (2 views; each is recorded in the customer's audit log) | ✓ | ✓ | | |
| `logins.create` | `POST /users`: new login | ✓ | ✓ | | |
| `logins.edit` | `PATCH /users/{id}`: rename, deactivate, reactivate | ✓ | ✓ | | |
| `logins.password_link` | `POST /users/{id}/setup-link` | ✓ | ✓ | | |
| `logins.sign_out` | `POST /users/{id}/force-logout` | ✓ | ✓ | | |
| `staff.manage` | `PUT /users/{id}/platform-role`: give or change a staff role; reset a staff member's two-step sign-in | ✓ | | | |
| `workspaces.create` | `POST /workspaces` (with the default plan) | ✓ | ✓ | | |
| `workspaces.edit` | `PATCH /workspaces/{id}`: rename | ✓ | ✓ | | |
| `workspaces.suspend` | `POST .../suspend`, `POST .../reactivate` | ✓ | ✓ | | |
| `workspaces.ownership` | `POST .../transfer-ownership` | ✓ | ✓ | | |
| `members.manage` | Add, change role, remove a workspace member | ✓ | ✓ | | |
| `plans.assign` | Change a workspace's plan (`PATCH /workspaces/{id}` with `plan_key`); pick a plan when creating a workspace | ✓ | | ✓ | |
| `overrides.manage` | A workspace's feature overrides: trials, extra limits (`PUT`/`DELETE .../features/{key}`) | ✓ | | ✓ | |
| `plans.manage` | Create and edit plans, make one the default, set a plan's features | ✓ | | | |
| `features.manage` | Global feature switch (kill switch) | ✓ | | | |
| `settings.manage` | Platform settings (link lifetimes, email cap, deadlines…) | ✓ | | | |
| `templates.manage` | Create and edit Smart Templates | ✓ | | | |

One action needs a check per field: `PATCH /workspaces/{id}` renames (`workspaces.edit`) **and** changes the plan
(`plans.assign`). The server checks the permission for each field that is sent.

---

## 4. Rules that never change

1. **Staff never act inside a customer's content.** No role can edit, approve, publish or delete posts (as today).
2. **Every change needs a reason** and writes an audit row with the person and their role (as today).
3. **Nobody can raise their own role** or remove their own role. **At least one Owner** must always exist.
4. **The server is the gate.** The console hides buttons a role can't use, but the API refuses them regardless.
5. **For customers the console still doesn't exist:** a non-staff login gets 404 on every `/admin` address (as today).
   A staff member without a permission gets 403 with a plain message: "Your role (Support) can't change plans."
6. **A role change takes effect on the next request**, because the role is read from the database each time (as today).

---

## 5. Two-step sign-in for staff

**How it works for a staff member**
1. Sign in with email and password as today.
2. **First time:** a setup screen shows a QR code. Scan it with any authenticator app (Google Authenticator,
   Microsoft Authenticator, 1Password…), type the 6-digit code, and save **10 recovery codes** (each works once,
   for a lost phone).
3. **Every time after:** after the password, type the current 6-digit code from the app.

**Rules**
- Required for every staff login (S5). A staff login cannot open the console until setup is done.
- The secret is stored encrypted (Fernet, like social account tokens); recovery codes are stored hashed.
- Five wrong codes in a row → a 15-minute pause for that login (on top of the existing per-IP limit).
- Staff sessions are shorter: **1 day** instead of 14, so a forgotten open laptop is closed by the next day.
- Lost phone and no recovery codes → **another Owner** resets that person's two-step setup (audited).
  If the only Owner is locked out: a one-off command on the server (documented, run by the developer).
- Customers are not affected. It can be offered to customers later with the same code.

**New library:** `pyotp` (standard, small) for the 6-digit codes; the QR code is drawn in the browser.

---

## 6. Build

### 6.1 Database (one migration)
- New role values: `owner`, `support`, `billing`, `viewer` (and `content` if S1 includes it).
  Every `super_admin` row becomes `owner` (S7). PostgreSQL cannot remove an enum value, so `super_admin` stays
  unused in the type.
- New table `staff_mfa`: `user_id`, `secret_encrypted`, `confirmed_at`, `recovery_codes_hashed`,
  `failed_attempts`, `locked_until`, `updated_at`.

### 6.2 Backend
- `core/staff_permissions.py`: the permission keys with descriptions, and the fixed role → permissions table
  (section 3). Registered in code like features and settings (admin change process).
- `require_staff` replaces `require_super_admin` on the router: any staff role (404 for everyone else).
- `require_permission("logins.password_link")` on each changing action, and on the two content views.
  Field-level check for `PATCH /workspaces/{id}`.
- `GET /admin/me`: the signed-in staff member's role and permissions, for the console to show the right buttons.
- Role picker: `PUT /users/{id}/platform-role` takes one of the roles; Owner-only; rules in section 4.
- S2: issuing a set-password link also queues an email to that customer (uses the email outbox built on 24 Nov).
- Two-step sign-in: login returns "code needed" plus a 5-minute one-time ticket for staff; `POST /auth/mfa/verify`
  finishes the sign-in; setup endpoints `POST /auth/mfa/setup` and `/auth/mfa/confirm`; reset by an Owner.
- Audit rows record the new role names; customer audit logs still show "done by staff".

### 6.3 Staff console (web)
- Buttons and pages a role can't use are hidden, or disabled with "Your role can't do this", using `/admin/me`.
- Logins → a login's page: the role picker lists the four roles with one-line descriptions; Owner-only.
- A "Staff" filter on Logins shows each person's role.
- Sign-in: the 6-digit code step, the first-time setup screen with QR code and recovery codes.
- Customer app: anything that checks `platform_role == "super_admin"` (sending staff to the console after
  sign-in) checks "any staff role" instead.

---

## 7. Tests

- **Every one of the 23 changing actions × every role:** allowed roles succeed, the rest get 403 with the plain
  message. A customer gets 404 everywhere (as today).
- The plan-field check on `PATCH /workspaces/{id}`: Support can rename but not change the plan; Billing the reverse.
- Read-only and Billing can't open customer post content.
- Can't raise or remove your own role; the last Owner can't be removed or demoted.
- Migration: an existing super admin becomes Owner and keeps every action.
- Password link by Support queues the customer email.
- Two-step sign-in: setup, sign-in with a code, wrong codes and the lockout, a recovery code works once,
  Owner reset, a staff login without setup can't reach the console, shorter staff session.
- Browser tests (all six browsers): a Support login sees no plan or settings buttons; the two-step sign-in screens.

---

## 8. Effort

| # | Step | Days |
|---|---|---|
| 1 | Migration, permission registry, `require_staff` / `require_permission`, `/admin/me` | 1 |
| 2 | Apply permissions to all 41 actions, field check, role picker rules, customer email on password link | 1 |
| 3 | Console: hide/disable by permission, role picker, Staff filter | 1 |
| 4 | Tests for roles (backend + browser) | 0.5–1 |
| 5 | Two-step sign-in: backend (setup, verify, recovery codes, lockout, reset, short staff sessions) | 1 |
| 6 | Two-step sign-in: screens and tests | 1 |
| | **Total** | **about 5.5–6 days** |

Roles (steps 1–4) and two-step sign-in (steps 5–6) can ship separately. If only one fits, ship **two-step
sign-in first**: it protects every staff login from a stolen password.

---

## 9. Known limitations (to tell the owner)

- Roles are **fixed** in code. The Owner can't invent new roles or tick custom permissions in the console. That's
  simpler and safer; custom roles can come later if the team grows.
- Two-step sign-in uses an authenticator app. **No SMS codes**: SMS costs money per message and is easier to steal.
- The one-off server command for a locked-out last Owner needs the developer.
- Staff can still read customer post content (Owner and Support) when investigating. Each view is visible in the
  customer's own audit log, as today.
