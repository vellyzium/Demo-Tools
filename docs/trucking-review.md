# Trucking demo | Product review and owner evaluation

24 December 2026 · Application 259537f · Branch codex/trucking-demo-qa

**Proceed with a facilitated evaluation using fictional trips.** The demo explains direct margin and who owes cash. Before an unsupervised trial, address the changing report scope and the risk of recording a reimbursement twice. Keep real records outside this public demo.

[Ten screenshots with Indonesian prompts](screenshots/trucking/README.md) · [Architecture assessment](trucking-architecture.md) · [Walkthrough](modules/trucking.md)

## How to run a 15-minute owner session

Use a fresh browser profile at /demo/trucking. The screenshots show the original six samples. The draft for Rudi is unsaved. Do not restore samples over an existing user's records. Keep interview notes outside the repository. These are tasks to observe, not claims about actual client behavior.

| Minutes | Prompt for the owner | Evidence to record privately |
|---|---|---|
| 0–3 | “Ceritakan rit terakhir yang sudah selesai. Siapa yang mencocokkan struk dan siapa yang menyetujui selisih?” | Source of receipts, handoffs, minutes per trip, corrections per ten trips and source of estimate |
| 3–6 | “Dari enam rit ini, berapa yang sudah menghasilkan margin? Berapa yang tersisa sebelum biaya tetap dan pajak?” | Four completed, two ongoing and Rp6.250.000. Ask whether the owner mistakes revenue for collected cash. |
| 6–10 | “Ada tambahan struk tol Dedi Rp100.000. Tolong perbarui ritnya. Siapa harus membayar siapa?” | Raise toll from Rp1.520.000 to Rp1.620.000. Office owes Rp400.000. Direct margin falls to Rp6.150.000. |
| 10–13 | “Anggap kantor sudah membayar Dedi. Catat pelunasannya, lalu siapkan laporan semua rit tanpa mengirimnya.” | Only Agus owes Rp200.000. Margin remains Rp6.150.000. Check report counts and scope. |
| 13–15 | “Bagian mana yang paling menyita waktu? Apa yang masih perlu dicek di luar aplikasi?” | Identify one decision the current demo cannot support and whether a spreadsheet change would suffice. |

Proposed success criteria for each session: correct payer and amount for both drivers, zero discrepancy between the unfiltered cards and report, and no assistance needed to identify direct margin. Record time and prompts before giving hints. Compare with the operator's own baseline. No interview, savings estimate or physical-device test has been conducted.

## What the review established

Observed in an isolated Edge session at 1440 and 390 CSS pixels. The dashboard reconciles Rp24.500.000 revenue against Rp18.250.000 direct costs. After the toll adjustment, the report showed Rp18.350.000 cost and Rp6.150.000 margin after settlement and refresh. The driver advance stayed out of expenses. Preserve these rules and the visible simulation label.

The rankings below apply to this demonstration. **P0** blocks evaluation or makes the core result materially wrong. **P1** can mislead an operator or materially interrupt daily work. **P2** reduces friction or confusion. **P3** needs discovery or a broader scope decision.

### P0 · Critical

**Finance administrator · Incorrect outstanding amount after a late receipt.** Reproduced in Edge. Increase the toll for Dedi to Rp1.620.000, mark the Rp400.000 reimbursement paid, save and reload. Confirm Lunas. Increase the toll to Rp1.670.000 and save. The app clears confirmation and shows **Kantor ganti Rp450.000**. Only Rp50.000 remains if the prior reimbursement stands. The paid flag stores no paid amount or history. No funds moved. Show this limitation during evaluation. Preserve the prior payment and display only the incremental amount or block for explicit review. Test both reimbursement and return directions, including a correction that reverses the payer.

**Production boundary.** Browser-only storage, unrestricted editing, no verified user identity, no shared change history and no recovery from CSV block use as a real financial system. Do not interpret this evaluation as production approval.

### P1 · High business impact

