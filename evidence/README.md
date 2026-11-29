# Submission evidence

| Files | What they show | Source |
|---|---|---|
| `screenshots/azure-desktop-*.jpg` | The **live** Azure site, all sections, at 1440×900 @2x, including the live security check and the "Deployment live" card with the real commit and workflow run | Playwright against https://edgleflow-app-eucegdhuc5ajgpea.centralindia-01.azurewebsites.net, 29 Nov 2026, version deployed by workflow run #5 |
| `screenshots/azure-mobile-*.jpg` | The live site on an iPhone 13 viewport: hero, open menu, deployment section | Same |
| `screenshots/local-*.jpg` | The local production build (plain HTTP, so amber lock and "Local build") | `npm start` on localhost |

Live verification logs (HTTPS 200, HTTP→HTTPS 301, TLS 1.3 certificate verify OK, security headers, SPA fallback, live commit match) are in each **Deploy to Azure** job under the repository's **Actions** tab, e.g. runs #4 and #5.

Still to add by hand (needs your browser login): a screenshot of the Azure Portal Web App overview showing **Free (F1)** and **Central India**, and of the browser padlock's certificate viewer.

Performance numbers in `azure-desktop-08-performance.jpg` were measured through the capture machine's network proxy and are not representative of a normal visitor.
