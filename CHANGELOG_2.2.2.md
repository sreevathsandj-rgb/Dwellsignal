# DwellSignal 2.2.2 — 3D Atlas, Water Distribution & Apartment Incidents

## Changes

- Replaced the static SVG Property Atlas illustrations with the same interactive Three.js building models used by the Virtual Building Twin. Each property can be rotated and zoomed directly in the atlas.
- Extended the conceptual water network from the ground inlet and meter through a booster-pump segment, rooftop storage-tank header, vertical riser, floor manifolds and individual apartment take-offs.
- Added apartment-level incident records for Lakeview: B-204, B-304 and B-404 are the three correlated shared-stack cases; B-103 and B-202 are separate illustrative maintenance tickets and do not contribute to the shared-stack fault score.
- Added recommended actions and apartment-specific work-order creation for the incident register.
- Reused the same incident data in the Virtual Building Twin so selecting an affected apartment shows its issue and suggested action.
- Added tests for incident-to-apartment mapping, fault-score inclusion and the presence of actionable next steps.

## Data and model limitations

All properties, readings, incident tickets and work orders are synthetic demonstration content. The building geometry and water distribution are conceptual procedural models, not approved architectural drawings, measured BIM/as-built models or verified plumbing schematics. The displayed building-inlet reading is not an apartment-level submeter reading. The fault score is an evidence-priority score, not a probability or proof of a leak.

## Validation note

The changed TypeScript/TSX files passed TypeScript transpilation syntax checks in the build environment. A full dependency-backed `npm run build` and `npm run test` could not be run here because dependency installation timed out. Run both commands after `npm install` on the local development machine before publishing this release.
