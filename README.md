# Playwright POM Framework

A TypeScript migration of the supplied Selenium Java + TestNG hybrid POM framework for Automation Exercise. It combines page objects, data-driven tests, test-scoped fixtures, reusable utilities, environment configuration, reporting and Jenkins CI.

## 1. Local setup in VS Code

Prerequisites: Node.js 22 LTS (or newer supported LTS), npm, VS Code, the Microsoft **Playwright Test for VSCode** extension, and network access to the npm registry, browser CDN and test environment.

Open the extracted PlaywrightFramework folder itself in VS Code. In the integrated terminal:

```bash
npm ci
npx playwright install
npm run typecheck
npm run test:public
npm run report
```

Install just Chromium using `npx playwright install chromium` if you only intend to run the default browser. A fresh Linux host may need administrator-provisioned browser libraries via `npx playwright install --with-deps`.

### Configure an authenticated test account

The original Excel data included account credentials. They have deliberately **not** been copied into the source.

Windows PowerShell:

```powershell
Copy-Item .env.example .env
```

Bash:

```bash
cp .env.example .env
```

Edit the new .env with a dedicated, existing test account (never your personal or production account):

```dotenv
BASE_URL=https://automationexercise.com/
HEADLESS=true
WORKERS=2
TEST_EMAIL=your-test-user@example.com
TEST_PASSWORD=your-test-account-password
```

The example values are placeholders. Create a practice account manually if necessary; the migrated signup tests stop at the account information form and do not create accounts. Quote dotenv values containing special characters such as # or spaces. Actual environment variables override .env. If credentials are missing, authenticated cases fail with a clear configuration message; use the public suite to run without them.

## 2. Project structure

```text
PlaywrightFramework/
├── .vscode/                 # VS Code extension recommendation
├── config/
│   └── environment.ts       # Validated environment and credentials
├── fixtures/
│   └── test.fixture.ts       # Test-scoped page objects and credentials
├── pages/
│   ├── home.page.ts
│   ├── login.page.ts
│   └── signup.page.ts
├── test-data/
│   ├── login-data.json      # Sanitized positive/negative data
│   └── signup-data.json     # Three synthetic name rows
├── tests/
│   ├── home.spec.ts
│   ├── login.spec.ts
│   ├── logout.spec.ts
│   └── signup.spec.ts
├── utils/
│   └── test-data.util.ts     # Data access and unique email generator
├── .env.example
├── .gitignore
├── Jenkinsfile
├── package.json
├── package-lock.json
├── playwright.config.ts
├── tsconfig.json
└── README.md
```

Generated at runtime: node_modules/, playwright-report/, test-results/. Do not commit these or .env.

## 3. Test inventory

| ID | Original test | Migrated coverage | Tags |
| --- | --- | --- | --- |
| HOME-01 | HomePageTest | Signup/Login navigation and visible login form | public, smoke, regression |
| LOGIN-01 | LoginPageTest valid row | Successful login and logout link | auth, smoke, regression |
| LOGIN-02 | LoginPageTest invalid row 1 | Invalid login error; no logout link | public, regression |
| LOGIN-03 | LoginPageTest invalid row 2 | Invalid login error; no logout link | public, regression |
| LOGOUT-01 | LogoutTest valid row | Independent login, logout and return to login | auth, smoke, regression |
| SIGNUP-01 | SignUpTest row 1 | Account info form and prefilled name/email | public, regression |
| SIGNUP-02 | SignUpTest row 2 | Same assertions using another synthetic name | public, regression |
| SIGNUP-03 | SignUpTest row 3 | Same assertions using another synthetic name | public, regression |

Eight meaningful cases per browser (six public, two authenticated); 24 instances across Chromium, Firefox and WebKit. The Java logout test returned early for invalid data, so those rows are not registered as tests. The original signup only initiated signup with no assertion; the migrated cases verify the resulting form. Full account registration/deletion is outside the original scope.

## 4. Execution commands

| Command | Purpose |
| --- | --- |
| `npm run test:public` | Six Chromium public cases, no credentials |
| `npm test` | All eight Chromium cases, credentials required |
| `npm run test:smoke` | Three Chromium critical cases, credentials required |
| `npm run test:regression` | Eight Chromium cases, credentials required |
| `npm run test:cross-browser` | All tests across three browsers |
| `npm run test:headed` | Visible Chromium window |
| `npm run test:ui` | Interactive Playwright UI mode |
| `npm run test:debug` | Step-by-step debugging |
| `npm run test:list` | Discover Chromium cases without launching browsers |
| `npm run report` | Open HTML report |

Run a single file or tag:

```bash
npx playwright test tests/login.spec.ts --project=chromium
npx playwright test --project=firefox --grep @public
```

