# Demo trucking

Run npm ci and npm run dev from the workspace root. Open /demo/trucking on the Vite server or follow the Dashboard link. The demo uses the same public route convention as the order example and requires no login. Hosting needs SPA history fallback. Use fictional data only. Each browser stores its own copy under demo-tools.trucking.v1.

1. Check the four completed trips against the simulated WhatsApp report (Rp24.500.000 revenue, Rp18.250.000 direct cost, Rp6.250.000 margin).
2. Open Dedi's trip and increase tolls by Rp100.000. Save. Margin should decrease to Rp6.150.000 and reimbursement should rise to Rp400.000.
3. Mark the difference paid. The pending count falls without affecting margin. Agus should still owe Rp200.000.
4. Try filters, Excel, CSV and manual WhatsApp copy. Restore samples only in a disposable browser profile.

## Workflow and scope

Ask the owner how cash is reconciled today. In this demo the driver supplies expense details, the administrator enters the trip and confirms any cash transfer, and the owner reviews completed trips. A driver change or an edit to cash or driver expenses clears confirmation. Correcting fare or office expenses preserves it.

Driver spending combines fuel, tolls, loading and other driver expenses. Direct cost adds office expenses once. Subtract direct cost from fare for direct margin before overhead and tax. Subtract driver spending from the advance for cash due. A positive balance is returned by the driver, a negative balance is reimbursed by the office and zero requires no payment.

Search, date and status narrow the list, cards, pending balances, Excel, CSV and report. The chart compares up to six matching completed trips in list order. Choose Ekspor to download an Excel workbook (.xlsx) by default or select CSV first. Both exports include ongoing trips with blank margins. Excel stores rupiah as numbers and freezes the header row. Saving a trip outside the current selection clears filters to reveal it.

## Presentasi 90 detik

“Bagaimana Bapak atau Ibu mencocokkan uang jalan dengan bukti pengeluaran sopir? Dari enam rit contoh, empat sudah selesai. Margin langsungnya Rp6.250.000 sebelum biaya tetap dan pajak. Sekarang kita naikkan tol Dedi dari Rp1.520.000 menjadi Rp1.620.000. Kantor perlu mengganti Rp400.000. Setelah penggantian dicatat, margin tetap Rp6.150.000. Agus masih perlu mengembalikan Rp200.000. Ini pratinjau laporan yang bisa disalin ke WhatsApp. Pengiriman dilakukan sendiri dan data simulasi hanya tersimpan di browser ini. Bagian mana yang paling menyita waktu tim saat ini?”

Measure minutes per reconciled trip and corrections per ten trips against the owner's existing process before estimating savings. No client baseline has been supplied. Target for the demo is zero discrepancies between the dashboard and report for the same filter.

There is no automatic messaging, server sync, real payment processing or connection to company records. Aggregates use completed trips only. Driver advances affect settlement only. Run npm run test -- src/pages/trucking and npm run build before deployment.
