# OrangeHRM Playwright Automation Framework

End-to-end tests for the employee lifecycle on the
[OrangeHRM demo](https://opensource-demo.orangehrmlive.com/web/index.php/auth/login),
written in Playwright and TypeScript.

## Repository contents (assessment deliverables)

| Deliverable | Location |
|---|---|
| Source code | `src/`, `tests/`, `config/`, `playwright.config.ts` |
| Test reports (latest run) | `reports/html-report/index.html`, `reports/junit/results.xml`, `reports/json/results.json` |
| Build artifacts | `dist/` (compiled JavaScript + source maps), `artifacts/build-artifacts.tar.gz` (dist + reports bundle) |
| CI pipeline | `.github/workflows/playwright.yml` (runs the suite and uploads reports/artifacts on every push) |
| Documentation | this `README.md` |

**Latest run:** 18 tests, 18 passed, 0 failed, 0 flaky (Chromium, `qa` environment, about 2.3 min).
To view the committed HTML report, clone the repo and run `npm run report`, or open
`reports/html-report/index.html` in a browser.

## Setup instructions

**Prerequisites**

- Node.js 18 or later (developed on Node 22), with npm
- Git
- Internet access to `https://opensource-demo.orangehrmlive.com`

**Install**

```bash
git clone https://github.com/Akshayraj95/Playwright-assessment-.git
cd Playwright-assessment-
npm ci                              # or: npm install
npx playwright install chromium     # add --with-deps on Linux
```

**Configure (optional).** The `qa` environment works as-is: it uses the public demo credentials
(`Admin` / `admin123`) in `config/env/.env.qa`. To target another environment, see
[Environment configuration](#environment-configuration).

## Execution steps

```bash
npm test                 # 1. run the full suite (default "qa" environment)
npm run report           # 2. open the HTML report (reports/html-report)
npm run build            # 3. typecheck + compile to dist/
npm run package:reports  # 4. bundle dist/ + reports/ into artifacts/build-artifacts.tar.gz
```

Other ways to run:

```bash
npm run test:smoke       # critical path only (@smoke)
npm run test:staging     # staging environment
npm run test:headed      # watch the browser
npx playwright test tests/employee/employee-lifecycle.spec.ts   # a single spec
```

**In CI:** every push to `main` and every pull request triggers the GitHub Actions workflow. It
installs dependencies, builds, runs the tests, then uploads `test-reports-*`, `build-artifacts`
and (on failure) `test-results-*` (screenshots, videos, traces) as downloadable artifacts on the
run page. You can also start it from **Actions → Playwright Tests → Run workflow**, choosing
`qa` or `staging`.

## What is covered (Part 1)

| Area | Where | What is checked |
|---|---|---|
| Authentication | `tests/auth/login.spec.ts` | Valid login, invalid password, unknown user, empty fields, logout invalidates the session, protected pages redirect to login |
| Employee creation | `employee-lifecycle.spec.ts` | Admin adds an employee with login details; the employee appears in the PIM list and on Personal Details |
| Role-based validation | `employee-lifecycle.spec.ts`, `login.spec.ts` | The new system user has the **ESS** role; the ESS user sees only self-service modules (no Admin, PIM, Recruitment, Maintenance) and their own record under My Info; after promotion to **Admin** the same user sees Admin and PIM; the built-in admin sees every admin module |
| Employee update | `employee-lifecycle.spec.ts` | Middle/last name, Other Id, driver's license, nationality and marital status are updated, checked after a reload and in the PIM list |
| Employee deletion | `employee-lifecycle.spec.ts` | The employee is deleted, a search returns "No Records Found", and the deleted employee's login is rejected |

The lifecycle spec is a **serial** suite: each step builds on the previous one, so if a step fails the
rest are skipped, and a retry reruns the whole chain with fresh data. An `afterAll` hook deletes the
employee through the REST API, so a failed run leaves no data behind on the shared demo site.

## Key design decisions

| Decision | Why |
|---|---|
| **Playwright + TypeScript** | Auto-waiting, built-in parallelism, trace viewer and multi-reporter support. Static types catch broken page-object contracts at compile time (`npm run typecheck`). |
| **Page Object Model + shared components** | Selectors live in one place, so a UI change means one edit. Specs read as business steps. `SideMenu`/`TopBar` are components because every page has them. |
| **Custom fixtures for page objects** | Tests declare what they need (`{ addEmployeePage }`) instead of constructing objects. This removes boilerplate and keeps setup consistent. |
| **Log in once with `storageState`** | A `setup` project authenticates the admin once and saves the session. This cuts runtime and avoids hammering the login page. Logged-out tests opt out explicitly. |
| **Serial lifecycle suite** | Create → verify → role checks → update → promote → delete is one business flow, and each step depends on the previous one. Running it serially keeps it readable and honest; independent auth tests still run in parallel. |
| **API cleanup in `afterAll`** | The demo site is shared. Deleting through the REST API means a failed run never leaves orphaned employees or users behind. |
| **Unique generated test data** | `DataFactory` timestamps every name, ID and username, so parallel workers, retries and other demo users never collide. |
| **No hard-coded waits** | Tests wait for the specific API response or loader, never a fixed delay. This is the main defence against flakiness on a slow public site. |
| **Environment files + env-var override** | `TEST_ENV` picks `config/env/.env.<name>`; CI secrets override the file. The same code runs against qa or staging, and fails fast on a missing or unknown config. |
| **Tags in test titles** | `@smoke`, `@regression`, `@rbac` and others let CI choose a test subset without changing code. |
| **Evidence kept only on failure** | Screenshots, video and trace are kept only for failing tests, so passing runs stay small and failures are fully debuggable. |
| **Committed reports and `dist/`** | The assessment asks for test reports and build artifacts in the repository. CI also publishes fresh copies on every run. |

## Framework design (Part 2)

```
├── config/
│   ├── env/                 .env.qa, .env.staging, .env.example
│   └── env.config.ts        loads .env.<TEST_ENV>, typed + validated config
├── src/
│   ├── pages/               Page Object Model
│   │   ├── BasePage.ts      navigation + helpers for OrangeHRM widgets
│   │   ├── components/      SideMenu, TopBar (shared across pages)
│   │   ├── LoginPage.ts, DashboardPage.ts
│   │   ├── pim/             EmployeeListPage, AddEmployeePage, PersonalDetailsPage
│   │   └── admin/           UserManagementPage, EditUserPage
│   ├── fixtures/            test.fixtures.ts: page objects injected into tests
│   ├── data/                constants.ts: tags, routes, messages, role → menu map
│   └── utils/               dataFactory, apiClient (REST cleanup), logger
├── tests/
│   ├── setup/auth.setup.ts  logs in once, saves admin session to .auth/
│   ├── auth/
│   └── employee/
├── reports/                 HTML / JUnit / JSON reports of the latest run
├── dist/                    compiled output of `npm run build`
├── artifacts/               build-artifacts.tar.gz (`npm run package:reports`)
├── scripts/                 package-artifacts.js
├── .github/workflows/       CI pipeline
├── playwright.config.ts
└── tsconfig.json, tsconfig.build.json
```

- **Page Object Model.** Specs never touch selectors. `BasePage` holds the helpers for OrangeHRM's
  custom widgets (`inputByLabel`, `selectByLabel`, `expectToast`, `waitForLoaders`), so page classes
  stay short. Shared UI (side menu, top bar) are components, not duplicated per page.
- **Fixtures.** `src/fixtures/test.fixtures.ts` extends Playwright's `test` so every spec receives
  ready-made page objects (`async ({ addEmployeePage }) => …`). A new page is one line there.
- **Authentication once.** The `setup` project logs in as admin and saves the session; the test
  project depends on it, so tests start authenticated. Specs that need a logged-out browser use
  `test.use({ storageState: LOGGED_OUT })`.
- **Unique test data.** `DataFactory` generates unique names, employee IDs, usernames and passwords,
  so parallel runs and other users of the demo site never collide.
- **No fixed waits.** Searches wait for the matching API response; forms wait for their loaders
  and data before editing.
- **Path aliases** (`@pages/*`, `@utils/*`, `@config/*` …) keep imports stable as the tree grows.

## Environment configuration

The environment is chosen with `TEST_ENV` (default `qa`) and read from `config/env/.env.<TEST_ENV>`.
Variables already set in the shell or CI override the file, so secrets never need to be committed.

| Variable | Purpose |
|---|---|
| `BASE_URL` | Application root (`…/web/index.php/`) |
| `ADMIN_USERNAME`, `ADMIN_PASSWORD` | Admin credentials |
| `HEADLESS`, `SLOW_MO` | Browser mode |
| `WORKERS`, `RETRIES` | Parallelism and retries |
| `TEST_TIMEOUT`, `EXPECT_TIMEOUT`, `ACTION_TIMEOUT`, `NAVIGATION_TIMEOUT` | Timeouts (ms) |

```bash
npm run test:qa
npm run test:staging
npx cross-env TEST_ENV=staging ADMIN_PASSWORD=*** playwright test   # override from CI
```

To add an environment, copy `config/env/.env.example` to `config/env/.env.<name>`. An unknown
`TEST_ENV` fails fast and lists the available ones.

## Reporting and observability (Part 3)

| Output | Location |
|---|---|
| HTML report (with environment metadata) | `reports/html-report/` (`npm run report`) |
| JUnit XML for CI | `reports/junit/results.xml` |
| JSON results | `reports/json/results.json` |
| Screenshot, video, trace on failure | `test-results/`, attached to the HTML report |

Screenshots (`only-on-failure`), videos and traces (`retain-on-failure`) are kept only for failing
tests. Open a trace with `npx playwright show-trace test-results/<test>/trace.zip`.

## Tagging strategy

Every test has a suite-level tag and one or more feature tags:

| Tag | Meaning |
|---|---|
| `@smoke` | Critical path; run on every deploy |
| `@regression` | Full coverage |
| `@e2e` | Multi-step end-to-end flow |
| `@auth`, `@employee`, `@rbac` | Feature area |
| `@negative` | Negative / error-path checks |

```bash
npm run test:smoke                                  # --grep @smoke
npm run test:rbac                                   # --grep @rbac
npx playwright test --grep "@auth" --grep-invert "@negative"
```

Because the lifecycle suite is serial, filtering it by tag runs only the matching steps; run it by
file or with `@employee` to get the whole chain.

## Useful commands

| Command | Description |
|---|---|
| `npm test` | All tests |
| `npm run test:headed` | Watch the browser |
| `npm run test:debug` | Step through with the Playwright Inspector |
| `npm run typecheck` | TypeScript check |
| `npm run build` | Compile to `dist/` |
| `npm run package:reports` | Bundle `dist/` + `reports/` into `artifacts/` |
| `npx playwright test tests/employee` | One folder |
