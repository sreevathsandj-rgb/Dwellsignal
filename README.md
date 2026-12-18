# DwellSignal 2.2

**AI-Powered Property Evidence & Lifecycle Intelligence**

DwellSignal is a self-guided property-intelligence prototype connecting three information layers:

1. **Documentary Truth** — supplied deeds, encumbrance summaries, land-record extracts and approval evidence.
2. **Physical Truth** — inspection observations attached to apartments or building components.
3. **Operational Truth** — simulated utility telemetry, tenant reports and maintenance events.

These layers connect through a Property Evidence Graph (PEG). The Evidence Drift concept records how later evidence can affect earlier findings without silently overwriting history. A procedural 3D building model provides a spatial interface to apartment-level evidence. The overview features an interactive Property Atlas, three distinct procedural building typologies, a transparent portfolio review-priority queue and a printable decision brief. A persistent DwellSignal Copilot answers property questions in local knowledge mode or uses a generative AI model when securely configured.

## Demo properties

All property details, identities, addresses, reference numbers, documents, apartment residents, inspections, and sensor readings are fictional.

| Property | Demonstration | Property ID |
|---|---|---|
| Aster Grove Residences — Thoraipakkam | Reference case | `PROP-DEMO-001` |
| Meridian Heights — Perungudi | Document discrepancy case | `PROP-DEMO-002` |
| Lakeview Residences — Pallikaranai | Shared-pipeline operations case | `PROP-DEMO-003` |

Search the exact names in the global search bar. Other supported examples include `B-304`, `B-204`, `B-404`, `survey mismatch`, `link deed`, `water leak` and the property IDs above.

## Requirements

- Node.js 20.19+ or 22.12+ (a current compatible Node.js LTS release is recommended).
- npm.
- An OpenAI API key is optional. Without it, the Copilot uses a local property-knowledge assistant; with it, the deployed Copilot can answer open-ended questions using a generative model.
- Python 3 only if you want to regenerate the sample PDFs; the generated PDFs are already included in `public/demo-properties/`.

## Run locally

Open PowerShell or a terminal in the project directory. In Windows PowerShell, use the `.cmd` launcher if the execution policy blocks `npm.ps1`:

```powershell
npm.cmd install
npm.cmd run dev
```

In Command Prompt, macOS or Linux, use `npm install` and `npm run dev`.

Open the local URL printed by Vite, normally `http://localhost:5173`.

## Production build

```powershell
npm.cmd run build
npm.cmd run preview
```

Use `npm run build` and `npm run preview` in Command Prompt, macOS or Linux.

The production build is written to `dist/`.

## Tests

```powershell
npm.cmd run test
```

The unit tests cover the explainable fault-scoring, water telemetry, apartment status and portfolio review-priority engines. UI and end-to-end testing should also be completed against the deployed site before competition submission.

## Regenerate synthetic PDFs (optional)

The 18 generated two-page sample PDFs are already in the repository. To regenerate them, run:

```bash
python scripts/generate-demo-documents.py
```

This requires Python 3 and `reportlab` (`python -m pip install reportlab`). Every generated page is watermarked as a fictional demo document and states that it is not an official record or legally valid.

## Main routes

- `/` — public landing page and property overview.
- `/properties` — searchable property directory.
- `/properties/aster-grove-residences` — reference property.
- `/properties/meridian-heights` — documentary discrepancy scenario.
- `/properties/lakeview-residences` — operational anomaly scenario.
- `/properties/:slug/due-diligence` — document vault, PDF preview and preliminary findings.
- `/properties/:slug/evidence` — Property Evidence Graph.
- `/properties/:slug/timeline` — evidence event timeline.
- `/properties/:slug/building` — interactive 3D building explorer.
- `/properties/:slug/operations` — sensor scenario and rule-based fault scoring.
- `/properties/:slug/maintenance` — work-order lifecycle.
- `/properties/:slug/rentals` — demonstration rent register.
- `/methodology` — explanation of the three truths, PEG and evidence drift.
- `/decision-brief` — transparent portfolio review queue and printable report.
- `/demo-guide` — self-guided evaluator journey.

## Portfolio typologies and review workflow

