# CI Interview Guide (React + Vite + GitHub Actions)

## 1. Pipeline shape

```
push / PR to main / manual
        |
   +----+-----------------+
   |                      |
[1 quality]          [2 security]   [2b dependency-review (PR only)]
   |                      |                     |
[3 test]                  |                     |
   |                      |                     |
   +----------+-----------+---------------------+
              |
         [4 build + upload dist]
```

| Job               | Runs when                           | Blocks                 |
| ----------------- | ----------------------------------- | ---------------------- |
| quality           | immediately                         | test, build            |
| security          | immediately (parallel with quality) | build                  |
| dependency-review | PRs only, immediately               | PR merge (if required) |
| test              | after quality (`needs`)             | build                  |
| build             | after quality, security and test    | nothing (final)        |

## 2. Why each stage exists

**Stage 1: Code quality (ESLint, Prettier, tsc).** Cheapest and fastest feedback. Catches unused variables, hook rule violations, type errors and style drift in seconds, before spending minutes on tests. Fail fast, fail cheap.

**Stage 2: Security (`npm audit`, `npm audit signatures`, dependency review).** Most React projects ship hundreds of transitive packages. Audit flags known CVEs; signature verification checks that packages come from the registry untampered; dependency review shows what a PR adds. It is independent of code quality, so it runs in parallel and costs no extra wall-clock time.

**Stage 3: Tests (Vitest + React Testing Library + coverage).** Proves behavior: adding, toggling, removing and filtering tasks. Coverage thresholds in `vite.config.ts` turn "we should test more" into an enforced gate. It needs lint to pass first, because there is no point running tests on code that does not even type-check.

**Stage 4: Build and artifact.** Proves the production bundle compiles (Vite/Rollup can fail where `tsc` and tests pass, for example a bad import path or a missing env var). It needs every other gate, so we never build something broken. The `dist/` upload gives reviewers something inspectable and is the seed of a future CD pipeline ("build once, deploy the same artifact").

## 3. Parallel vs sequential

- **No `needs:` means parallel.** `quality` and `security` start together on separate runners.
- **`needs: [quality]` on test** means test is skipped if quality fails. This saves runner minutes.
- **`needs: [quality, security, test]` on build** means build runs only if all three succeeded. If any is red, build shows as "skipped".
- Trade-off: making test depend on quality saves minutes but delays the signal when both would fail. Removing that `needs` makes the pipeline faster on the happy path at the cost of wasted runs on the failure path.

## 4. Caching, and why it is free-tier friendly

- `actions/setup-node` with `cache: 'npm'` caches the **npm download cache** (`~/.npm`), keyed on a hash of `package-lock.json`. It does not cache `node_modules`.
- `npm ci` still deletes and recreates `node_modules` every run, which is intentional for reproducibility. The cache just avoids re-downloading tarballs.
- Each job has its own runner, so each job restores the cache itself.
- `concurrency` with `cancel-in-progress` kills stale runs when you push again.
- `timeout-minutes` stops a hung job from burning minutes (default is 360).
- `retention-days: 7` keeps artifact storage small.

## 5. How to debug a failed stage

1. **Actions tab, open the failed run.** The graph shows which job is red and which were skipped because of `needs`.
2. **Open the failed job and expand the red step.** Read from the bottom up: the real error is usually the last lines, not the first.
3. **Reproduce locally with the exact same commands.** `npm ci && npm run lint`, `npm run format:check`, `npm run typecheck`, `npm run test:coverage`, `npm run build`. If it passes locally but fails in CI, suspect: Node version mismatch, a missing or out-of-sync `package-lock.json`, case-sensitive file names (Linux vs macOS/Windows), or an env var that exists only on your machine.
4. **Re-run with debug logging.** "Re-run jobs" then tick "Enable debug logging", or set the secret `ACTIONS_STEP_DEBUG=true`.
5. **Download artifacts.** The `coverage-report` artifact (uploaded even on failure via `if: always()`) shows which files are uncovered.
6. **Common stage-specific causes:**

| Stage    | Typical failure                         | Fix                                                                               |
| -------- | --------------------------------------- | --------------------------------------------------------------------------------- |
| quality  | `Code style issues found` (Prettier)    | Run `npm run format` and commit                                                   |
| quality  | `no-unused-vars` / hooks rule           | Remove the variable or fix the dependency array                                   |
| quality  | TS error                                | Fix types, do not add `any` to silence it                                         |
| any      | `npm ci` fails: lockfile out of sync    | Run `npm install` locally and commit `package-lock.json`                          |
| security | `found N high severity vulnerabilities` | `npm audit fix`, bump the package, or use `overrides`; document any accepted risk |
| test     | Coverage threshold not met              | Add tests, do not lower the threshold casually                                    |
| test     | Flaky test (passes locally)             | Await async UI with `findBy*` / `waitFor`, avoid real timers/time                 |
| build    | Module not found                        | Check import path casing (Linux is case-sensitive)                                |
| build    | `if-no-files-found: error`              | Build produced no `dist/`; check the build step output                            |

