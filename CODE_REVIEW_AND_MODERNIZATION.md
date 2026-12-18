# Code Review and Modernization Plan

## Summary

The application is an old React single-page site. At the initial review, it did not build because of an unterminated string in the navbar JSX; Phase 1 fixed that blocker and the production build now succeeds. The project still uses the end-of-life Create React App toolchain and has substantial npm dependency vulnerabilities.

The smallest safe route is:

1. Fix the application syntax and React compatibility issues.
2. Add a small smoke-test suite.
3. Replace Create React App's `react-scripts` with a maintained build tool.
4. Update only the direct application dependencies needed for that migration.
5. Audit again and resolve remaining findings.

## Findings

### 1. Build was blocked by invalid JSX (resolved in Phase 1)

**Location:** `src/components/navbar.js:46`

The original email link had an unterminated JSX string:

```jsx
<Link className="nav-link" to="mailto:info@upssf.org>
```

**Resolution:** Replaced it with a real email anchor:

```jsx
<a className="nav-link" href="mailto:info@upssf.org">
```

The anchor text and destination now both use `info@upssf.org`.

### 2. Create React App is obsolete

**Locations:** `package.json`, `package-lock.json`, `yarn.lock`

The project uses `react-scripts@5.0.1`, whose build stack is inherited from Create React App. The build emits a warning that Create React App is not maintained. It also brings a large number of transitive vulnerabilities.

**Minimum library update:** Replace `react-scripts` rather than attempting to patch the old toolchain indefinitely.

For a small static React application, Vite is the lowest-friction modern replacement:

- Replace `react-scripts` scripts with Vite equivalents.
- Move `public/index.html` entry handling to Vite conventions.
- Remove Create React App-specific service-worker setup.
- Keep React Router and React DOM initially at compatible versions.
- Add Vite and Vitest only when ready to replace the test/build toolchain.

If a less broad migration is preferred, first run `npm audit fix` without `--force` to update compatible lockfile dependencies. Do not run `npm audit fix --force` before the major-tool migration because it can introduce breaking changes.

### 3. React dependencies are on old but usable major lines

The project has:

- React and React DOM 18.2.0
- React Router DOM 6.16.0
- React Intl 6.4.7
- React Scripts 5.0.1
- gh-pages 6.0.0

React 18 is usable, so upgrading directly to React 19 is not required for the minimum working repair. Update React Router only as needed for the migration and Vite compatibility. React Intl is unused by the reviewed source and can be removed unless it is needed for a future implementation.

Before a migration, check the latest stable versions in the chosen environment and use the package manager to update. As of 2026-12-17, current published versions found during this review are Vite 8.4.4 and React Router DOM 7.18.8, but these do not need to be selected wholesale. React 19.3.1 is available, but upgrading React itself is outside the minimum fix.

### 4. Critical and high dependency vulnerabilities

`npm audit --omit=dev` reports:

| Severity | Count |
| --- | ---: |
| Critical | 6 |
| High | 37 |
| Moderate | 60 |
| Low | 9 |

The direct packages implicated by the audit include `react-scripts`, `react-router-dom`, and transitive packages from the old React build stack. Several fix entries can only be resolved by a `react-scripts` major upgrade or removal, rather than direct application code changes.

The largest security improvement will come from removing `react-scripts` and rebuilding dependencies around maintained tooling.

### 5. Existing tests are obsolete or not discoverable

**Location:** `src/App.test.js`

`react-scripts test` reports no tests under the final test configuration. The existing file uses `ReactDOM.render` and `unmountComponentAtNode`, APIs replaced by `createRoot` in React 18.

**Task:** Replace it with a React 18-compatible smoke test using a maintained test runner, or use Vitest and React Testing Library. At minimum, test route rendering and the navbar email link.

### 6. Profile card uses incorrect JSX attributes

**Location:** `src/components/ProfileCard/index.js`

The component uses HTML `class` attributes instead of React's `className`. React may emit warnings, and the card layout may not receive the intended styles.

**Task:** Convert all `class` attributes in this component to `className`.

### 7. HTML has an unmatched closing `div`

**Location:** `public/index.html:54`

The template contains two closing `</div>` elements after the `#root` container while only the root container was opened. Confirmed markup should contain only the closing `div` for `#root`.

