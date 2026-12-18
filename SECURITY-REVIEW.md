# Security Review

**Reviewed:** Phase 1 changes on `vite-update`  
**Date:** 2026-12-17  
**Deployment model:** Static React site hosted with GitHub Pages

## Summary

The Phase 1 code changes introduce no security issue identified by review. The site has no server-side application, API, or database in this repository, which substantially reduces its attack surface. Static delivery does not eliminate browser-side risks: the site still executes bundled JavaScript and loads third-party assets.

One pre-existing dependency concern is relevant to the delivered client: the project pins React Router 6.16.0 and `@remix-run/router` 1.9.0, versions flagged by `npm audit` for redirect-related issues, including an XSS advisory, and a route-matching ReDoS advisory. This app currently declares fixed routes and uses static internal links; no redirect, loader, or action code was found, so review did not establish that the affected behavior is reachable here.

| # | Severity | File | Lines | Vulnerability | Confidence |
|---|----------|------|-------|---------------|------------|
| 1 | 🟠 HIGH | `package.json`, `package-lock.json` | `package.json:10`; `package-lock.json:3316, 14577, 14591` | Existing React Router dependency versions are within audited advisory ranges, including XSS via open redirects and route-matching ReDoS. No reachable exploit path was established in this app's current static routes. | 9/10 |

## Findings and context

- The previous `npm audit --omit=dev` reported 112 dependency findings (6 critical, 37 high, 60 moderate, 9 low). These counts describe the dependency graph, not 112 vulnerabilities in the deployed static files. `react-scripts` is currently declared under `dependencies`, so npm includes much of its build/test toolchain in that audit even though those tools are not shipped in the generated site.
- React Router is a runtime dependency and is bundled for the browser, so its advisory deserves an update even though this app does not currently use the affected redirect APIs. A static client can still have browser-side XSS, redirect, and denial-of-service risks.
- `react-scripts` 5.0.1 / Create React App is deprecated and brings maintenance and build-chain supply-chain risk. This is primarily a development/build environment concern rather than a server vulnerability in the published site.
- `public/index.html` loads Bootstrap, jQuery, and Popper from CDNs with Subresource Integrity attributes. These pinned integrity checks reduce the risk of altered script/style bytes; the external Google Fonts stylesheet is another third-party request. This is pre-existing and was not introduced by Phase 1.
- The repository was made public to enable GitHub Pages. Public visibility is not itself a vulnerability, but it exposes repository source and history. Secret scanning of the full history was not part of this review; if credentials were ever committed, revoke and rotate them rather than only deleting the current copy.

## Recommended minimum follow-up

1. Update `react-router-dom` to a patched React Router v6 release and regenerate the lockfile; avoid a major-version migration unless required.
2. Re-run the production build and test navigation for `/`, `/Mission`, `/Officers`, and `/Scholars`.
3. Re-run `npm audit` and review findings by whether packages ship in the browser bundle versus only the build/test toolchain.
4. Replace Create React App with maintained tooling in the planned modernization phase, then audit the resulting dependency tree.
5. Review the public repository history for accidentally committed secrets; rotate any discovered credentials.

## Review limitations

This review did not perform penetration testing, inspect GitHub Pages account/security settings beyond the deployment configuration, or scan the full Git history for secrets. The audit counts and package advisories reflect the dependency state checked during this review and may change as advisories and package versions change.
