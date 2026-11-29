# Submission evidence

| File | What it shows | Source |
|---|---|---|
| `screenshots/local-*.jpg` | All six sections at desktop (1440×900 @2x) and mobile (iPhone 13) | Local production build served by `server.mjs` (`npm start`), captured with Playwright |

Screenshots of the **live Azure deployment** (HTTPS padlock, GitHub Actions run, Azure portal Web App showing the Free F1 plan in Central India) should be added here after deployment, named `azure-*.png`.

Local screenshots show "Local build", "Not available" and an amber lock on purpose: the page reports where it is really running (plain HTTP on localhost, not built by CI).