**Task:** Remove the unmatched closing element.

### 8. Minor copy and cleanup issues

- `src/pages/Home/index.js:14`: `currenlty` is misspelled.
- `src/components/footer.js:7`: `Foundatation` is misspelled.
- Footer copyright is still dated 2023.
- `src/index.js:5`: `HashRouter` is imported but unused.
- `src/App.js:17-18`: React Router v6 no longer needs the `exact` prop.
- The public page loads Bootstrap, jQuery, Popper, and Bootstrap JavaScript through old CDN scripts. This is unrelated to the build blocker but increases supply-chain and update risk.
- `react-intl` appears unused. Remove it unless localization is planned.
- `serviceWorker.js` is still present but service-worker registration is effectively disabled by `serviceWorker.unregister()`.

## Prioritized Task List

### Phase 1: Restore the build

- [x] Fix the navbar email link JSX in `src/components/navbar.js`.
- [x] Convert `class` attributes to `className` in `src/components/ProfileCard/index.js`.
- [x] Remove the unmatched closing `div` in `public/index.html`.
- [x] Remove the unused `HashRouter` import from `src/index.js`.
- [x] Remove unnecessary `exact` props from routes in `src/App.js`.
- [x] Run `npm run build` and confirm a successful production build.
- [x] Update `README.md` to document GitHub Pages instead of AWS hosting.

### Phase 2: Replace the obsolete build/test stack

- [ ] Replace `react-scripts` with a maintained toolchain such as Vite.
- [ ] Add a maintained test runner and React Testing Library dependencies.
- [ ] Replace `App.test.js` with a React 18-compatible smoke test.
- [ ] Update npm scripts for `dev`, `build`, `test`, and preview.
- [ ] Update deployment commands to match the new build directory.
- [ ] Remove Create React App-only service-worker files or replace them with a deliberate PWA setup.
- [ ] Remove unused `react-intl` if no localization code is present.
- [ ] Remove the old jQuery/Popper/Bootstrap JavaScript CDN dependencies if they are not required; keep or replace Bootstrap CSS with an explicitly managed package.

### Phase 3: Dependency security

- [ ] Run `npm audit` before migration to record the baseline.
- [ ] Run `npm update` or `npm audit fix` for compatible non-major updates.
- [ ] Do not use `npm audit fix --force` without reviewing its dependency changes.
- [ ] Remove `react-scripts` and regenerate the lockfile as part of the toolchain migration.
- [ ] Update `react-router-dom` to a compatible maintained line; React Router v7 requires code/API changes and is not necessary for the minimum repair.
- [ ] Re-run `npm audit --omit=dev`.
- [ ] Resolve all remaining critical and high findings.
- [ ] Decide whether moderate and low findings are actionable by package updates or require documented risk acceptance.

### Phase 4: Final quality checks

- [ ] Run production build.
- [ ] Run tests.
- [ ] Run `npm audit --omit=dev`.
- [ ] Verify `/`, `/Mission`, `/Officers`, and `/Scholars` routes.
- [ ] Verify the email links and navigation links.
- [ ] Verify mobile navbar behavior.
- [ ] Verify officer-card images and layout.
- [ ] Correct stale copy and 2023 copyright text.

## Minimum Library Decision

**Libraries that need to change:** `react-scripts` must be removed or replaced. `react-router-dom` should be kept on a compatible maintained major version during the minimum migration rather than upgrading to React Router v7 unnecessarily.

**Libraries that do not need to change immediately:** React 18 and React DOM 18 can remain for the minimum repair. React Intl can be removed only if unused. React 19 is not required to fix the build or the stated security issues.

**Recommended minimum migration:**

- React 18.2.0 remains in place.
- React DOM 18.2.0 remains in place.
- React Router DOM remains on a maintained v6 release.
- Create React App/`react-scripts` is replaced by Vite.
- Vitest plus React Testing Library replace Create React App testing if tests are desired.
- `gh-pages` remains only if GitHub Pages deployment is still used.

## Acceptance Criteria

The repository is ready for normal development when:

1. `npm run build` succeeds.
2. Tests run and pass.
3. All four routes render in a browser.
4. `react-scripts` is removed.
5. `npm audit --omit=dev` has no critical or high vulnerabilities, or any exception is explicitly documented.
