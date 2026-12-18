# DwellSignal 2.2 — Evaluator guide

## Product proposition

DwellSignal is a property evidence and lifecycle-intelligence prototype. It connects documentary claims, physical observations and operational signals to a common property and apartment record so a reviewer can trace a concern to its source and next action.

## Suggested five-minute walkthrough

1. **Overview / Property Atlas** — switch between the three distinct building typologies.
2. **Aster Grove** — show the reference case and how the evidence packet is represented.
3. **Meridian Heights** — inspect the survey/subdivision mismatch, missing referenced link deed and approval-evidence gap. Open the Property Evidence Graph to show source-to-finding relationships.
4. **Lakeview** — open the 3D twin, select B-204, B-304 or B-404, and inspect the shared water-stack case.
5. **Operational Intelligence + Maintenance** — explain the 2.0 L/min baseline, 3.7 L/min active sample, 60 after-hours minutes, 22% meter imbalance and 2,448 L/day estimated excess while the synthetic anomaly is active. Demonstrate the work-order and reset sequence.
6. **Portfolio decision brief** — show the transparent review-priority heuristic and print/save the report.
7. **DwellSignal Copilot** — ask it to compare the building forms, summarise Meridian's findings or explain Lakeview's water scenario.

## What is AI, and what is deterministic?

- **Generative AI:** DwellSignal Copilot can call an OpenAI model through the Vercel server function when `OPENAI_API_KEY` is configured. Without the key, it uses the local property-knowledge fallback.
- **PDF extraction:** PDF.js extracts selectable PDF text in the browser; image-only scanned pages require manual review (OCR is not claimed).
- **Document consistency, evidence drift, apartment status and fault/portfolio scores:** transparent deterministic rules. They are not trained machine-learning models.
- **Virtual Building Twin:** procedural Three.js geometry linked to seeded property and apartment identifiers. It is conceptual, not surveyed BIM.

## Review-priority score

The queue is a transparent heuristic that adds weighted points for unresolved finding severity, missing/review-marked documents, an active simulated anomaly and open high/critical work orders. It is capped at 100 and exists only to order human review. It is not a probability, valuation, legal opinion or structural-safety rating.

## Synthetic-data and deployment notice

All properties, people, addresses, documents, IDs, tenant reports, measurements and sensor readings are fictional. No government-record integration, live utility meter, live IoT feed or shared production database is configured. User changes persist in that browser only. The public Vercel URL can be opened independently by an evaluator; no local PowerShell, Node.js or source installation is required for the evaluator.
