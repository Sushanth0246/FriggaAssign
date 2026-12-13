

## AI development experience – Code0

I used the Code0 VS Code extension (OpenRouter free model) to understand, extend and test Spendly. I reviewed every suggestion before accepting it and checked the results by running the app and the test suite myself.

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
...
