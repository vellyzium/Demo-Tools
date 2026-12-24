# Demo trucking

Run npm ci and npm run dev from the workspace root. Open /demo/trucking on the Vite server or follow the Dashboard link. The demo uses the same public route convention as the order example and requires no login. Hosting needs SPA history fallback. Use fictional data only. Each browser stores its own copy under demo-tools.trucking.v1.

1. Check the four completed trips against the simulated WhatsApp report (Rp24.500.000 revenue, Rp18.250.000 direct cost, Rp6.250.000 margin).
2. Open Dedi's trip and increase tolls by Rp100.000. Save. Margin should decrease to Rp6.150.000 and reimbursement should rise to Rp400.000.
3. Mark the difference paid. The pending count falls without affecting margin. Agus should still owe Rp200.000.
4. Try filters, CSV and manual WhatsApp copy. Restore samples after the presentation.

There is no automatic messaging, server sync, real payment processing or connection to company records. Aggregates use completed trips only. Driver advances affect settlement only. Run npm run test -- src/pages/trucking and npm run build before deployment.
