# EdgeFlow — From Code to Cloud

> **One Commit. A World of Possibilities.**

EdgeFlow is an immersive, single-page website that tells the story of how a developer's code travels from a laptop to users around the world: written locally, committed with Git, built by a CI/CD pipeline, deployed to the cloud and protected by HTTPS.

It is also the real thing it describes. The site is built by **GitHub Actions** and hosted on **Microsoft Azure App Service (Free F1 plan, Central India)**. The final section shows live, measured information about the deployment you are looking at.

| | |
|---|---|
| **Live Azure URL** | **https://edgleflow-app-eucegdhuc5ajgpea.centralindia-01.azurewebsites.net** |
| **GitHub repository** | https://github.com/ABHISHEKTPETKAR08/SingleWeb |
| **Workflow** | [`.github/workflows/azure-app-service.yml`](.github/workflows/azure-app-service.yml) |
| **Hosting** | Azure App Service, **Free (F1)** plan, Linux, Node.js 22, Central India: no database, no paid services |

---

## Table of contents

1. [Problem statement](#problem-statement)
2. [Objectives](#objectives)
3. [Why App Service and not Static Web Apps](#why-app-service-and-not-static-web-apps)
4. [Features](#features)
5. [Technology stack](#technology-stack)
6. [Screenshots](#screenshots)
7. [Architecture](#architecture)
8. [Folder structure](#folder-structure)
9. [Local setup](#local-setup)
10. [Azure configuration](#azure-configuration)
11. [GitHub Actions CI/CD](#github-actions-cicd)
12. [Deployment procedure](#deployment-procedure)
13. [HTTPS and SSL/TLS verification](#https-and-ssltls-verification)
14. [Security configuration](#security-configuration)
15. [Performance testing](#performance-testing)
16. [Deployment status](#deployment-status)
17. [Honesty rules used in this project](#honesty-rules-used-in-this-project)

---

## Problem statement

Students and new developers often treat "deploying a website" as one opaque step: upload files somewhere and hope. In reality a modern deployment is a chain of separate pieces: version control, automated builds, hosting, content delivery and transport security. **Cloud Computing Task 1** asks for a responsive single-page application that demonstrates that chain for real, using free cloud hosting, Git-based continuous deployment, automated builds and HTTPS.

## Objectives

- Build a premium, responsive single-page application with six story sections.
- Host it for **free** on Microsoft Azure.
- Deploy automatically from **GitHub** on every push to `main` (CI/CD), with build-and-test checks on pull requests.
- Serve it over **HTTPS** with a Microsoft-managed TLS certificate, and redirect HTTP to HTTPS.
- Ship deployment configuration with SPA fallback, caching and security headers.
- Show **real**, browser-measured security and performance data, and never fabricated metrics.

## Why App Service and not Static Web Apps

The original plan was **Azure Static Web Apps (Free)**. Creating it failed with `RequestDisallowedByAzure`. The **Azure for Students** subscription has a policy that only allows these regions: `uaenorth`, `southeastasia`, `austriaeast`, `koreacentral`, `centralindia`. Static Web Apps can only be created in East Asia, East US 2, Central US, West US 2 and West Europe, and none of those are on the list.

So the project uses **Azure App Service on the Free (F1) plan in Central India**, which the policy allows and which costs nothing. The trade-offs, stated plainly:

| | Static Web Apps Free (planned) | App Service F1 (used) |
|---|---|---|
| Cost | Free | Free |
| Content delivery | Globally distributed static content | **Single region** (Central India), no CDN |
| PR preview environments | Yes | No (no deployment slots on F1): PRs get build + test only |
| Always on | Yes | No: the app sleeps when idle, so the first request after a pause is slower (cold start) |
| Config | `staticwebapp.config.json` | A small dependency-free Node.js server ([`server.mjs`](server.mjs)) applies the same headers, caching and SPA fallback |

The website's "Edge" section still explains CDNs and edge computing, and says honestly that this deployment does not use a CDN.

## Features

### The six sections

| # | Section | What it shows |
|---|---|---|
| 01 | **Hero: Enter the Cloud** | Full-screen hero with a layered SVG luminous 3D-style cloud, orbiting light rings, canvas particles, a mouse-following glow, floating labels, pointer tilt, scroll parallax and a scroll indicator. |
| 02 | **The Beginning: Write Code** | Floating 3D laptop with an editor that types out a React component, then shows a terminal (`npm run dev`, `git commit`), plus floating HTML/CSS/JS/Git symbols with layered parallax. |
| 03 | **The Journey: CI/CD Pipeline** | Six-stage interactive pipeline (Write → Commit → Push → Build → Deploy → Live). On desktop the section is pinned and scroll drives the progress line and active stage; on mobile it becomes a vertical timeline. Stages are clickable and keyboard-navigable (arrow keys). Clearly labelled as an educational illustration. |
| 04 | **The World: Edge Delivery** | Canvas-rendered rotating digital Earth whose continents come from a real (public-domain) Natural Earth land mask, with an origin node, animated delivery arcs, travelling packets and pulsing location markers. Drag to rotate. Explains CDN and edge computing. Labelled as illustrative, not live Azure locations. |
| 05 | **The Protection: HTTPS** | Glowing shield with a lock that closes **only if the page was really loaded over HTTPS**, an animated TLS handshake, and a **live check** of the page protocol, secure context, HTTP version and the security response headers actually returned by the server. |
| 06 | **The Destination: Azure** | Azure App Service branding, deployment architecture, CI/CD explanation, real deployment details (commit SHA, workflow run, branch and build time from GitHub Actions), real HTTPS status, Free-plan facts, **Core Web Vitals measured in your browser**, final CTA and footer. |

### Interaction and motion

Sticky navbar with active-section highlighting, scroll progress bar, smooth scrolling, GSAP ScrollTrigger parallax, word-by-word headline reveals, section entrance transitions, pinned horizontal pipeline, animated globe, magnetic CTA buttons, animated counters driven only by real measurements, and subtle hover states.

### Performance and accessibility

- Animations use `transform`/`opacity`. Canvas loops (particles, globe) **run only while visible** and pause in background tabs. The pointer glow loop stops once it settles.
- The globe (and its land data) is **lazy-loaded** with `React.lazy` when the section approaches.
- Fonts are **self-hosted** (`@fontsource`) with `unicode-range` subsetting, so there are no third-party requests.
- All GSAP tweens/ScrollTriggers live in `gsap.context` + `gsap.matchMedia` and are reverted on unmount. Every listener and observer is cleaned up.
- **`prefers-reduced-motion`** is respected everywhere: no animations run, the code is shown fully typed, and all content stays visible. This was verified by an automated test that found 0 hidden elements.
- Skip link, semantic landmarks, ARIA tabs for the pipeline, visible focus rings, 44px touch targets and a mobile navigation menu.

## Technology stack

| Area | Technology |
|---|---|
| UI | React 19, JavaScript (JSX) |
| Build | Vite 8 |
| Styling | Plain CSS (custom properties, no framework) |
| Animation | GSAP 3 + ScrollTrigger, CSS keyframes, Canvas 2D, SVG |
| Icons | Lucide React |
| Metrics | `web-vitals` (LCP, FCP, CLS, INP, TTFB) + Navigation Timing API |
| Fonts | Space Grotesk (headings), Inter (body), JetBrains Mono (labels), self-hosted via Fontsource |
| Server | [`server.mjs`](server.mjs): Node.js 22 built-ins only, no npm dependencies |
| Hosting | Microsoft Azure App Service, **Free (F1)**, Linux, Central India |
| CI/CD | GitHub Actions + `azure/webapps-deploy@v3` |

Three.js was deliberately **not** used: the cloud is SVG and the globe is a ~200-line Canvas 2D renderer, which keeps the JavaScript small and mobile-friendly.

## Screenshots

### Live Azure deployment

Captured with Playwright (Chromium) from the **live site** on 29 Nov 2026, the version deployed by workflow run #5. All files are in [`evidence/screenshots/`](evidence/screenshots/).

| Hero | Code |
|---|---|
| ![Hero](evidence/screenshots/azure-desktop-01-hero.jpg) | ![Code](evidence/screenshots/azure-desktop-02-code.jpg) |
| **Pipeline** | **Edge** |
| ![Pipeline](evidence/screenshots/azure-desktop-03-pipeline.jpg) | ![Edge](evidence/screenshots/azure-desktop-04-edge.jpg) |
| **HTTPS section** | **Live security check (real headers)** |
| ![Security](evidence/screenshots/azure-desktop-05-security.jpg) | ![Live security check](evidence/screenshots/azure-desktop-06-live-security-check.jpg) |
| **Deployment live (real commit + run)** | **Performance panel** |
| ![Deployment status](evidence/screenshots/azure-desktop-07-deployment-status.jpg) | ![Performance](evidence/screenshots/azure-desktop-08-performance.jpg) |

| Mobile hero | Mobile menu | Mobile deployment |
|---|---|---|
| ![Mobile hero](evidence/screenshots/azure-mobile-01-hero.jpg) | ![Mobile menu](evidence/screenshots/azure-mobile-02-menu.jpg) | ![Mobile deploy](evidence/screenshots/azure-mobile-03-deploy.jpg) |

> These screenshots were taken from a cloud development container whose traffic passes through a TLS-inspecting network proxy. As a result, the in-page "HTTP version" reads HTTP/1.1, and the timing metrics in the performance screenshot (e.g. LCP 5.46 s, TTFB 1.14 s) reflect that container's network path to Central India, not a typical visitor. The real certificate and TLS version were verified directly from the GitHub Actions runner (see [Deployment status](#deployment-status)).

### Local build

`local-*.jpg` files show the same site served locally over plain HTTP: amber lock, "Local build" and "Not available", as expected.

## Architecture

```mermaid
flowchart LR
    Dev["Developer<br/>(Vite dev server)"] -->|git push main| GH["GitHub repository<br/>ABHISHEKTPETKAR08/SingleWeb"]
    GH -->|push / pull_request| GA["GitHub Actions<br/>npm ci · npm run build · smoke test"]
    GA -->|"azure/webapps-deploy@v3<br/>publish profile = repo secret"| AS["Azure App Service<br/>Free F1 · Linux · Central India"]
    AS -->|"node server.mjs<br/>headers · caching · SPA fallback"| TLS["HTTPS<br/>*.azurewebsites.net certificate"]
    TLS --> Users["Users"]
```

```
Developer ──git push──▶ GitHub (main) ──▶ GitHub Actions (build + test) ──▶ Azure App Service F1 (Central India) ──HTTPS──▶ Users
                              │
                     pull request ──▶ build + smoke test only (no deploy)
```

## Folder structure

```
SingleWeb/
├── .github/workflows/azure-app-service.yml   # CI/CD: build, test, deploy, verify live commit
├── server.mjs                                # dependency-free production server for App Service
├── public/                                   # favicon.svg, robots.txt (copied into dist/)
├── src/
│   ├── animations/   gsapConfig.js · scrollAnimations.js · parallax.js
│   ├── components/   Navbar · ScrollProgress · CustomCursor · SectionHeading · Footer · HeroCloud
│   │                 CodeEditor · Globe · SecurityShield · MagneticButton · Counter · MetricCard
│   │                 Particles · SplitWords · Logo · GithubIcon
│   ├── data/         pipelineStages.js · cloudProviders.js · edgeNodes.js · landMask.js
│   ├── hooks/        useScrollProgress · usePerformanceMetrics · useSecurityStatus · useInView · useReducedMotion
│   ├── sections/     HeroSection · CodeSection · PipelineSection · EdgeSection · SecuritySection · DeploymentSection
│   ├── utils/        performance.js · security.js · buildInfo.js
│   └── App.jsx · main.jsx · index.css
├── evidence/                                 # submission screenshots and verification notes
├── index.html · vite.config.js · package.json · README.md
```

## Local setup

**Prerequisites:** Node.js **22.12+** and npm, plus Git.

```bash
git clone https://github.com/ABHISHEKTPETKAR08/SingleWeb.git
cd SingleWeb
npm install
```

| Command | Purpose |
|---|---|
| `npm run dev` | Vite dev server with hot reload at http://localhost:5173 |
| `npm run build` | Optimized production build in `dist/` |
| `npm start` | Serve `dist/` with the production server (`server.mjs`) at http://localhost:8080 |
| `npm run preview` | Vite's own preview server (no security headers) |

`npm run build` also writes `dist/build-info.json`. It contains the commit SHA, branch and workflow run ID taken from GitHub Actions environment variables, all `null` locally. The live site and the workflow's final check both use it to confirm which commit is deployed.

## Azure configuration

| Setting | Value |
|---|---|
| Service | Azure App Service (Web App) |
| Publish | Code |
| Runtime stack | **Node 22 LTS** |
| Operating system | **Linux** |
| Region | **Central India** (allowed by the subscription policy) |
| Pricing plan | **Free F1** |
| Startup | `npm start` → `node server.mjs` (automatic: the deployed `package.json` has a `start` script) |
| HTTPS Only | **On** |
| Deployment | GitHub Actions with a **publish profile** stored as the `AZURE_WEBAPP_PUBLISH_PROFILE` repository secret |

### Free (F1) plan limits (from Microsoft's documentation)

$0 cost · shared compute with **60 CPU minutes per day** · **1 GB** memory · **1 GB** storage · no Always On (cold starts after idle) · no custom domains · no deployment slots · no SLA. Ample for a static site like this.

## GitHub Actions CI/CD

The workflow [`.github/workflows/azure-app-service.yml`](.github/workflows/azure-app-service.yml) runs on:

- `push` to `main` → build, test and **deploy to production**
- `pull_request` targeting `main` → build and test only (F1 has no staging slots for previews)
- `workflow_dispatch` → manual run

**Job `build`:**
1. Checkout, set up Node.js 22 with npm cache.
2. `npm ci`: install exact versions from `package-lock.json`.
3. `npm run build`, then verify `dist/index.html` exists.
4. Assemble the deployment package: `dist/` + `server.mjs` + a minimal `package.json` with no dependencies.
5. **Smoke test** the real server: `/`, a deep SPA route and `/build-info.json` must return 200, a missing asset must return 404, and security headers must be present.
6. Upload the package as a workflow artifact.

**Job `deploy`** (only on `main`):
1. Fail with a clear message if the `AZURE_WEBAPP_PUBLISH_PROFILE` secret is missing.
2. Deploy with the official **`azure/webapps-deploy@v3`** action.
3. **Verify the live site:** poll `<site>/build-info.json` until it reports the commit SHA that was just deployed. This allows for F1 cold starts. If it never matches, the run fails.

The publish profile is only ever read from the encrypted repository secret. It is not in the source code, the README or the frontend bundle.

## Deployment procedure

One-time setup (requires the Azure account owner):

1. **Create the Web App:** Azure Portal → *Create a resource* → *Web App*:
   - Resource group: reuse one or create e.g. `rg-edgeflow`.
   - Name: `edgleflow-app` (must be globally unique; the workflow's `AZURE_WEBAPP_NAME` and `SITE_HOST` must match the app name and its default domain).
   - Publish: **Code**. Runtime stack: **Node 22 LTS**. OS: **Linux**. Region: **Central India**.
   - Pricing plan: create a new Linux plan and select **Free F1**.
   - *Deployment* tab: leave continuous deployment **disabled** (this repo has its own workflow) and set **Basic authentication** to **Enable**, which is required for publish profiles.
   - *Review + create* → *Create*.
2. On the Web App, go to *Settings → Configuration → General settings* and check that **HTTPS Only** is **On**.
3. Go to *Overview* → **Download publish profile**. In GitHub, go to *Settings → Secrets and variables → Actions → New repository secret* and add it with name **`AZURE_WEBAPP_PUBLISH_PROFILE`** and the whole file contents as the value. Delete the downloaded file afterwards.
4. **Re-run** the workflow (or push to `main`). The site appears at `https://<app-name>.azurewebsites.net`.

Every later change is just `git push`.

## HTTPS and SSL/TLS verification

App Service serves every `*.azurewebsites.net` app over HTTPS with a **Microsoft-managed wildcard certificate**. With **HTTPS Only** on, App Service redirects HTTP to HTTPS at its front end. `server.mjs` also redirects any request that arrives with `X-Forwarded-Proto: http`. Checks against the live URL:

```bash
# 1. HTTPS loads and returns 200
curl -sI https://<app>.azurewebsites.net/ | head -n 1
# 2. HTTP is redirected to HTTPS (expect 301 + Location: https://...)
curl -sI http://<app>.azurewebsites.net/ | grep -iE "^HTTP|^location"
# 3. Certificate issuer, subject and validity dates
echo | openssl s_client -connect <app>.azurewebsites.net:443 -servername <app>.azurewebsites.net 2>/dev/null | openssl x509 -noout -issuer -subject -dates
# 4. Security headers
curl -sI https://<app>.azurewebsites.net/ | grep -iE "strict-transport|content-security|x-content-type|x-frame|referrer-policy|permissions-policy"
# 5. SPA fallback on an unknown route (expect 200)
curl -s -o /dev/null -w "%{http_code}\n" https://<app>.azurewebsites.net/any/deep/link
# 6. Which commit is live
curl -s https://<app>.azurewebsites.net/build-info.json
```

Inside the site, Section 05 shows the **actual** page protocol, secure-context status, negotiated HTTP version and the security headers the server really returned. Browsers do **not** expose the certificate chain to JavaScript, so the page says so and points you to the padlock in the address bar instead.

## Security configuration

[`server.mjs`](server.mjs) applies the configuration that `staticwebapp.config.json` would have provided:

- **SPA fallback:** unknown routes without a file extension return `index.html` (200). Missing files with an extension, or under `/assets/`, return a real 404.
- **Caching:** `/assets/*` (content-hashed) → `public, max-age=31536000, immutable`; HTML and `build-info.json` → `no-cache`; other files → 1 hour.
- **Security headers on every response:**
  - `Strict-Transport-Security: max-age=31536000; includeSubDomains`
  - `Content-Security-Policy`: `default-src 'self'`, scripts only from self, self-hosted fonts, `frame-ancestors 'none'`, `object-src 'none'`, `upgrade-insecure-requests`. `style-src` allows `'unsafe-inline'` because GSAP and React set inline styles for animation.
  - `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: strict-origin-when-cross-origin`, a restrictive `Permissions-Policy`, and `Cross-Origin-Opener-Policy: same-origin`.
- **Correct MIME types** for HTML, JS, CSS, JSON, SVG, fonts and images; **brotli/gzip** compression for text.
- **Path-traversal protection** (tested: `/../package.json` and `/%2e%2e/package.json` → 404), only `GET`/`HEAD` allowed (others → 405).
- **HTTP → HTTPS** redirect based on `X-Forwarded-Proto`.
- No API, no database, no authentication.

Configuring HSTS is not the same as verifying the HTTP→HTTPS redirect. The redirect must be tested against the live site with `curl` (see above).

## Performance testing

- **In the page:** Section 06 displays LCP, FCP, CLS, INP and TTFB from the `web-vitals` library, rated against the web.dev thresholds, plus DOMContentLoaded, load time, transferred bytes, resource count and HTTP protocol from the Navigation Timing API. Any metric the browser does not report (e.g. LCP/INP in Safari, INP before you interact) shows **"Not available"** or **"Interact to measure"**.
- **Bundle (measured from `npm run build`):** about 137 KB gzipped for the main JS, about 12 KB gzipped CSS, and a lazily loaded globe chunk of about 3 KB gzipped. Only the needed font subsets download.
- **Layout stability:** a Playwright trace found the pinned pipeline section caused a CLS of **2.03** while scrolling. The glow layer was moved into the section background and the progress dot switched to `transform`, which brought scroll CLS down to **0.007**.
- **Cold starts:** F1 has no Always On, so the first request after the app has been idle can take several seconds. TTFB measured on such a visit will be high, and the page shows the real value.
- **Lighthouse:** run Chrome DevTools → Lighthouse against the live URL for a full audit.

### Local test results (performed)

Automated Playwright and `curl` tests against the local production build:

| Check | Result |
|---|---|
| `npm run build` | ✅ succeeds |
| Viewports 1440×900, 1280×800, 768×1024, 390×844 | ✅ all six sections render |
| Horizontal overflow | ✅ none (`scrollWidth == innerWidth` at all sizes) |
| Console errors/warnings, failed requests, broken images | ✅ none |
| Pipeline stage click + arrow-key navigation | ✅ panel updates (Build → Deployment) |
| Mobile menu opens, navigates and closes | ✅ |
| Reduced motion | ✅ 0 hidden elements; code shown fully typed |
| `server.mjs`: SPA deep route / missing asset / traversal / POST | ✅ 200 / 404 / 404 / 405 |
| `server.mjs`: security headers, cache headers, brotli, HTTP→HTTPS redirect | ✅ all present and correct |
| Live security panel (served via `server.mjs`) | ✅ detects all 6 security headers |
| CLS during full scroll | ✅ 0.007 (after fix) |

## Deployment status

**Live:** https://edgleflow-app-eucegdhuc5ajgpea.centralindia-01.azurewebsites.net

| Item | Value |
|---|---|
| Azure subscription | Azure for Students |
| Resource | Web App `edgleflow-app` (Linux, Node 22 LTS) |
| App Service plan | `ASP-edgeflowapp-bd3a`, **Free (F1)** |
| Region | Central India |
| Deployment | GitHub Actions → `azure/webapps-deploy@v3` (publish profile in the `AZURE_WEBAPP_PUBLISH_PROFILE` secret) |

### Live verification (performed by the workflow against the real site)

From [workflow run #4](https://github.com/ABHISHEKTPETKAR08/SingleWeb/actions/runs/46282573660), 29 Nov 2026:

| Check | Result |
|---|---|
| Live `build-info.json` reports the deployed commit | ✅ matched the run's commit about 30 s after deploy (the first attempts hit the F1 cold start) |
| `GET https://…/` | ✅ 200 |
| `GET http://…/` | ✅ `301 Moved Permanently` → `Location: https://…/` |
| TLS certificate | ✅ `CN=*.azurewebsites.net`, issuer `Microsoft TLS G2 RSA CA OCSP 16`, valid 15 Nov 2026 → 1 Jun 2027, **TLS 1.3**, `Verify return code: 0 (ok)` |
| Security headers | ✅ Strict-Transport-Security, Content-Security-Policy, X-Content-Type-Options, X-Frame-Options, Referrer-Policy, Permissions-Policy |
| SPA fallback `GET /some/deep/link` | ✅ 200 |

### Browser test of the live site (Playwright)

All six sections render · no console errors, failed requests or broken images · no horizontal overflow at desktop or iPhone 13 size · deployment card shows **"Deployment live"** with the commit and GitHub Actions run #5 · lock shows "loaded over HTTPS" · in-page header check finds all 6 security headers · a deep link (`/pipeline/deep/link`) loads and survives a refresh · mobile menu opens, navigates and closes · CLS 0.027 and INP 56 ms (good).

### Automatic deployment test

A README update was pushed to `main` with no manual trigger. Workflow [run #5](https://github.com/ABHISHEKTPETKAR08/SingleWeb/actions/runs/46282745219) started from the `push` event, succeeded, and the live `build-info.json` then reported that same commit. The next push (run #6) did the same. ✅

Every push to `main` re-runs these checks, so each run's log in the **Actions** tab is fresh evidence.

## Honesty rules used in this project

- No invented deployment IDs, build numbers, uptime or performance numbers. Build data comes from GitHub Actions environment variables, and metrics are measured in the visitor's browser.
- Unavailable values render as **"Not available"**.
- The pipeline and globe are labelled as **educational illustrations**. Globe locations are not Azure data-centre locations, and the site states that this deployment uses no CDN.
- The HTTPS lock closes only when the page truly loaded over HTTPS.

---

Built for **Cloud Computing Task 1**. Hosted on Azure App Service (Free F1).
