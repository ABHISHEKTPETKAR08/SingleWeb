# EdgeFlow — From Code to Cloud

> **One Commit. A World of Possibilities.**

EdgeFlow is an immersive, single-page website that tells the story of how a developer's code travels from a laptop to users all over the world: written locally, committed with Git, built by a CI/CD pipeline, deployed to the cloud, delivered from a global network and protected by HTTPS.

It is also the real thing it describes. The site is built by **GitHub Actions** and hosted on **Microsoft Azure Static Web Apps (Free plan)**, and the final section shows live, measured information about the deployment you are looking at.

| | |
|---|---|
| **Live Azure URL** | _Pending: added after the Azure Static Web App is created (see [Deployment status](#deployment-status))_ |
| **GitHub repository** | https://github.com/ABHISHEKTPETKAR08/SingleWeb |
| **Workflow** | [`.github/workflows/azure-static-web-apps.yml`](.github/workflows/azure-static-web-apps.yml) |
| **Hosting** | Azure Static Web Apps, **Free** plan, no API, no backend |

---

## Table of contents

1. [Problem statement](#problem-statement)
2. [Objectives](#objectives)
3. [Features](#features)
4. [Technology stack](#technology-stack)
5. [Screenshots](#screenshots)
6. [Architecture](#architecture)
7. [Folder structure](#folder-structure)
8. [Local setup](#local-setup)
9. [Azure Static Web Apps configuration](#azure-static-web-apps-configuration)
10. [GitHub Actions CI/CD](#github-actions-cicd)
11. [Deployment procedure](#deployment-procedure)
12. [HTTPS and SSL/TLS verification](#https-and-ssltls-verification)
13. [Security configuration](#security-configuration)
14. [Performance testing](#performance-testing)
15. [Deployment status](#deployment-status)
16. [Honesty rules used in this project](#honesty-rules-used-in-this-project)

---

## Problem statement

Students and new developers often treat "deploying a website" as one opaque step: upload files somewhere and hope. In reality a modern deployment is a chain of separate pieces: version control, automated builds, hosting, content distribution and transport security. **Cloud Computing Task 1** asks for a responsive single-page application that demonstrates that chain for real, using free cloud hosting with edge delivery, Git-based continuous deployment, automated builds and HTTPS.

## Objectives

- Build a premium, responsive single-page application with six story sections.
- Host it for free on **Azure Static Web Apps (Free plan)**.
- Deploy automatically from **GitHub** on every push to `main` (CI/CD), with preview environments for pull requests.
- Serve it over **HTTPS** with a free, automatically managed TLS certificate.
- Ship a deployment configuration (`staticwebapp.config.json`) with SPA fallback, caching and security headers.
- Show **real**, browser-measured security and performance data, and never fabricated metrics.

## Features

### The six sections

| # | Section | What it shows |
|---|---|---|
| 01 | **Hero: Enter the Cloud** | Full-screen hero with a layered SVG luminous 3D-style cloud, orbiting light rings, canvas particles, a mouse-following glow, floating labels, pointer tilt, scroll parallax and a scroll indicator. |
| 02 | **The Beginning: Write Code** | Floating 3D laptop with an editor that types out a React component, then shows a terminal (`npm run dev`, `git commit`), plus floating HTML/CSS/JS/Git symbols with layered parallax. |
| 03 | **The Journey: CI/CD Pipeline** | Six-stage interactive pipeline (Write → Commit → Push → Build → Deploy → Live). On desktop the section is pinned and scroll drives the progress line and active stage; on mobile it becomes a vertical timeline. Stages are clickable and keyboard-navigable (arrow keys). Clearly labelled as an educational illustration. |
| 04 | **The World: Edge Delivery** | Canvas-rendered rotating digital Earth whose continents come from a real (public-domain) Natural Earth land mask, with an origin node, animated delivery arcs, travelling packets and pulsing location markers. Drag to rotate. Explains CDN and edge computing. Labelled as illustrative, not live Azure locations. |
| 05 | **The Protection: HTTPS** | Glowing shield with a lock that closes **only if the page was really loaded over HTTPS**, an animated TLS handshake, and a **live check** of the page protocol, secure context, HTTP version and the security response headers actually returned by the server. |
| 06 | **The Destination: Azure** | Azure Static Web Apps branding, deployment architecture, CI/CD explanation, real deployment details (commit SHA, workflow run, branch and build time from GitHub Actions), real HTTPS status, Free-plan facts, **Core Web Vitals measured in your browser**, final CTA and footer. |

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
| Hosting | Microsoft Azure Static Web Apps, **Free** plan |
| CI/CD | GitHub Actions + `Azure/static-web-apps-deploy@v1` |

Three.js was deliberately **not** used: the cloud is SVG and the globe is a ~200-line Canvas 2D renderer, which keeps the JavaScript small and mobile-friendly.

## Screenshots

> The screenshots below were captured from the **local production build** (`vite preview`, plain HTTP on localhost) with Playwright. That is why the lock is amber and the deployment card says "Local build" with "Not available": the site reports the truth about where it is running. Screenshots of the live Azure deployment belong in [`evidence/`](evidence/) once it is deployed.

| Hero | Code |
|---|---|
| ![Hero](evidence/screenshots/local-desktop-01-hero.jpg) | ![Code](evidence/screenshots/local-desktop-02-code.jpg) |
| **Pipeline** | **Edge** |
| ![Pipeline](evidence/screenshots/local-desktop-03-pipeline.jpg) | ![Edge](evidence/screenshots/local-desktop-04-edge.jpg) |
| **HTTPS** | **Azure deployment** |
| ![Security](evidence/screenshots/local-desktop-05-security.jpg) | ![Deployment](evidence/screenshots/local-desktop-06-deploy.jpg) |

| Performance panel | Mobile hero | Mobile pipeline |
|---|---|---|
| ![Performance](evidence/screenshots/local-desktop-07-performance.jpg) | ![Mobile hero](evidence/screenshots/local-mobile-01-hero.jpg) | ![Mobile pipeline](evidence/screenshots/local-mobile-02-pipeline.jpg) |

## Architecture

```mermaid
flowchart LR
    Dev["Developer<br/>(VS Code + Vite dev server)"] -->|git push main| GH["GitHub repository<br/>ABHISHEKTPETKAR08/SingleWeb"]
    GH -->|push / pull_request| GA["GitHub Actions<br/>npm ci, npm run build"]
    GA -->|"Azure/static-web-apps-deploy@v1<br/>token = repo secret"| SWA["Azure Static Web Apps<br/>(Free plan)"]
    SWA --> CDN["Globally distributed<br/>static content"]
    CDN -->|"HTTPS (free managed TLS cert)"| Users["Users worldwide"]
```

```
Developer ──git push──▶ GitHub (main) ──▶ GitHub Actions ──▶ Azure Static Web Apps (Free) ──▶ global static content ──HTTPS──▶ Users
                                  │                │
                         pull request ──▶ preview environment (temporary URL, closed with the PR)
```

## Folder structure

```
SingleWeb/
├── .github/workflows/azure-static-web-apps.yml   # CI/CD: build + deploy to Azure SWA
├── public/
│   ├── staticwebapp.config.json                  # SPA fallback, headers, caching, MIME types
│   ├── favicon.svg
│   └── robots.txt
├── src/
│   ├── animations/   gsapConfig.js · scrollAnimations.js · parallax.js
│   ├── components/   Navbar · ScrollProgress · CustomCursor · SectionHeading · Footer · HeroCloud
│   │                 CodeEditor · Globe · SecurityShield · MagneticButton · Counter · MetricCard
│   │                 Particles · SplitWords · Logo · GithubIcon
│   ├── data/         pipelineStages.js · cloudProviders.js · edgeNodes.js · landMask.js
│   ├── hooks/        useScrollProgress · usePerformanceMetrics · useSecurityStatus · useInView · useReducedMotion
│   ├── sections/     HeroSection · CodeSection · PipelineSection · EdgeSection · SecuritySection · DeploymentSection
│   ├── utils/        performance.js · security.js · buildInfo.js
│   ├── App.jsx · main.jsx · index.css
├── evidence/         # submission screenshots and verification notes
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
| `npm run dev` | Start the Vite dev server with hot reload at http://localhost:5173 |
| `npm run build` | Create the optimized production build in `dist/` |
| `npm run preview` | Serve the production build locally at http://localhost:4173 |

The production build writes `dist/index.html`, hashed assets in `dist/assets/`, `dist/staticwebapp.config.json` (copied from `public/`) and `dist/build-info.json`. That last file contains the commit SHA and workflow run ID taken from GitHub Actions environment variables, all `null` locally. It is how the live site and anyone with `curl` can check which commit is deployed.

## Azure Static Web Apps configuration

| Setting | Value |
|---|---|
| Service | Azure Static Web Apps |
| Hosting plan | **Free** |
| Deployment source | GitHub (via the workflow in this repo, using a deployment token) |
| Production branch | `main` |
| Build preset | React / Vite (custom) |
| `app_location` | `/` |
| `api_location` | `""` (no API) |
| `output_location` | `dist` |
| Suggested region | **East Asia** (closest available Static Web Apps region to India; static content itself is served globally) |

### Free plan facts (from Microsoft's documentation)

Free SSL certificates, 2 custom domains per app, 100 GB bandwidth per month per subscription, 250 MB max app size, and 3 pre-production (pull request) environments per app. The Free plan has no SLA and **does not** include the Azure Front Door enterprise-grade edge (a Standard-plan add-on), which this project does not use.

## GitHub Actions CI/CD

The workflow [`.github/workflows/azure-static-web-apps.yml`](.github/workflows/azure-static-web-apps.yml) runs on:

- `push` to `main` → **production** deployment
- `pull_request` (opened/synchronize/reopened) targeting `main` → **preview** deployment with its own temporary URL
- `pull_request` closed → the preview environment is **removed**
- `workflow_dispatch` → manual re-run

Steps of the `build_and_deploy` job:

1. **Checkout** the repository.
2. **Set up Node.js 22** with npm caching.
3. **`npm ci`**: install exact versions from `package-lock.json`.
4. **Build check**: `npm run build`, then verify that `dist/index.html` and `dist/staticwebapp.config.json` exist. Failures produce clear `::error::` annotations.
5. **Token check**: fails with an explicit message if the `AZURE_STATIC_WEB_APPS_API_TOKEN` secret is missing, instead of an obscure upload error.
6. **Deploy** with the official `Azure/static-web-apps-deploy@v1` action (`app_location: "/"`, `api_location: ""`, `output_location: "dist"`).
7. **Summary**: commit, event, deploy outcome and site URL are written to the run's job summary.

The deployment token is only ever read from the encrypted repository secret **`AZURE_STATIC_WEB_APPS_API_TOKEN`**. It is not in the source code, the README or the frontend bundle.

## Deployment procedure

One-time setup (requires the Azure account owner):

1. **Create the Static Web App** (Azure Portal → *Create a resource* → *Static Web App*):
   - Subscription: your subscription. Resource group: reuse an existing one or create e.g. `rg-edgeflow`.
   - Name: e.g. `edgeflow`. Plan type: **Free**. Region: **East Asia**.
   - Deployment source: **Other**. Choosing "GitHub" here would make Azure commit a *second* workflow file; this repo already has one.

   Or with the Azure CLI:
   ```bash
   az login
   az account show --query "{name:name, id:id}" -o table
   az group create --name rg-edgeflow --location eastasia
   az staticwebapp create --name edgeflow --resource-group rg-edgeflow --location eastasia --sku Free
   az staticwebapp show --name edgeflow --resource-group rg-edgeflow --query "{host:defaultHostname, sku:sku.name}" -o table
   ```
2. **Copy the deployment token**: Portal → the Static Web App → *Overview* → *Manage deployment token*. With the CLI, pipe it directly into GitHub without printing it:
   ```bash
   az staticwebapp secrets list --name edgeflow --resource-group rg-edgeflow --query "properties.apiKey" -o tsv \
     | gh secret set AZURE_STATIC_WEB_APPS_API_TOKEN --repo ABHISHEKTPETKAR08/SingleWeb
   ```
   Or paste it in GitHub: *Settings → Secrets and variables → Actions → New repository secret*, name `AZURE_STATIC_WEB_APPS_API_TOKEN`.
3. **Push to `main`** (or re-run the workflow). GitHub Actions builds and deploys. The site appears at `https://<generated-name>.azurestaticapps.net`.

Every later change is just `git push`.

## HTTPS and SSL/TLS verification

Azure Static Web Apps serves the default `*.azurestaticapps.net` domain over HTTPS with a free certificate that Azure issues and renews automatically. Checks to run against the live URL:

```bash
# 1. HTTPS loads and returns 200
curl -sI https://<app>.azurestaticapps.net/ | head -n 1
# 2. HTTP is redirected to HTTPS (expect 301/308 + Location: https://...)
curl -sI http://<app>.azurestaticapps.net/ | grep -iE "^HTTP|^location"
# 3. Certificate details (issuer, validity dates)
echo | openssl s_client -connect <app>.azurestaticapps.net:443 -servername <app>.azurestaticapps.net 2>/dev/null | openssl x509 -noout -issuer -subject -dates
# 4. Security headers
curl -sI https://<app>.azurestaticapps.net/ | grep -iE "strict-transport|content-security|x-content-type|x-frame|referrer-policy|permissions-policy"
# 5. SPA fallback on an unknown route (expect 200 and index.html)
curl -s -o /dev/null -w "%{http_code}\n" https://<app>.azurestaticapps.net/any/deep/link
# 6. Which commit is live
curl -s https://<app>.azurestaticapps.net/build-info.json
```

Inside the site, Section 05 shows the **actual** page protocol, secure-context status, negotiated HTTP version and the security headers the server really returned. Browsers do **not** expose the certificate chain to JavaScript, so the page says so and points you to the padlock in the address bar instead of pretending.

## Security configuration

[`public/staticwebapp.config.json`](public/staticwebapp.config.json) is copied by Vite into the root of `dist/`:

- **SPA fallback**: `navigationFallback` rewrites unknown routes to `/index.html` (assets and files with extensions are excluded), and 404s are rewritten to the app.
- **Caching**: `/assets/*` (content-hashed filenames) → `public, max-age=31536000, immutable`; `index.html` and `build-info.json` → `no-cache`, so new deployments show up immediately.
- **Security headers** (global):
  - `Strict-Transport-Security: max-age=31536000; includeSubDomains`
  - `Content-Security-Policy`: `default-src 'self'`, scripts only from self, self-hosted fonts, `frame-ancestors 'none'`, `object-src 'none'`, `upgrade-insecure-requests`. `style-src` allows `'unsafe-inline'` because GSAP and React set inline styles for animation.
  - `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: strict-origin-when-cross-origin`, a restrictive `Permissions-Policy`, and `Cross-Origin-Opener-Policy: same-origin`.
- **MIME types** for `.json`, `.webmanifest`, `.woff2` and `.svg`.
- **No API routes, no backend, no authentication.**

Configuring HSTS is not the same as verifying the HTTP→HTTPS redirect. The redirect must be tested against the live site with `curl` (see above).

## Performance testing

- **In the page:** Section 06 displays LCP, FCP, CLS, INP and TTFB from the `web-vitals` library, rated against the web.dev thresholds, plus DOMContentLoaded, load time, transferred bytes, resource count and HTTP protocol from the Navigation Timing API. Any metric the browser does not report (e.g. LCP/INP in Safari, INP before you interact) shows **"Not available"** or **"Interact to measure"**.
- **Bundle (measured from `npm run build`):** about 137 KB gzipped for the main JS, about 12 KB gzipped CSS, and a lazily loaded globe chunk of about 3 KB gzipped. Only the needed font subsets download.
- **Lighthouse:** run Chrome DevTools → Lighthouse against the live URL for a full audit.

### Local test results (performed)

Automated Playwright tests against the local production build (`vite preview`):

| Check | Result |
|---|---|
| `npm run build` | ✅ succeeds, no warnings that block the build |
| Viewports 1440×900, 1280×800, 768×1024, 390×844 | ✅ all six sections render |
| Horizontal overflow | ✅ none (`scrollWidth == innerWidth` at all four sizes) |
| Console errors/warnings, failed requests, broken images | ✅ none |
| Pipeline stage click + arrow-key navigation | ✅ panel updates (Build → Deployment) |
| Mobile menu opens, navigates and closes | ✅ |
| Reduced motion | ✅ 0 hidden elements; code shown fully typed |
| SPA deep route (`/some/deep/route`) | ✅ 200 with the app (Vite preview; Azure checked separately) |

## Deployment status

The application, Azure configuration and CI/CD workflow are complete and committed. Creating the Azure resource and adding the deployment-token secret need the Azure account owner's login, so the live URL and live verification results will be added here after the [deployment procedure](#deployment-procedure) is completed.

## Honesty rules used in this project

- No invented deployment IDs, build numbers, uptime or performance numbers. Build data comes from GitHub Actions environment variables, and metrics are measured in the visitor's browser.
- Unavailable values render as **"Not available"**.
- The pipeline and globe are labelled as **educational illustrations**. Globe locations are not Azure data-centre locations.
- The HTTPS lock closes only when the page truly loaded over HTTPS.

---

Built for **Cloud Computing Task 1**. Hosted on Azure Static Web Apps (Free).