| ID and perspective | Evidence and consequence | Next acceptance test |
|---|---|---|
| 1 · Owner and finance | In [05](screenshots/trucking/05-cash.png), settling the last matching row switched Selisih tertunda to Semua status. The save handler clears date and search too when the saved trip drops out. A subsequent report can cover unintended trips. | Keep filters active, show the empty queue and offer a deliberate reset. Show applied filters and trip count in report and CSV context. Verify date, driver and pending filters together. |
| 2 · Dispatcher | [03](screenshots/trucking/03-create.png) accepts free-text plates and drivers with no trip number, customer reference or assignment conflict check. Two same-day runs are hard to distinguish. | Test repeated routes and a second active assignment. Make a trip identifiable, suggest existing names and warn on likely duplicates. Allow legitimate repeat runs. |
| 3 · Operations manager | Di jalan and Selesai with one date cannot explain delivery delays or whether paperwork has returned. Dispatch can lose sight of a finished but unbillable trip. | Ask which dates, delivery evidence and exception owner matter. Using fictional cases, distinguish delivered, missing proof and ready to invoice before approving a new workflow. |
| 4 · Owner | The editor shows a margin for ongoing trips even though the list suppresses it. No separate receipt or invoice state exists. An incomplete cost record can look final. | Label ongoing amounts as provisional. Show completed scope and distinguish agreed freight charges from cash received in both summary and preview. |
| 5 · Finance and operations | In the browser, a completed draft with zero fare and identical origin and destination passed native validity. Expense fields default to zero, so missing evidence and genuine zero costs look alike. | Confirm rules for empty returns and local deliveries. Warn with explicit exceptions before completion. Keep nonnegative whole-rupiah constraints. |

### P2 · Quality improvements

| Perspective | Friction and evidence | Recommended change and check |
|---|---|---|
| Driver | [09](screenshots/trucking/09-mobile-entry.png) shows seven monetary inputs including fare and office expenses. Those are unnecessary for a driver recounting expenses. There is no dedicated driver workflow. | Test an expense-only handoff with a paper prototype first. Confirm what the driver may see and who enters receipts. |
| Senior UI/UX designer | Mobile entry content measured 926 px inside a 760 px dialog. [10](screenshots/trucking/10-mobile-details.png) required 222 px of scrolling to reach the bottom. Driver identity disappears, and delete sits beside save. | Keep identity and save visible, move delete away and test at 390 px with the keyboard open. Pair raw digits with a formatted amount to prevent extra zeros. |
| Finance administrator | Opening the full editor, scrolling, ticking a checkbox and saving interrupts repeated reconciliation. A checked box can still sit beside an instruction to pay. | Provide a focused review with driver, amount and explicit confirmation. Keep an already-paid trip distinguishable from a pending one. Test two sequential settlements. |
| Owner | [06](screenshots/trucking/06-finance.png) compares up to six completed trips by destination. A seventh or a repeated destination can obscure a weak route. Pending obligations appear as a count without totals by payer. | Keep the displayed subset explicit. Add route and trip identifiers, show separate office and driver totals without netting, and test two Surabaya trips. |
| Operations and design | “Plat”, “Nomor polisi” and “Armada” label overlapping concepts. “Pas” and “Lunas” need different meanings. The phone layout hides table headers. | Use “Nomor polisi”, “Tanpa selisih” and “Selisih sudah dibayar”. Verify field names with keyboard and screen reader users. |
| Owner and sales | The sample has no loss-making trip, so Margin negatif initially yields an empty list. | Rehearse a reversible loss example on a disposable copy. Reduce Yusuf's fare to Rp1.500.000 against Rp1.700.000 cost and expect −Rp200.000. Keep baseline screenshots intact. |

### P3 · Future enhancements

Evaluate recurring-route defaults, missing-proof reminders, grouped billing and scheduled owner summaries only after measuring repetitive work. Start with a local preview and a manual recipient check. No live messaging, purchasing or external integrations are part of this review.

## Recommended order of work

1. **Before the owner meeting** use the gallery, rehearse the toll correction and verify the unfiltered report. Keep edits in a disposable profile.
2. **First proposed implementation** resolve the P0 correction, fix report scope, clarify provisional figures and make phone confirmation safer. Add browser regression coverage for filtered settlement and the seventh completed trip.
3. **Before financial history or shared records** agree the correction, exception, identity and access rules with the owner. Prioritize the P0 correction before any use for actual disbursements.
4. **After owner approval** introduce shared identities and test migration on fictional copies. Only then sequence evidence collection, invoices and automation according to measured workload. No new business modules were implemented in this review.
