# AfterHours

**AfterHours** is an autonomous Night Shift code-quality remediation agent built for unattended overnight runs. While engineering teams sleep, AfterHours triages static analysis findings, fixes safe issues in isolated PRs, verifies every change against tests and SonarQube, and leaves a clean Morning Report for human review.

## How AfterHours Works

1. **SonarQube Discovery**: SonarQube Cloud scans the target repository and surfaces open code-quality, bug, and security findings.
2. **Scout (`src/scout/`)**: Fetches open SonarQube issues, selects safe allowlisted rules (`SafeRuleId`), and escalates risky, architectural, or security-sensitive findings (`"escalate"`) instead of touching them.
3. **Fixer (`src/fixer/`)**: Checks out an isolated branch, runs headless **Tirion** to implement the targeted fix, and opens a **Draft PR** via `gh`.
4. **Guardian (`src/guardian/`)**: Verifies the Draft PR by running the project test suite and re-checking SonarQube. Marks the PR **Ready for Review** only if all checks pass; otherwise keeps it as a Draft or records the failure.
5. **Human Review**: Engineers wake up to verified, Ready-for-Review PRs and merge them.
6. **Reporter (`src/report/`)**: Generates a structured **Morning Report** (`MorningReportData`) summarizing PRs opened, PRs marked ready, escalated issues, and failures.
7. **Orchestrator & Omega (`src/orchestrator/`)**: Uses **Omega** (`@future-agi/omega-core`, `@future-agi/omega-sdk`, `@future-agi/omega-memory`) to persist durable state (`NightShiftState`) for crash recovery and 6-hour unattended runs.

## Team Lanes

Each teammate owns an independent folder and feature branch, coordinated through shared contracts in `src/types.ts`:

| Lane | Branch | Folder | Responsibility |
| --- | --- | --- | --- |
| Orchestrator | `feat/orchestrator` | `src/orchestrator/` | Durable Night Shift loop, Omega state persistence, crash recovery |
| Scout | `feat/scout` | `src/scout/` | SonarQube API integration & safe/escalate triage |
| Fixer & Guardian | `feat/fixer` | `src/fixer/`, `src/guardian/` | Headless Tirion execution, Draft PRs, test & SonarQube verification |
| Reporter | `feat/report` | `src/report/` | Run logging & Morning Report generation |

## Prerequisites

- **Node.js** >= 22.18.0
- **Git** and **GitHub CLI (`gh`)** authenticated for target repositories
- **Tirion** CLI installed for headless fix execution and secret scanning
- **Omega** runtime packages (`@future-agi/omega-core`, `@future-agi/omega-sdk`, `@future-agi/omega-memory`)
- **SonarQube Cloud** account, organization, project key, and API token

## Setup & Commands

1. Copy `.env.example` to `.env` and fill in your credentials and target repository settings:

   ```bash
   cp .env.example .env
   ```

2. Install dependencies:

   ```bash
   npm install
   ```

3. Run typechecking, build, tests, and CLI:

   ```bash
   npm run typecheck
   npm run build
   npm test
   npm start
   ```

4. Scan untracked files for secrets before committing:

   ```bash
   tirion secrets scan --untracked
   ```

## AI Tools Used

- **Tirion** is our primary builder for AfterHours—used both interactively to architect/scaffold the project and headlessly by the Fixer lane to implement verified code-quality fixes.
- **Gemini / Claude** were used as planning, debugging, and prompt-writing helpers.
