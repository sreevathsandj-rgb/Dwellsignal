# DwellSignal — GitHub and permanent Vercel deployment

This project is a React + TypeScript + Vite application with static demo data and one optional Vercel server function for the generative-AI Copilot. The seeded property demo works without an API key. The Copilot falls back to a local property-knowledge mode unless `OPENAI_API_KEY` is configured securely in Vercel. Vercel publishes the site over a public HTTPS URL; the invigilator only needs a browser.

## 1. Prepare the project on Windows

1. Extract the latest DwellSignal ZIP.
2. Open the extracted `dwellsignal` folder (the folder containing `package.json`, `src`, `public`, and `vercel.json`).
3. In File Explorer, click the address bar, type `powershell`, and press Enter. This opens PowerShell in the correct folder.
4. Run these commands:

```powershell
node --version
npm.cmd --version
npm.cmd install
npm.cmd run test
npm.cmd run build
```

Use Node.js 22 LTS. The `.nvmrc` file also specifies 22. `npm install` creates `package-lock.json`; keep that file in the repository. Do not upload `node_modules` or `dist` (both are ignored by `.gitignore`).

**Do not continue to deployment if `npm.cmd run build` fails.** Fix the reported error first. The browser app should be tested locally using `npm.cmd run dev`, but the invigilator will not need to run this command after deployment.

## 2. Create the GitHub repository

1. Sign in at <https://github.com>.
2. Open <https://github.com/new>.
3. Repository name: `dwellsignal`.
4. Description: `DwellSignal — AI-Powered Property Evidence & Lifecycle Intelligence`.
5. Choose **Public** if the competition permits public source code. This makes the source easy for judges to inspect. The deployed Vercel website is public independently of this choice.
6. Leave **Add a README**, **.gitignore**, and **license** unchecked. The project already contains its own README and `.gitignore`.
7. Select **Create repository**. Keep the new repository page open so you can copy its URL.

## 3. Push the source from PowerShell

Make sure PowerShell is still inside the `dwellsignal` project folder. Replace `YOUR_GITHUB_USERNAME` with your GitHub username and run:

```powershell
git init
git add .
git status
git commit -m "Initial DwellSignal 2.2 final competition release"
git branch -M main
git remote add origin https://github.com/YOUR_GITHUB_USERNAME/dwellsignal.git
git push -u origin main
```

Review `git status` before committing. It should not list `node_modules`, `dist`, `.env`, or personal files. When GitHub authentication appears, complete it in the browser. Never put a password or access token in the project files.

If Git reports that `user.name` or `user.email` is missing, configure the values Git should use for your commits, then repeat the commit:

```powershell
git config --global user.name "Your Name"
git config --global user.email "YOUR_GITHUB_EMAIL"
```

After the first push, future updates use:

```powershell
git add .
git commit -m "Describe the update"
git push
```

## 4. Deploy the GitHub repository on Vercel

1. Open <https://vercel.com/new> and sign in with GitHub.
2. Authorize Vercel to access the `dwellsignal` repository (or select the appropriate GitHub repository access scope).
3. Choose **Import** beside `dwellsignal`.
4. Configure the project as follows:

| Setting | Value |
|---|---|
| Framework Preset | Vite |
| Root Directory | `./` (repository root) |
| Build Command | `npm run build` |
| Output Directory | `dist` |
| Install Command | `npm install` |
| Node.js Version | 22.x |
| Environment Variables | `OPENAI_API_KEY` optional; see section 5 |

5. Select **Deploy**. Wait for the Vercel build to finish and open the generated production URL ending in `.vercel.app`.

The repository contains `vercel.json` with the Vite SPA rewrite. This is important: it lets the invigilator open or refresh nested routes directly instead of receiving a 404. Do not remove this file.

## 5. Enable the generative-AI Copilot (optional but recommended)

The chat panel works in local property-knowledge mode without a key. To enable open-ended generative answers on the public site:

1. Create an API key in your OpenAI developer account.
2. In Vercel, open the `dwellsignal` project → **Settings** → **Environment Variables**.
3. Add `OPENAI_API_KEY` and paste the key as its value. Select **Production** (and **Preview** if you also want it enabled on preview URLs).
4. Optionally add `OPENAI_MODEL` to override the default model (`gpt-6.3-astra`).
5. Save and trigger a new Production deployment. The API key stays on the server and is not bundled into the website.