## 6. Common interview questions and answers

**Q: What is CI and what problem does it solve?**
Every change is automatically built, checked and tested on a clean machine, so integration problems surface within minutes instead of at release time. Here, no PR to `main` can merge if lint, types, tests, audit or build are broken.

**Q: `npm ci` vs `npm install`?**
`npm ci` installs exactly what `package-lock.json` says, deletes `node_modules` first, and fails if the lockfile and `package.json` disagree. It is deterministic and faster in CI. `npm install` can modify the lockfile, so two runs can differ.

**Q: What does `cache: 'npm'` actually cache?**
The global npm cache directory, keyed by the lockfile hash. Not `node_modules`. A changed lockfile means a cache miss and a fresh download, which then repopulates the cache.

**Q: How do you make a pipeline fail fast?**
Put cheap checks (lint, types) first and gate expensive ones behind them with `needs`. Use `concurrency` to cancel superseded runs. Keep default `fail-fast` behavior in matrices.

**Q: Which jobs run in parallel here and why?**
`quality` and `security` are independent (neither needs the other's output), so they run together. `test` waits for `quality`. `build` waits for all three. Independent work in parallel reduces total wall-clock time.

**Q: What does `needs:` do when the upstream job fails?**
The dependent job is skipped. To run anyway you would add `if: always()` or `if: ${{ !cancelled() }}`, which is useful for cleanup or reporting jobs, not for gates.

**Q: Why `permissions: contents: read`?**
Least privilege. `GITHUB_TOKEN` defaults can be broader. If a dependency or action were compromised during CI, it could do far less damage.

**Q: What is the risk of `npm audit` as a gate?**
It can fail on transitive dependencies you cannot fix immediately, and on dev-only tools that never ship. Mitigations: `--omit=dev` to audit only production deps, `overrides` to force patched versions, and a documented, time-boxed exception. Threshold `high` avoids blocking on noisy low/moderate issues.

**Q: Why are action versions pinned (`@v4`) and what is better?**
Tags can be moved. Pinning to a full commit SHA is the strongest protection against a supply-chain attack on an action; `@v4` is a pragmatic compromise. Dependabot can keep either up to date.

**Q: Difference between CI and CD?**
CI integrates and verifies every change (this pipeline). Continuous Delivery keeps the output always releasable, and Continuous Deployment ships it automatically. The uploaded `dist` artifact is the handoff point: a CD job would download that same artifact and deploy it, so what was tested is what ships.

**Q: How do you stop a PR merging when CI fails?**
Settings, Branches (or Rulesets), add a rule for `main`, enable "Require status checks to pass", and select the job names (`1 - Code quality ...`, `3 - Unit and component tests`, etc.). Note that skipped jobs due to `needs` count as not passing for required checks, so require the final jobs too.

**Q: What are artifacts used for, vs cache?**
Cache speeds up future runs (dependencies). Artifacts persist outputs of one run for people or later jobs (`dist`, coverage). Artifacts are per-run and expire per `retention-days`.

**Q: A test passes locally but fails in CI. What do you check?**
Node version, lockfile drift, OS case sensitivity, timezone/locale, timing (async not awaited), environment variables, and test ordering/shared state. Re-run to see if it is flaky, then reproduce with `npm ci` and the same Node version.

**Q: How would you speed this pipeline up?**
Keep npm caching, run independent jobs in parallel, cancel stale runs, avoid installing in jobs that do not need dependencies (like dependency-review), use `--ignore-scripts` where safe, and only run heavy jobs when relevant files change (`paths` filters).

**Q: How would you extend it?**
Add a Node version matrix (20/22), Playwright E2E as a Stage 5, CodeQL scanning (free for public repos), Dependabot, a gitleaks secret scan, Lighthouse CI, and a deploy job (GitHub Pages) gated on `main` and the build artifact.

## 7. Hands-on demo script (practice breaking each gate)

Do each on a branch, open a PR, watch which job fails, then fix it.

1. **Lint gate:** add `const unused = 1;` in `App.tsx`. Quality fails, test/build are skipped.
2. **Format gate:** add messy indentation. `format:check` fails. Fix with `npm run format`.
3. **Type gate:** change `done: false` to `done: 'no'`. `typecheck` fails.
4. **Test gate:** change `Count: {count}` to `Total: {count}`. Tests fail, build is skipped.
5. **Coverage gate:** delete a test file. Coverage threshold fails.
6. **Security gate:** `npm install lodash@4.17.15` (known vulnerable). Audit or dependency review fails.
7. **Build gate:** import a non-existent file. Build (and typecheck) fail.
8. **Cache demo:** run twice, compare "Post/Setup Node" step logs: first run says cache not found, second says cache restored.
