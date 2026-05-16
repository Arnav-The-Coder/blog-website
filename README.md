# Field Notes — Developer Blog & Portfolio

A working journal documenting practical system design, AI concepts, and structural thinking for real projects.

**Stack:** Next.js 14 (App Router, TypeScript) · MongoDB (Mongoose) · Tailwind CSS · NextAuth (JWT) · TipTap rich-text editor · Framer Motion.

---

## Features

**Admin Command Center** (`/admin`)

- Single-user secure login (NextAuth credentials + bcrypt, JWT sessions).
- In-browser rich-text editor — titles, bold, italic, underline, highlight, headings (H1–H3), lists, blockquotes, inline code, undo/redo. No Markdown files, no terminal.
- MCQ builder — add multiple-choice questions per post with 2–6 options, correct-answer marking, and an optional explanation shown after the reader answers.
- Dashboard with live counts of posts, views, and upvotes.
- **Impact CSV export** (`/api/analytics`) — one click to download views/upvotes per post for application essays / résumés.

**Reader Experience**

- Clean, serif-typography post template — high-end editorial feel, not a template.
- View counter and upvote button — every interaction persists to MongoDB.
- Quiz at the end of posts with Framer Motion **correct/incorrect** animations (spring scale, shake, color transitions).
- Fully responsive across mobile / tablet / desktop.

**Engineering**

- HTML sanitization on save (strips scripts, iframes, on\*= handlers, javascript: URLs).
- View dedupe per visitor per 12h via salted IP+UA hash (no PII stored).
- One upvote per visitor enforced by a unique index.
- Mongoose connection cached across HMR/serverless reloads.
- Middleware protects `/admin/*` (everything except the login page).

---

## Local setup

### 1. Install

```bash
cd dev-blog
npm install
```

### 2. MongoDB Atlas

- Create a free cluster at https://cloud.mongodb.com → **Database → Build**.
- Add a database user with read/write.
- Network Access → allow `0.0.0.0/0` (or just your IP for now).
- Connect → **Drivers** → copy the connection string. Use database name `devblog` (e.g. `mongodb+srv://user:pass@cluster.mongodb.net/devblog?retryWrites=true&w=majority`).

### 3. Environment variables

```bash
cp .env.example .env
```

Then fill in:

| Var                    | What                                                                                                                     |
| ---------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| `MONGODB_URI`          | The Atlas connection string.                                                                                             |
| `NEXTAUTH_SECRET`      | Any 32+ char random string. Generate with `node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"`. |
| `NEXTAUTH_URL`         | `http://localhost:3000` in dev.                                                                                          |
| `ADMIN_EMAIL`          | Your admin email.                                                                                                        |
| `ADMIN_PASSWORD_HASH`  | bcrypt hash of your password — see below.                                                                                |
| `NEXT_PUBLIC_SITE_URL` | Same as `NEXTAUTH_URL` locally.                                                                                          |

### 4. Generate admin password hash

```bash
npm run hash -- yourPlainPassword
```

Copy the printed hash into `ADMIN_PASSWORD_HASH` in `.env`.

### 5. Run

```bash
npm run dev
```

Open http://localhost:3000 → home page (empty state).
Open http://localhost:3000/admin → login → command center.

---

## Deploying to Vercel

1. Push this folder to a GitHub repo.
2. In Vercel, create a new project from that repo.
3. Set these Environment Variables:
   - `MONGODB_URI` — your Atlas URI.
   - `NEXTAUTH_URL` — your production URL.
   - `ADMIN_EMAIL`
   - `ADMIN_PASSWORD_HASH` — run `npm run hash -- yourPassword` locally and paste.
   - `NEXT_PUBLIC_SITE_URL` — same as `NEXTAUTH_URL`.
   - `NEXTAUTH_SECRET` — any 32+ char random value.
4. Deploy and visit `https://<your-url>/admin/login` to sign in.

---

## Folder structure

```
dev-blog/
├── app/
│   ├── (root)
│   │   ├── page.tsx                  # Home — lists published posts
│   │   ├── [slug]/page.tsx           # Public post template
│   │   └── about/page.tsx
│   ├── admin/
│   │   ├── layout.tsx                # Admin shell + top bar
│   │   ├── page.tsx                  # Dashboard
│   │   ├── login/page.tsx
│   │   └── posts/
│   │       ├── PostForm.tsx          # Shared editor form
│   │       ├── new/page.tsx
│   │       └── [id]/page.tsx
│   ├── api/
│   │   ├── auth/[...nextauth]/route.ts
│   │   ├── posts/route.ts            # GET list / POST create
│   │   ├── posts/[id]/route.ts       # GET / PATCH / DELETE
│   │   ├── posts/[id]/view/route.ts  # Increment views (deduped)
│   │   ├── posts/[id]/reaction/route.ts # Toggle upvote
│   │   └── analytics/route.ts        # CSV export (admin only)
│   ├── globals.css
│   ├── layout.tsx
│   └── providers.tsx
├── components/
│   ├── SiteHeader.tsx
│   ├── SiteFooter.tsx
│   ├── Quiz.tsx                      # Animated MCQ component
│   ├── UpvoteButton.tsx
│   ├── ViewPing.tsx
│   └── editor/
│       ├── Editor.tsx                # TipTap rich-text editor
│       └── McqBuilder.tsx
├── lib/
│   ├── mongodb.ts                    # Cached Mongoose connection
│   ├── auth.ts                       # NextAuth config
│   ├── api.ts                        # requireAdmin helper
│   ├── sanitize.ts                   # HTML sanitizer
│   ├── visitor.ts                    # Visitor hash + reading time
│   └── models/
│       ├── Post.ts
│       ├── View.ts
│       └── Reaction.ts
├── scripts/
│   └── hash-password.mjs             # Generates bcrypt hash
├── types/
│   └── next-auth.d.ts
├── middleware.ts                     # Protects /admin/*
├── tailwind.config.ts
├── next.config.mjs
└── tsconfig.json
```

---

## Operating notes

- **First post:** sign in → click **New post** → write → toggle "publish on save" → **Publish**.
- **Drafts:** anything not published is hidden from the public site but visible in `/admin`.
- **Slugs** are generated from the title automatically and de-duplicated.
- **Impact export:** dashboard → "Export impact CSV" downloads a per-post breakdown of views, upvotes, and publish date — useful for application essays and résumés.
- **Adding more admins later:** edit `lib/auth.ts` to accept multiple `ADMIN_EMAIL`s, or migrate to a DB-backed user model.
