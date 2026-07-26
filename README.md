# Forge Recruiting Group — Website

Static HTML/CSS/JS site with one Vercel serverless function (`api/apply.js`) that emails
application submissions. No build step, no framework.

## Structure

```
index.html            homepage
our-story/index.html  "Our Philosophy"
about/index.html       "Who We Are"
how-it-works/index.html
faq/index.html
apply/index.html       application form
privacy/index.html
assets/css/style.css
assets/js/main.js       nav, FAQ accordion, sticky apply bar, form submit
assets/images/          logo + hero background
api/apply.js            serverless function — parses the form and emails it
```

## Local setup

```bash
npm install
```

You'll need the [Vercel CLI](https://vercel.com/docs/cli) to run the serverless
function locally (plain static file servers won't execute `api/apply.js`):

```bash
npm install -g vercel
vercel dev
```

Copy `.env.example` to `.env` and fill in real values before testing the form locally.

## Required environment variables

Set these in Vercel (Project Settings → Environment Variables) — see `.env.example`
for the full list. At minimum:

- `SMTP_USER` — the Gmail address sending the notification (e.g. `hello@forgerecruitinggroup.com`)
- `SMTP_PASS` — a Gmail **App Password** (not the account password) — generate one at
  [myaccount.google.com/apppasswords](https://myaccount.google.com/apppasswords). Requires
  2-Step Verification to be turned on for that account, and on Google Workspace an admin
  may need to allow app passwords org-wide first.
- `NOTIFY_EMAIL` — optional, where application emails should land (defaults to `SMTP_USER`)

## Deploying

1. Push this folder to a new GitHub repository.
2. Go to [vercel.com/new](https://vercel.com/new), import the repo. Framework preset:
   "Other" (no build command needed — it's static files + `/api`).
3. Add the environment variables above under Project Settings → Environment Variables.
4. Deploy. Point your domain (`forgerecruitinggroup.com`) at the Vercel project once
   you've confirmed it looks right.

## Known limits

- Resume uploads are capped at **4MB** (client-side and server-side) — Vercel serverless
  functions have a hard request body ceiling (4.5MB on Hobby/Pro), so this leaves headroom
  for the rest of the form fields.
- The privacy policy in `privacy/index.html` is a starting template, not legal advice —
  have it reviewed before relying on it.
