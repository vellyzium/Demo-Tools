# Trucking demo handoff

Branch `codex/trucking-demo-qa` starts at `3a7dbb3` on `codex/trucking-demo`. The public route `/demo/trucking` uses TruckingDashboard.vue for UI and local state, Purdia cards and chart, and trips.ts for calculations, validation and exports. See [module rules and walkthrough](modules/trucking.md).

The demo supports entry, edits, completion, deletion, cash reconciliation, filters, CSV, manual WhatsApp text, local persistence and sample restoration. This pass added mobile rows, explicit direct margin, driver change confirmation reset and protection against overwriting unreadable local data. If storage cannot be read, the warning indicates temporary samples. Recover the original data before choosing restore, which replaces local records.

## Verification

- Node 22.24.0 and npm 10.9.11 installed temporarily because the system default was Node 26. No dependency changes. Run from the repository root.
- `npm ci --no-audit --no-fund` succeeded. `npm run test -- src/pages/trucking` passed 11 tests. `npm run test` passed 100 tests across 9 files before final layout and template ref changes.
- `npm run build` passed. Initial `npm run lint` flagged two undefined HTMLDialogElement references. Vue template refs resolved both. Final lint passed with 128 warnings outside trucking.
- `npm run dev -- --port 5197 --strictPort` served the demo. Isolated Edge at 1440, 768 and 390 px showed no page overflow and a visible edit button. Mobile checks covered invalid toll, cancel, edit, settlement, driver change, refresh, filters, selected CSV and clipboard report, new trip, completion, negative margin, deletion, empty state, corrupt storage and restore. The first browser run timed out waiting for an empty table body to be visible. Checking the actual empty message passed on rerun. No console errors observed. Public order page rendered at /order/1.
- Expected and observed six trips, four complete, revenue Rp24.500.000, costs Rp18.250.000 and margin Rp6.250.000. Dedi's extra Rp100.000 toll yielded Rp400.000 due from the office and Rp6.150.000 margin. Confirmation preserved margin and left Agus owing Rp200.000.

## Owner review · 24 December 2026

Application reference 259537f is unchanged. Working agreement and project skills were added in 0a75cb5. Use the [owner session and priorities](trucking-review.md), [screenshots](screenshots/trucking/README.md) and [architecture assessment](trucking-architecture.md). Open screenshots/trucking/index.html locally for the Indonesian gallery.

Reused the installed dependencies. Node 22 focused tests passed 11/11, build passed and lint passed with 128 warnings. Edge captured seven 1440 px and three 390 px PNGs from a local Vite preview in a fresh profile. Gallery checks verified ten image links, intrinsic widths and no page overflow at both widths. The first late-receipt check hit an HTTP failure while dist was rebuilding. After the build, the rerun reproduced the P0 defect. A Rp50.000 late toll after a Rp400.000 settlement displays Rp450.000 payable. Resolve before expanding the demo.

## Next

Rehearse in a fresh presentation profile on the target device. Physical phones, other browser engines, storage quota failures and authenticated modules remain unverified. No shared database, real payments or automated messaging. Collect workflow timing before expanding scope.

## Branding and export update

CV Rifki Jaya · Rit dan Uang Jalan. Excel is the default with CSV available. Regenerated ten Edge captures. Node 22 focused tests passed 12/12, build passed and lint reported 128 warnings and zero errors. Edge downloads verified with openpyxl and CSV parsing for six trips and filtered Agus. The reader supplied a missing default style. Desktop Excel was not tested. The P0 late receipt issue remains open.
