# SEMS — Smart Education Management System

Modern, full-stack web portal built for **Shaheen Islamic School (শাহীন ইসলামিক স্কুল)** and white-labelable for any educational institution via its built-in **No-Code Admin Panel**.

- **Frontend:** Next.js 14 (App Router), React 18, TypeScript, Tailwind CSS
- **Backend:** Python FastAPI + SQLAlchemy (PostgreSQL & SQLite compatible)
- **Language:** **English (Default)** with instant **বাংলা (Bangla)** toggle persisted in browser
- **Hosting:** Ready for one-project deployment on **Vercel** (`Next.js` + `api/index.py` Python Serverless Function)

---

## 📁 Folder Structure

```text
sems/
├── api/
│   └── index.py                  # Vercel Python Serverless entrypoint (mounts FastAPI)
├── backend/                      # Modular Python FastAPI backend
│   ├── main.py                   # App factory, CORS, auto DB init & seed
│   ├── config.py                 # Env vars (DATABASE_URL, SECRET_KEY, payment mode)
│   ├── database.py               # SQLAlchemy engine (Postgres + SQLite fallback)
│   ├── models.py                 # All database tables
│   ├── schemas.py                # Pydantic request/response schemas
│   ├── auth.py                   # PBKDF2-SHA256 hashing, JWT auth, RBAC, NCTB GPA
│   ├── payments.py               # Pluggable payment adapter (Demo + SSLCommerz hook)
│   ├── seed.py                   # Demo data for Shaheen Islamic School
│   ├── requirements.txt          # Backend dependencies reference
│   └── routes/                   # Clean per-feature API routers
│       ├── auth.py
│       ├── settings.py           # No-Code branding editor
│       ├── classes.py
│       ├── students.py
│       ├── teachers.py
│       ├── attendance.py
│       ├── exams.py
│       ├── fees.py               # Invoices, online payment & digital receipts
│       ├── finance.py            # Income-expense ledger
│       ├── notices.py
│       └── dashboard.py
├── public/
│   ├── images/
│   │   ├── logo.webp             # Institution emblem logo
│   │   └── campus.jpg            # Real campus banner photo
│   └── logo-mark.svg
├── src/
│   ├── app/
│   │   ├── page.tsx              # Composes modular landing sections
│   │   ├── login/page.tsx        # Role Login + 1-Click Demo Cards
│   │   └── dashboard/            # Role-based portal pages
│   ├── components/
│   │   ├── sections/             # Each landing page section separated cleanly
│   │   │   ├── HeroSection.tsx
│   │   │   ├── CampusSection.tsx
│   │   │   ├── FeaturesSection.tsx
│   │   │   ├── ComparisonSection.tsx
│   │   │   ├── ImplementationSection.tsx
│   │   │   └── TeamSection.tsx
│   │   ├── layout/               # Navbar, Footer, Sidebar, Topbar, LanguageToggle
│   │   ├── ui/                   # Badge, Modal, StatCard, PrintReceipt, EmptyState
│   │   ├── charts/               # SimpleCharts
│   │   └── providers/            # AuthContext, LanguageContext, AppProviders
│   └── lib/                      # API client, EN/BN i18n dictionary, types, format
├── requirements.txt              # Root Python deps for Vercel auto-install
├── vercel.json                   # Routes /api/* to FastAPI on Vercel
└── .env.example
```

---

## 🔑 Live Demo Accounts

| Role | Email | Password |
| --- | --- | --- |
| **Principal** | `principal@sems.edu.bd` | `principal123` |
| **No-Code Admin** | `admin@sems.edu.bd` | `admin123` |
| **Class Teacher** | `teacher@sems.edu.bd` | `teacher123` |
| **Student / Parent** | `student@sems.edu.bd` | `student123` |

---

## 💻 Local Development Setup

### 1. Install Prerequisites
Make sure **Node.js LTS (v20+)** and **Python (3.11 or 3.12)** are installed.

### 2. Run Python FastAPI Backend
```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
uvicorn backend.main:app --reload --port 8000
```
- API Docs: `http://127.0.0.1:8000/api/docs`
- Health Check: `http://127.0.0.1:8000/api/health`
- Local SQLite database (`sems.db`) is created and seeded automatically on first run.

### 3. Run Next.js Frontend
In a second terminal:
```powershell
npm install
npm run dev
```
- Open `http://localhost:3000`
- `next.config.mjs` automatically proxies `/api/*` to `http://127.0.0.1:8000/api/*`.

---

## 🚀 Deploy Live to Vercel (Frontend + Python Backend Together)

1. Push this folder to a **GitHub** repository.
2. Go to [vercel.com](https://vercel.com) → **Add New Project** → Import your GitHub repo.
3. Add **Environment Variables** in Vercel:
   - `SECRET_KEY` — any long random secret string.
   - `DATABASE_URL` *(Strongly recommended for permanent storage)* — free PostgreSQL connection string from **Neon** or **Supabase** (e.g. `postgresql://user:pass@host:5432/db?sslmode=require`).
     > Note: If `DATABASE_URL` is omitted, the app still runs cleanly on Vercel using temporary `/tmp/sems.db` demo storage.
   - `PAYMENT_MODE` — `demo` (default sandbox checkout with instant receipts; ready for `sslcommerz` later).
4. Click **Deploy**. Vercel automatically builds the Next.js app and mounts `api/index.py` for all `/api/*` routes via `vercel.json`.

---

## 👨‍💻 Developer Team
- **Md:Sakil Hossion (মোঃ সাকিল হোসাইন)** — Co-Founder & Developer • `01521713748`
- *Northern University Bangladesh*
- **Abdullah Al Noman (আবদুল্লাহ আল নোমান)** — Co-Founder & Developer • `01853648887`
- *Bhawal Badre Alam Govt. College, Gazipur*
