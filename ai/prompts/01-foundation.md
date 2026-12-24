# 1. Framework foundation

Guide time: 20 minutes of building, plus the explanation.
Follow the working agreement in `CLAUDE.md`: plan, wait, build in small steps, explain, check, commit on approval.

## Task

```text
Build Part 1 only: the project skeleton.

- package.json scripts: test, test:smoke, test:api, test:ui, lint, typecheck, report
- strict tsconfig, ESLint with typescript-eslint and eslint-plugin-playwright
- src/config/env.ts: loads .env, then .env.example as fallback; fails with a clear message if a variable is missing
- .env.example with BASE_URL, ADMIN_USERNAME, ADMIN_PASSWORD; .gitignore covers .env, saved auth state and reports
- playwright.config.ts: baseURL from env; projects api, chromium, firefox, mobile-chrome; retries only in CI;
  trace, screenshot and video kept on failure; HTML report; a fixed timezone so calendar tests are predictable
- one @smoke test: the home page loads and shows its main heading

Run lint, typecheck and the smoke test on all three browser projects. Show the output. Commit once I approve.
Then explain each playwright.config.ts setting in one line.
```

## The author must be able to explain

- What a Playwright project is, and why API tests don't run once per browser
- What `baseURL` changes in the tests
- Why retries are on in CI and off locally
- When a trace, screenshot and video are saved
- How a missing environment variable is reported, and why `.env.example` is the fallback

## Hands-on for the author

Break the smoke test on purpose, open the trace, find the failure in it, and undo the change.
