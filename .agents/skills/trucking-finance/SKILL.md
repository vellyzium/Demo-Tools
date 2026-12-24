---
name: trucking-finance
description: Use for changes to trips, driver advances, margin, settlements or financial reports in Demo-Tools.
---

Read src/pages/trucking/trips.ts and its tests. Calculate in whole rupiah. Driver spend is fuel + toll + handling + other driver costs. Direct cost adds separate office-paid trip costs once. Margin is fare minus direct cost before fixed overhead and tax. An advance is cash issued. Never include it again as an expense.

Advance minus driver spend above zero means the driver returns the difference. Below zero means the office reimburses the absolute amount. At zero no action is needed. Settlement affects pending status only. Recheck settlement if cash or driver expenses change. Exclude ongoing trips from completed financial totals. Test both directions, zero, negative margin, empty results and pending status before and after edits.
