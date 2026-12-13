# Spendly – Personal Expense Tracker (MERN)

Spendly helps students and early-career users see where their money goes. Log in, record expenses, filter them by category or date range, and see a live spending breakdown.

**Problem solved:** small daily expenses are easy to forget, so people can't tell where their money goes. Spendly gives each user a private, searchable log with an instant per-category summary.

## Features
- Register / log in with JWT authentication (passwords hashed with bcrypt)
- Add, edit and delete expenses (title, amount, category, date, note)
- Filter by category and date range
- Summary card: total spent plus a per-category breakdown (MongoDB aggregation)
- Each user can only see and change their own data
- Input validation on client and server, with clear error messages
- Automated API tests (Jest + Supertest + in-memory MongoDB)

## Technologies
MongoDB + Mongoose · Express.js · React 18 (Vite) · Node.js · JWT · bcryptjs · Zod · Helmet · Jest

## Architecture
```
spendly/
├── server/
│   ├── src/
│   │   ├── config/db.js          # Mongo connection
│   │   ├── models/               # User, Expense (Mongoose schemas)
│   │   ├── middleware/           # auth (JWT), validate (Zod), error handling
│   │   ├── controllers/          # request logic + validation schemas
│   │   ├── routes/               # URL → controller mapping
│   │   ├── app.js                # Express app (exported for tests)
│   │   └── server.js             # DB connect + listen
│   └── tests/api.test.js
└── client/
    └── src/
        ├── api.js                # fetch wrapper, token handling
        ├── context/AuthContext   # session state
        ├── pages/                # AuthPage, Dashboard
        └── components/           # ExpenseForm, ExpenseList, Summary
```
Request flow: React → `/api/...` (Vite proxy) → route → `protect` (JWT) → `validate` (Zod) → controller → Mongoose → MongoDB.

### API
| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/register` | Create account, returns JWT |
| POST | `/api/auth/login` | Log in, returns JWT |
| GET | `/api/auth/me` | Current user |
| GET | `/api/expenses?category=&from=&to=` | List own expenses |
| GET | `/api/expenses/summary` | Total + per-category totals (same filters) |
| POST | `/api/expenses` | Create expense |
| PUT | `/api/expenses/:id` | Update expense |
| DELETE | `/api/expenses/:id` | Delete expense |

## Setup
Prerequisites: Node.js 18+, and MongoDB running locally **or** a free MongoDB Atlas connection string.

```bash
git clone <your-repo-url> && cd spendly
npm run install:all
cp server/.env.example server/.env   # then edit MONGODB_URI and JWT_SECRET
```

## Run
Open two terminals:
```bash
npm run dev:server   # API on http://localhost:5000
npm run dev:client   # App on http://localhost:5173
```

## Test
```bash
npm test
```
Tests spin up an in-memory MongoDB, so no database setup is needed.

## Screenshots
![Login page](docs\screenshots\Signup.png)
![Dashboard with expenses and summary](docs\screenshots\Dashboard.png)
![Code0 chat explaining the query](docs\Code0query.png)
![Code0 chat explaining the query explaination](docs\Code0response.png)


## Known limitations
- No pagination yet, so the list loads all matching expenses
- JWT is kept in `localStorage` (simple, but not the most XSS-resistant option; httpOnly cookies would be stronger)
- No password reset or email verification
- No frontend automated tests; the UI was tested manually
- Single currency (₹)



## AI development experience – Code0

I used the Code0 VS Code extension (OpenRouter free model) to understand, extend and test Spendly. I reviewed every suggestion before accepting it and checked the results by running the app and the test suite myself.

## 3–5 specific tasks where i used Code0 during development

### 1. Understanding the request flow
- **Prompt:** "Explain the request flow from Dashboard.jsx through to MongoDB, naming the actual files and functions."
- **How Code0 helped:** My first attempt returned a generic answer because the repository was not indexed. After I committed the project, added it to Code0 and re-asked, it [described the real path: Dashboard.jsx → api.js → routes/expenses.js → protect → validate → controllers/expenses.js → Expense model].
- **What I verified:** I opened each file it named and followed the calls myself. [Note anything it got wrong or missed.]
- **Outcome:** I can explain the full flow, including how JWT auth and per-user filtering keep each user's data private.

### 2. Adding pagination
- **Prompt:** "Add pagination (page, limit) to GET /api/expenses and a Load more button in the dashboard."
- **How Code0 helped:** In Planned mode it produced a plan with tasks, which I approved. It [changed controllers/expenses.js and Dashboard.jsx].
- **What I verified:** I tested it with [Postman/curl and in the browser], including edge cases like [page=0, a huge limit, an empty list]. [Note anything I corrected.]
- **Outcome:** [Commit link]. The list now loads in pages of [N].

### 3. Writing tests
- **Prompt:** "Write tests for the date-range filter and pagination in the existing Jest/Supertest style."
- **How Code0 helped:** The Test Writer agent produced [N] tests in server/tests/api.test.js.
- **What I verified:** I ran `npm test` and confirmed they pass. I then broke the filter on purpose and confirmed a test failed.
- **Outcome:** [Commit link]. The suite now has [N] passing tests.