Do not put the key in `src`, `vite.config.ts`, `README.md`, a committed `.env` file or the GitHub repository. The public Copilot can incur API usage charges, so set usage limits/budget controls in your API account and monitor usage. In generative mode, user prompts and the synthetic property context are sent to the AI provider; do not enter sensitive personal or financial information. The chat function limits message size, response length and applies best-effort per-instance request throttling. This is not a substitute for provider-side usage controls or a shared distributed rate limiter.

For local testing of the Vercel API function, use the Vercel CLI (`vercel dev`) and an uncommitted `.env.local`. Running `npm.cmd run dev` starts Vite only and intentionally uses the local knowledge fallback.

## 6. Verify the live site before sharing it

Open the Vercel production URL in a private/incognito window. Check all of the following:

- Home page loads and the permanent navigation is visible.
- Global search finds `Aster Grove Residences`, `Meridian Heights`, `Lakeview Residences`, `B-204`, `B-304`, `B-404`, and `survey mismatch`.
- `/demo-guide` opens directly.
- `/decision-brief` opens directly and Print / Save PDF produces a legible report.
- `/properties/aster-grove-residences/building` opens directly and refreshes successfully.
- `/properties/meridian-heights/due-diligence` opens directly and its sample PDFs load.
- `/properties/lakeview-residences/operations` opens directly and shows the synthetic water-flow anomaly.
- The three virtual buildings show distinct structural typologies: U-shaped courtyard cluster, twin-tower podium with skybridge, and stepped terrace block. Each includes its seeded water-flow display.
- The 3D view works in a current Chrome or Edge browser with WebGL enabled.
- The page remains usable at laptop and mobile widths.

Direct-route checks matter: test each nested URL by pasting it into the address bar, not only by clicking through from the homepage.

## 7. Keep the public deployment updated

Vercel connects to the GitHub repository. A push to the connected production branch (`main` by default) automatically triggers a new deployment. The current production URL is updated when that deployment succeeds; preview deployments are generated for other branches or pull requests where configured.

For a competition hand-off, share the **production `.vercel.app` URL**, not `localhost:5173`, a Preview URL, or the ZIP file. Bookmark the Vercel project dashboard so you can check deployment status and build logs.

## 8. Demo persistence and data limitations

- All three properties, their documents, names, addresses, IDs and water/sensor readings are synthetic demonstration data. The included PDFs are explicitly fictional and are not official or legally valid records.
- The app uses browser `localStorage` for demo work orders, timeline changes, the simulated anomaly and rental-register edits. These changes persist in that browser on that device, but are **not synchronised between your browser and the invigilator's browser**. Each evaluator starts with the seeded demonstration data in their own browser.
- Use the in-app **Reset demo data** action or clear that site's browser storage to restore the initial scenario. Test this before the competition.
- The 3D models are procedural illustrations, not as-built BIM models or survey-accurate representations. Telemetry is simulated building-inlet flow, not live utility data.
- No login, shared application database, cross-device sync, live IoT feed, payment service, or government-record integration is configured. The Copilot server function is optional and only proxies requests to the AI API when the key is present.

## 9. Troubleshooting

- **`npm.ps1 cannot be loaded` in PowerShell:** use `npm.cmd` exactly as shown above. This avoids changing the PowerShell execution policy.
- **`git` is not recognized:** install Git for Windows, reopen PowerShell, and run `git --version`.
- **Vercel says the build command failed:** open the failed deployment's Build Logs. Reproduce locally with `npm.cmd install` and `npm.cmd run build`; fix the first TypeScript/Vite error before redeploying.
- **A nested page shows 404 on refresh:** confirm `vercel.json` is at the repository root and its SPA rewrite is still present, then redeploy.
- **A PDF fails to load:** check that its file exists under `public/demo-properties/` and that the deployed path matches the source reference.
- **A previous change is not visible:** confirm that the latest commit was pushed to `main`, then check Vercel's Deployments page for a successful Production deployment.
