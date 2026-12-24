# Architecture assessment | Trucking

**Decision proposed for owner review** · Reference 259537f · No schema or application changes delivered

Keep Vue 3, TypeScript, Vue Router, Pinia, Purdia UI and charts, Tailwind, Vite and Vitest. The current stack can support the eight connected views. The current data model supports a single-browser demonstration of one trip at a time. It cannot reliably represent shared assignments, partial settlements, delivery evidence or billing history.

## What exists

- [Public route](../src/router/routes/public.ts) loads the trucking page independently. Preserve /demo/trucking and the existing public order route.
- [TruckingDashboard.vue](../src/pages/trucking/TruckingDashboard.vue) owns the list, dialogs, filters, storage, browser export and clipboard actions. Each save rewrites the browser's whole array at demo-tools.trucking.v1. Two tabs can overwrite one another.
- [trips.ts](../src/pages/trucking/trips.ts) contains typed inputs, sample generation, validation, calculations and report serializers. Preserve its tested whole-rupiah arithmetic. Names and plates are editable strings. One date, two flags and one amount per category lose timing and history.
- [Application entry](../src/main.ts) already installs Pinia. [POS](../src/stores/pos.ts) provides a local store pattern. [Invoice screens](../src/pages/invoices/) offer UI examples. They do not currently read trucking data. Avoid sharing sample state or changing unrelated routes.

## Proposed module boundaries

| Module | Current support | Proposed source and responsibility |
|---|---|---|
| Executive Dashboard | Completed totals and a limited chart | Read filtered trip, expense and settlement projections. Separate direct margin, unbilled work, outstanding invoices and actual receipts. |
| Fleet Management | Plate text | Own vehicle identity, plate and availability. Query overlapping assignments and completed cost by vehicle. |
| Driver Management | Name text | Own driver identity and active status. Read assigned trips and balances by driver ID. |
| Trip Management | Create, edit, finish and remove | Own trip number, customer, route, fare, lifecycle and assignments. Reference drivers and vehicles rather than copying master records. |
| Cash Reconciliation | One advance and settled flag | Record advances, returns, reimbursements and corrections with a reference. Calculate open amounts independently of costs. |
| POD Monitoring | Absent | Track proof of delivery per trip, receipt, rejection and acceptance. Keep delivery and document approval separate. |
| Invoice Management | Independent prototype | Create customer invoice lines against eligible trips. Separate invoicing from customer payment and prevent duplicate billing. |
| Reporting and Automation | Filtered CSV and manual text | Use a single filter snapshot and typed selectors for all outputs. Add exception queues before considering any scheduled delivery. |

## Shared data contract for discussion

Use stable opaque string IDs, explicit foreign keys, integer IDR, an operator-local business date and timestamped events with time zone. Keep human trip numbers separate from IDs. Give mutable records a revision. Avoid storing calculated margins and outstanding balances in multiple places.

| Record | Minimum fields and relationships |
|---|---|
| Vehicle, Driver, Customer | id, display label, active flag. Vehicle also has normalized plate. Identical driver names need distinct identities. |
| Trip | id, tripNo, customerId, origin, destination, serviceDate, departedAt, completedAt, status, fareIdr, revision. Customer mapping may be unknown for legacy trips. |
| Assignment | id, tripId, vehicleId, driverId, startAt, endAt. One active assignment in the initial model. Preserve earlier assignments on a change. |
| Expense | id, tripId, payer, driverId when driver-paid, category, amountIdr, incurredAt, receiptRef. Office costs stay separate. |
| CashMovement | id, tripId, driverId, kind, amountIdr, recordedAt, recordedBy, reference, reversalOf. Each amount is positive. Kind determines direction. |
| DeliveryProof | id, tripId, status, reference, receivedAt, reviewedAt, rejectionReason. One trip can have multiple submissions. |
| Invoice and InvoiceLine | Invoice has id, customerId, invoiceNo, issuedOn, dueOn and lifecycle state. Each line links invoiceId and tripId with a billed amount snapshot. |
| CustomerReceipt | id, invoiceId, amountIdr, receivedAt, reference. Confirm whether one receipt must support several invoices before designing allocations. |
| ReportSelection | Transient date range, date basis, search, status, driverId, vehicleId and selected trip IDs. Include generation time and scope on output. |

A trip can have many expenses, cash movements and supporting documents. An invoice can cover multiple completed trips for the same customer. Confirm whether split billing, partial trips or multi-driver operations are required before enforcing unique billing and assignment constraints.

## Invariants and example

1. Driver spending equals fuel, toll, handling and other driver-paid expenses. Direct cost adds office-paid trip expenses once. Direct margin equals fare less direct cost. Include only completed trips in completed financial totals.
2. For each trip and driver, remaining balance equals advances plus reimbursements minus driver spending minus returns, with reversed movements excluded. Positive means the driver returns money. Negative means the office reimburses. Do not net different drivers. Ongoing balances are provisional.
3. Dedi receives Rp4.800.000 and spends Rp5.200.000. The balance is −Rp400.000. Recording a reimbursement of Rp400.000 brings it to zero. Another Rp50.000 toll makes only Rp50.000 payable. That toll reduces margin once. Neither reimbursement affects margin.
4. Track trip completion, proof acceptance, cash reconciliation, invoice issuance and collection independently. Confirm whether accepted proof is a billing prerequisite for each customer. Issuing an invoice never adds the fare to trip revenue a second time.
5. Prevent double counting when joining records. Aggregate expenses and cash by trip before combining with proof and invoice data. Test one trip with two expenses and two documents. Costs must remain identical after the second document.

## Implementation sequence after approval

1. Keep the route shell. Extract the trip editor, list, cash queue and report preview incrementally. Keep modal drafts local. Move reusable calculations and validation into pure typed functions with existing tests. Keep charts and cards as consumers.
2. Introduce a trucking-specific Pinia store when a second view needs the same records. Route changes through named operations such as completeTrip and recordReimbursement. A typed repository handles loading and revision-checked saves. Start with one versioned browser snapshot for fictional data. Warn on stale writes. Local storage cannot guarantee concurrent transaction safety.
3. Dry-run migration on copies. Preserve v1 untouched and handle an empty array distinctly from missing data. Reuse trip IDs, flag ambiguous people and plates, and retain unknown dates and customers. Convert nonzero categories to expenses. For a legacy settled flag preserve a clearly marked opening settlement offset with unknown provenance. Never invent a real payment date or approver. Validate totals and pending balances before switching keys. Roll back by selecting the unchanged v1 snapshot. Do not overwrite subsequent v2 edits.
4. Add linked records only after reviewing the [product priorities](trucking-review.md). Before shared production use, revisit authorization, company boundaries, retention, backups, secure document access, idempotent writes and server-side transaction enforcement. No backend, uploads or messaging service is proposed for this evaluation milestone.

## Acceptance gates

- Preserve four completed samples, Rp24.500.000 revenue, Rp18.250.000 costs, Rp6.250.000 margin and two pending balances across migration and reload. Refuse corrupt or duplicate IDs without rewriting the source.
- Verify zero balance, negative margin, two people with the same name, a changed driver after payment, partial return, duplicate submission, late receipt and a stale tab. Require an explicit review when previously settled costs change.
- Compare dashboard, report and CSV under combined filters. Keep the full selected set separate from the six-trip chart. Check mobile keyboard navigation, existing public routes and independent invoice screens before enabling shared views.
- Obtain owner decisions on completion date versus dispatch date, who can authorize corrections, rules for zero-fare work, assignment overlap and proof requirements. Treat these as open decisions.