- **Aster Grove:** a low-rise U-shaped courtyard cluster with connected wings and a shared landscaped court.
- **Meridian Heights:** a mixed-use podium supporting two residential towers, with a central light court and upper-level skybridge.
- **Lakeview Residences:** a stepped residential block with recessed upper floors, deeper balconies and planted terrace zones.
- The **Property Atlas** compares these forms and links into each evidence workspace. The **Portfolio review-priority queue** ranks seeded cases using a documented heuristic, while the **Decision brief** creates a browser-printable snapshot.
- These are procedural conceptual building models, not approved architectural plans, measured surveys or BIM models.

## AI and explainable engines

- **DwellSignal Copilot:** an optional generative-AI assistant. On Vercel, configure `OPENAI_API_KEY` as a server-side environment variable. The browser never receives the key. Set `OPENAI_MODEL` only when you want to override the default model. Without a key, the assistant answers from the local seeded property knowledge base.
- **PDF text extraction:** `pdfjs-dist` extracts selectable text from uploaded PDFs. This is not OCR and does not understand scanned-only pages.
- **Document consistency:** deterministic comparisons group matching fields and flag differences.
- **Evidence Drift:** deterministic location/condition comparison identifies when a later observation differs from an earlier one.
- **Operational fault scoring:** a transparent weighted rule score uses flow deviation, after-hours duration, correlated apartment reports and meter imbalance. It is an evidence score, not a probability.
- **Property Evidence Graph:** a structured relationship model connects sources, findings and observations.

The prototype does not currently train or run a custom machine-learning model for legal-document verification, building-safety prediction or leak diagnosis. The Copilot is the generative-AI component; the other engines are deliberately explainable and deterministic.

## Configure generative AI (optional)

For an open-ended Copilot on the deployed site, create an API key in your OpenAI developer account, then open the Vercel project **Settings → Environment Variables** and add `OPENAI_API_KEY` for Production (and Preview if required). Optionally add `OPENAI_MODEL`; otherwise the function uses `gpt-6.3-astra`. Redeploy after changing environment variables. Never paste the key into React code, a committed `.env` file, screenshots or GitHub. The `/api/chat` Vercel Function sends prompts to the OpenAI Responses API and keeps the secret server-side.

For local function testing, use the Vercel CLI (`vercel dev`) with `OPENAI_API_KEY` in an uncommitted `.env.local`. `npm run dev` alone runs Vite and uses the local knowledge fallback because Vite does not execute the Vercel `/api` function.

The public chatbot endpoint can incur API usage charges. Apply usage limits/budget controls to the API project and monitor usage, especially for a public competition URL. In generative mode, user prompts and the synthetic property context are sent to the OpenAI API; do not enter sensitive personal or financial information. The Copilot is an informational assistant, not a legal or engineering professional.

## Data and persistence

The three properties and their base documents/findings are statically seeded from `src/data/demoData.ts`. Timeline events, work orders and the simulated operational anomaly toggle are stored in browser `localStorage` under `dwellsignal-demo-v1`. Rental status changes are stored separately per property. The footer's **Reset demo data** action resets timeline events, work orders and the operational anomaly toggle; rental status is stored separately. Clear the browser's site data to reset rental status as well.

The prototype does not include a hosted multi-user database. Changes made in one browser do not synchronise to another device. Each evaluator sees the original seeded dataset in their own browser.

## Recent interface update