VS Code: after npm installation, open the Testing side panel, select the browser project, and Run/Debug individual tests. Set .env first for authenticated cases. To use Google Chrome or Edge branded browser binaries, define separate Chromium projects with the appropriate installed channel; the supplied default uses Playwright-managed Chromium.

## 5. Selenium-to-Playwright mapping

| Selenium hybrid framework | Playwright equivalent |
| --- | --- |
| Maven pom.xml | package.json + locked npm dependencies |
| TestNG annotations and testng.xml | Playwright Test, test(), tags, projects, CLI |
| DriverFactory + TestBase | Built-in browser/page fixtures and isolated contexts |
| @FindBy + PageFactory | Typed Locator fields (role and data-qa) |
| WaitUtil and JS fallback | Auto-wait, actionability and retrying expect() |
| DataProviderUtil + Apache POI Excel | JSON data and parameterized test loops |
| ConfigReader/properties | environment.ts, .env, CI variables |
| RetryAnalyzer and listeners | Configured retries and built-in reporters |
| ScreenshotUtil | Automatic failure screenshots |
| Extent/Allure | Playwright HTML report + JUnit XML |
| Log4j2 | Runner output and named test.step() entries |
| PopupUtil | No blind click on a generic Close label; investigate actual overlays |

No separate driver manager, explicit browser teardown, handmade sleeps or global mutable driver is required. Isolated contexts keep cases independent. The shared dedicated account is only used for authentication verification. If future tests mutate data, use distinct accounts or serialize them.

## 6. Jenkins configuration (Windows or Linux)

1. Push this folder's contents to a new Git repository, including Jenkinsfile and package-lock.json.
2. Install Jenkins plugins: **Pipeline**, **Git**, **NodeJS**, **JUnit**, **HTML Publisher** and **Credentials Binding**.
3. Under **Manage Jenkins → Tools**, configure a NodeJS installation named **NodeJS-22** (Node 22 LTS). Agents must have target and browser-download access. Provision Linux OS dependencies in advance, or enable INSTALL_OS_DEPS on an authorized agent.
4. For full/smoke/regression runs: add a Jenkins **Username with password** credential. Set username to the test-account email, password to the test-account password, and ID to **playwright-test-account**. Public builds do not require credentials.
5. Choose **New Item → Pipeline**. Select **Pipeline script from SCM → Git**, select your repo/branch and use **Jenkinsfile** as Script Path. Configure Git credentials if necessary. A multibranch Pipeline also works.
6. Save and choose **Build with Parameters** once Jenkins discovers the parameters (an initial build may be necessary). Default: public suite, Chromium, headless, one worker.
7. Select SUITE=all for all eight tests; BROWSER=all executes the selected suite on all three browsers. Set BASE_URL and WORKERS as appropriate.

Pipeline stages:
Checkout → Install Dependencies (npm ci) → Type Check → Install Browsers → Execute Tests

Jenkins preserves Playwright's nonzero failure exit code. The post section publishes JUnit results, the Playwright HTML report and failure artifacts even when tests fail. If Jenkins security policy prevents interactive HTML rendering, download the archived playwright-report directory and use `npx playwright show-report playwright-report` locally rather than weakening Jenkins security.

## 7. Reporting and security

- HTML: playwright-report/index.html
- JUnit: test-results/junit.xml
- Screenshots and eligible traces: test-results/artifacts/
- CI retries once and defaults to one worker; local defaults to two workers and no retries.
- Login and logout files disable traces to avoid capturing actual passwords. Screenshots and diagnostic errors may still expose account-related information; limit Jenkins report/artifact visibility to authorized QA staff and use non-sensitive test accounts. Test code does not print passwords.
- Registration emails are generated per test/retry using UUIDs and a reserved example.invalid domain.
- The public practice site may display third-party advertisements or overlays. Investigate screenshots if blocked, and add an explicit scoped dismissal only for the actual overlay; avoid forced clicks or catch-all exceptions.
- Optional Jenkins email notifications can be configured by the team via Email Extension; no personal email address is hardcoded.

## 8. Adding a test

Add page objects with typed locators in pages/, expose them as fixtures, put safe data in test-data/, and write tests under tests/. Use web-first assertions rather than sleeps.

```typescript
import { test, expect } from '../fixtures/test.fixture';

test('HOME-02 | Signup link visible', { tag: ['@public'] }, async ({ homePage }) => {
  await homePage.navigate();
  await expect(homePage.signupLoginLink).toBeVisible();
});
```

## References

- https://playwright.dev/docs/ci
- https://playwright.dev/docs/test-reporters
- https://playwright.dev/docs/pom
- https://www.jenkins.io/doc/book/pipeline/
