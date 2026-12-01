# GrihaFinance (गृह Finance) 🏡
### Household Budget, Savings Goals & Government Schemes Financial Planning Platform

[![React](https://img.shields.io/badge/Frontend-React%2018%20%2B%20TypeScript%20%2B%20Vite-61DAFB?logo=react&logoColor=black)](https://react.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Styling-Tailwind%20CSS-38B2AC?logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Express](https://img.shields.io/badge/Backend-Node.js%20%2B%20Express%20%2B%20TypeScript-000000?logo=express&logoColor=white)](https://expressjs.com/)
[![Prisma](https://img.shields.io/badge/ORM-Prisma%20ORM-2D3748?logo=prisma&logoColor=white)](https://www.prisma.io/)
[![PostgreSQL](https://img.shields.io/badge/Database-PostgreSQL%20%2F%20SQLite%20Dual--Mode-336791?logo=postgresql&logoColor=white)](https://www.postgresql.org/)

GrihaFinance is a responsive, touch-friendly household financial management web application crafted with a calm warm-neutral design, deep navy typography, and emerald accents. It equips families to monitor monthly budgets, track savings milestones with projections, explore curated government welfare schemes, and build emergency safety buffers through guided 50/30/20 planning.

---

## 🌟 Core Feature Suite

### 1. Unified Dashboard
- **Monthly Household KPIs**: Displays monthly income, spending, remaining balance, savings rate (%), and active goals progress.
- **Spending by Category (Donut Chart)**: Recharts visualization categorizing household cash outflow.
- **6-Month Cash Flow Trend (Bar Chart)**: Compares historical income vs expenses side by side.
- **Budget Threshold Alerts**: Real-time alerts when categories cross 80% or 100% of their limit.
- **Upcoming Bills (30-day timeline)**: Highlights upcoming utilities, EMIs, and recurring payments with countdown badges.
- **Quick Action Bar**: 1-click shortcuts to Add Expense, Set Savings Goal, Explore Schemes, and Plan Emergency Fund.

### 2. Household Budget & Expense Tracking
- **Category Budgets**: Set spending limits and alert thresholds for Groceries, Housing/Rent, Utilities, Healthcare, Child Education, Transportation, and Discretionary.
- **Visual Budget Progress**: Dynamic green ➔ amber ➔ rose progress bars showing percentage consumed and remaining cushion.
- **Transaction Manager**: Filter by income vs expense, category, and text search with full add, edit, and delete functionality.
- **Recurring Transactions**: Toggle recurring flags for salary, rent, and monthly utilities.

### 3. Savings Goals with Smart Projections
- **Milestone Tracking**: Define goals with target amount, current savings, deadline, and planned monthly contributions.
- **Automated Projections**: Computes whether the household is on track, calculates completion date at current pace, or specifies the exact monthly top-up needed to achieve the deadline.
- **1-Click Contribution Modal**: Deposit savings toward any goal with an optional linked transaction record.

### 4. Government Schemes Directory
- **Searchable & Filterable Catalog**: Curated schemes spanning Housing (PMAY-U), Women & Children (Sukanya Samriddhi Yojana), Healthcare (Ayushman Bharat PM-JAY), Household Savings (PM Surya Ghar Solar), Retirement/Pension (APY, SCSS), and Small Business (PM Mudra).
- **Comprehensive Scheme Details**: Purpose, eligibility criteria checklist, financial benefits, required documents, and direct links to official government portals (`pmay-urban.gov.in`, `pmjay.gov.in`, `pmsuryaghar.gov.in`).
- **Household Scheme Tracker**: Bookmark schemes as *Exploring*, *Applied*, or *Benefiting*, with private family notes.
- **Educational Prototype Transparency**: Clearly labeled educational sample data reminding households to verify final rules with official authorities.

### 5. Financial Planning & Emergency Fund Support
- **Guided 50/30/20 Analysis**: Automatically groups transactions into Needs (50%), Wants (30%), and Savings (20%) to identify budget imbalances.
- **Emergency Safety Buffer Calculator**: Interactive calculator factoring household dependents, income predictability (salaried vs freelancer), and risk level to calculate 3-to-12-month safety cushions.
- **Structured Accumulation Roadmaps**: Offers Accelerated (6-mo), Balanced (12-mo), and Gentle (24-mo) monthly contribution milestones.
- **Pattern-Based Educational Insights**: Automated tips flagging categories nearing limits or excessive discretionary spend.

---

## 🛠 Tech Stack

| Layer | Technologies |
|---|---|
| **Frontend** | React 18, TypeScript, Vite, Tailwind CSS, Lucide React, Recharts |
| **Backend** | Node.js, Express, TypeScript, Zod, JWT (`jsonwebtoken`), `bcryptjs`, CORS |
| **Database & ORM** | Prisma ORM 5 with **PostgreSQL** schema (`schema.postgresql.prisma`) & dual-mode zero-config SQLite (`schema.prisma`) |
| **Tooling** | `concurrently`, `tsx`, Vite build pipeline |

---

## 🚀 Quick Start Guide

### Prerequisites
- Node.js (v18+ or v20+)
- npm or pnpm

### 1. Clone & Install Dependencies
From the repository root:
```bash
# Install backend dependencies
cd backend
npm install

# Setup database (creates schema, runs migrations, seeds demo household data)
npm run db:setup

# Install frontend dependencies
cd ../frontend
npm install
cd ..
```

### 2. Start Development Servers
From the root directory, run both frontend and backend concurrently:
```bash
npm run dev
```

Alternatively, run each service in separate terminal windows:
```bash
# Terminal 1: Backend API (Port 5000)
cd backend
npm run dev

# Terminal 2: Frontend Client (Port 5173)
cd frontend
npm run dev
```

Open your browser at **`http://localhost:5173`**.

---

## 👤 Instant Demo Account

GrihaFinance comes pre-populated with realistic household sample data for zero-friction evaluation:

| Field | Value |
|---|---|
| **Household** | Priya & Rajesh Sharma |
| **Email** | `demo@grihafinance.in` |
| **Password** | `Password@123` |
| **1-Click Access** | Click **"Explore Demo Household"** on the Sign-In modal |

---

## 🗄️ Database Configuration (PostgreSQL vs SQLite)

GrihaFinance features a dual-mode database setup:

### A. Instant Local Mode (Default SQLite)
By default, `backend/.env` points to `DATABASE_URL="file:./dev.db"`. No PostgreSQL server or Docker daemon needs to be installed. Run `npm run db:setup` inside `backend/` and everything is ready.

### B. PostgreSQL Mode (Production or Docker)
1. Ensure your PostgreSQL server is running (or start the included Docker container):
   ```bash
   docker-compose up -d
   ```
2. In `backend/.env`, set your connection URL:
   ```env
   DATABASE_URL="postgresql://postgres:postgrespassword@localhost:5432/grihafinance?schema=public"
   ```
3. Run the database setup script:
   ```bash
   cd backend
   npm run db:setup
   ```
The setup script automatically detects the `postgresql://` protocol, configures Prisma with PostgreSQL, synchronizes the database schema, and seeds realistic data.

---

## 📡 REST API Endpoints Overview

| Method | Endpoint | Description | Auth Required |
|---|---|---|---|
| `POST` | `/api/auth/register` | Register new household account | No |
| `POST` | `/api/auth/login` | Authenticate with email/password | No |
| `POST` | `/api/auth/demo-login` | Instant demo account session | No |
| `GET` | `/api/auth/me` | Fetch active user profile | Yes |
| `GET` | `/api/dashboard` | Aggregated metrics, charts, upcoming bills | Yes |
| `GET` | `/api/transactions` | Query transactions with month/type/category filters | Yes |
| `POST` | `/api/transactions` | Record new income or expense | Yes |
| `PUT` | `/api/transactions/:id` | Update transaction record | Yes |
| `DELETE` | `/api/transactions/:id` | Remove transaction record | Yes |
| `GET` | `/api/transactions/upcoming-bills` | Fetch upcoming recurring bills within 30 days | Yes |
| `GET` | `/api/budgets` | Fetch monthly category limits & alert thresholds | Yes |
| `POST` | `/api/budgets` | Set or update category budget ceiling | Yes |
| `DELETE` | `/api/budgets/:id` | Remove category budget | Yes |
| `GET` | `/api/goals` | List savings goals with completion projections | Yes |
| `POST` | `/api/goals` | Create new savings goal | Yes |
| `POST` | `/api/goals/:id/contribute` | Deposit savings to goal (with optional transaction) | Yes |
| `DELETE` | `/api/goals/:id` | Remove savings goal | Yes |
| `GET` | `/api/schemes` | Search & filter government schemes directory | No |
| `GET` | `/api/schemes/saved` | Fetch bookmarked household schemes | Yes |
| `POST` | `/api/schemes/:id/save` | Bookmark scheme with status and family notes | Yes |
| `DELETE` | `/api/schemes/:id/save` | Remove bookmark | Yes |
| `GET` | `/api/planning/profile` | Fetch household planning parameters | Yes |
| `PUT` | `/api/planning/profile` | Update essential/discretionary expenses & risk | Yes |
| `POST` | `/api/planning/emergency-calculator` | Calculate emergency fund buffer & plans | Yes |
| `GET` | `/api/planning/tips` | 50/30/20 analysis & spending pattern advice | Yes |

---

## 🎨 Design System & Accessibility

- **Color Palette**: Light warm-neutral backdrop (`#FBFBF9`), deep navy typography (`#0F172A`), and emerald accents (`#059669`).
- **Responsive Layout**: Designed for seamless use on smartphones, tablets, and wide monitors.
- **Mobile Navigation**: Bottom-pinned quick navigation bar with floating action button.
- **Typography**: Clean, readable sans-serif type using *Plus Jakarta Sans*.

---

## 📄 License
This application is created for demonstration and educational purposes under the MIT License.