- The workspace navigation is now permanently visible on desktop. On tablet and mobile widths it becomes a persistent icon rail; there is no hamburger toggle, drawer close button or navigation scrim. Hover over an icon to read its tooltip.
- The virtual buildings now use three structurally distinct procedural typologies: Aster Grove is a U-shaped courtyard cluster; Meridian Heights is a twin-tower podium with an upper skybridge; Lakeview is a stepped residential block with planted terraces and recessed upper floors.
- The overview now features an interactive Property Atlas, three structurally distinct building typologies, an explainable portfolio review-priority queue and a printable decision brief. The Overview opens directly into the interactive Property Atlas.
- A persistent DwellSignal Copilot appears on every page. It answers from seeded property knowledge without an API key; configure `OPENAI_API_KEY` in Vercel for generative, open-ended answers.
- The methodology page explicitly separates the generative-AI copilot from PDF.js extraction and the deterministic document, evidence-drift and water-fault engines.
- Every apartment now has an operational status badge: green check (normal demo state), blue activity (sensor monitoring), amber wrench (unit-linked maintenance), red alert (active anomaly), or grey minus (no sensor data). Grey means unknown, not normal. Hover over an apartment to see its status explanation; click it to open the apartment record.
- All three buildings now display synthetic main-inlet water telemetry in the virtual-building and Operational Intelligence modules. Each has its own baseline/current flow, after-hours duration and meter-imbalance sample. Moving droplets show the water path in Operational Truth mode; Lakeview's active shared-stack anomaly changes the riser and droplets to red and highlights B-204, B-304 and B-404.
  - Aster Grove: 2.2 L/min baseline, 2.1 L/min sample, 3% meter imbalance.
  - Meridian Heights: 2.4 L/min baseline, 2.6 L/min sample, 8 after-hours minutes, 5% meter imbalance.
  - Lakeview: 2.0 L/min baseline, 3.7 L/min alert reading, 60 after-hours minutes, 22% meter imbalance and 2,448 L/day estimated excess while the anomaly is active.
- The virtual models remain illustrative and are not as-built BIM models or surveys. Water values are building-inlet samples, not apartment-level consumption or live utility feeds; all readings and fault indicators are synthetic demonstration data.
- To demonstrate the repair lifecycle, first create a shared-stack work order while the Lakeview anomaly is active, reset the meter to baseline in Operational Intelligence, then set that work order to Resolved under Maintenance. The three affected apartment badges then show the green demo-normal state. If the meter is still abnormal, those badges stay red even if the work order is marked resolved.


Uploaded PDFs are parsed in the browser using PDF.js. The prototype does not upload them to a remote service. Image-only scanned PDFs may have no selectable text and require manual review; OCR is not implemented.

## Technology

- React + TypeScript + Vite
- React Router
- Three.js and OrbitControls for the procedural 3D building
- PDF.js (`pdfjs-dist`) for browser-side PDF text extraction
- SVG-based evidence graph and visual indicators
- localStorage for demo-only persistence

## Permanent deployment

See [`DEPLOYMENT.md`](./DEPLOYMENT.md) for the complete Windows PowerShell, GitHub, and Vercel deployment procedure, including production settings and an invigilator acceptance checklist. The project is configured as a Vite single-page application; `vercel.json` preserves direct access to nested React Router URLs.

## Important limitations and legal notice

- Every included property, person, address, identifier, PDF and measurement is synthetic demonstration data.
- Generated PDFs are not official certificates, registered instruments, government records or legal evidence.
- The document engine displays seeded findings and extracts selectable text from user-uploaded text PDFs. It is not a production legal reasoning system or authenticity verification service.
- An Encumbrance Certificate summary is not a guarantee that all possible claims, unregistered interests or litigation have been identified.
- Finding statuses are preliminary document-consistency indicators, not a title opinion or legal clearance.
- The fault engine is an explainable rule-based demonstration, not a trained or statistically validated machine-learning model.
- Water/sensor readings and the virtual buildings are simulated. The 3D building is procedural and is not a surveyed, as-built BIM/digital twin.
- There is no actual Qualcomm chipset integration, live IoT gateway, government database integration, payment gateway, technician dispatch or cross-device synchronisation.
- Obtain advice from qualified property advocates, surveyors, engineers and relevant authorities for real property decisions.

## Suggested evaluator path

1. Open `/demo-guide`.
2. Explore Aster Grove as the reference property.
3. Explore Meridian Heights and open its due-diligence module to inspect the survey-reference mismatch and missing-link deed finding.
4. Explore Lakeview Residences, open its virtual building and select B-204, B-304 or B-404.
5. Open Operational Intelligence and inspect the shared-stack anomaly score.
6. Create a work order and update its lifecycle under Maintenance.

## Packaging-environment verification note

The environment used to assemble this update has no installed project dependencies, so a Vite production build and the Vitest suite were not run. All eight changed TypeScript/TSX files passed a TypeScript parser syntax check. The seeded property data and operational-status/fault engines passed a strict standalone TypeScript check. Run `npm install`, `npm run test` and `npm run build` on a machine with npm registry access before deploying.
