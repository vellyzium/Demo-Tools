<script setup lang="ts">
import { computed, ref, useTemplateRef } from 'vue'
import { BaseCard, StatCard } from '@purdia/ui'
import { BarChart } from '@purdia/charts'
import { amounts, csv, emptyTrip, fields, labels, maxAmount, validAmounts, readTrips, report, rp, samples, settlement, summary, today } from './trips'
import type { Trip } from './trips'

const key = 'demo-tools.trucking.v1'
const storageError = ref('')
const unreadable = ref(false)
function load(): Trip[] {
  try {
    const saved = localStorage.getItem(key)
    return saved === null ? samples() : readTrips(saved)
  } catch {
    unreadable.value = true
    storageError.value = 'Data lokal tidak dapat dibaca. Contoh sementara ditampilkan. Perubahan tidak disimpan sampai data contoh dipulihkan.'
    return samples()
  }
}
const trips = ref(load())
const query = ref('')
const status = ref('Semua status')
const date = ref('')
const editing = ref(emptyTrip())
const editor = useTemplateRef('editor')
const preview = useTemplateRef('preview')
const message = useTemplateRef('message')
const feedback = ref('')
const rows = computed(() => trips.value.filter(t => {
  if (date.value && t.date !== date.value) return false
  if (![t.origin,t.destination,t.driver,t.plate].join(' ').toLowerCase().includes(query.value.trim().toLowerCase())) return false
  switch (status.value) {
    case 'Selesai': return t.done
    case 'Di jalan': return !t.done
    case 'Selisih tertunda': return amounts(t).pending
    case 'Margin negatif': return t.done && amounts(t).margin < 0
    default: return true
  }
}))
const totals = computed(() => summary(rows.value))
const draft = computed(() => amounts(editing.value))
const exists = computed(() => trips.value.some(t => t.id === editing.value.id))
const chart = computed(() => {
  const list = totals.value.finished.slice(0,6)
  return {
    labels: list.map(t => t.destination),
    datasets: [
      { label: 'Tarif', data: list.map(t => t.fare), backgroundColor: '#3779b9', borderRadius: 5 },
      { label: 'Biaya', data: list.map(t => amounts(t).cost), backgroundColor: '#fb923c', borderRadius: 5 },
    ],
  }
})

function resetSettlement(k: keyof typeof fields) {
  if (k !== 'fare' && k !== 'office') editing.value.settled = false
}
function clear() {
  query.value = date.value = ''
  status.value = 'Semua status'
}
function persist() {
  if (unreadable.value) return
  try {
    localStorage.setItem(key, JSON.stringify(trips.value))
    storageError.value = ''
  } catch { storageError.value = 'Gagal menyimpan. Hapus filter dan ekspor data sebelum menutup halaman.' }
}
function reset() {
  if (!confirm('Hapus perubahan demo dan pulihkan enam rit contoh?')) return
  unreadable.value = false
  trips.value = samples()
  clear()
  persist()
}
function edit(t = emptyTrip()) {
  editing.value = { ...t }
  editor.value?.showModal()
  editor.value?.scrollTo(0,0)
}
function save() {
  if (!validAmounts(editing.value)) return
  const t = { ...editing.value }
  t.settled = t.done && !!draft.value.balance && t.settled
  if (exists.value) trips.value = trips.value.map(row => row.id === t.id ? t : row)
  else trips.value.unshift(t)
  if (!rows.value.some(row => row.id === t.id)) clear()
  persist()
  editor.value?.close()
}
function remove() {
  if (!confirm('Hapus rit ini?')) return
  trips.value = trips.value.filter(t => t.id !== editing.value.id)
  persist()
  editor.value?.close()
}
async function copy() {
  try {
    await navigator.clipboard.writeText(report(rows.value))
    feedback.value = 'Tersalin. Tempel di WhatsApp untuk berbagi.'
  } catch {
    message.value?.select()
    feedback.value = 'Gunakan perintah Salin pada teks yang dipilih.'
  }
}
const format = ref<'xlsx' | 'csv'>('xlsx')
const exporting = ref(false)
const exportError = ref('')

async function download() {
  const selected = rows.value
  const filename = 'rit-' + today()
  exportError.value = ''
  if (format.value === 'xlsx') {
    exporting.value = true
    try {
      const { downloadExcel } = await import('./excel')
      await downloadExcel(selected, filename + '.xlsx')
    } catch {
      exportError.value = 'Ekspor Excel gagal. Coba lagi atau pilih CSV.'
    } finally {
      exporting.value = false
    }
    return
  }
  const link = document.createElement('a')
  link.href = URL.createObjectURL(new Blob(['\ufeff',csv(rows.value)], { type: 'text/csv;charset=utf-8' }))
  link.download = filename + '.csv'
  link.click()
  setTimeout(() => URL.revokeObjectURL(link.href), 5000)
}
</script>

<template>
  <div lang="id" class="trucking min-h-screen bg-gray-50 text-gray-900 dark:bg-gray-900 dark:text-gray-100">
    <header class="bg-slate-900 text-white">
      <div class="mx-auto max-w-7xl flex flex-wrap items-center justify-between gap-4 px-4 py-5 sm:px-6">
        <div>
          <p class="text-orange-300 text-xs font-semibold tracking-widest">CV Rifki Jaya · SIMULASI</p>
          <h1 class="text-2xl font-bold mt-1">Rit dan Uang Jalan</h1>
        </div>
        <div class="flex flex-wrap gap-2">
          <button :disabled="!rows.length" @click="feedback = ''; preview?.showModal()">Laporan WhatsApp</button>
          <button class="primary" @click="edit()">＋ Tambah rit</button>
        </div>
      </div>
    </header>
    <main class="mx-auto max-w-7xl space-y-5 p-4 sm:p-6">
      <p v-if="storageError" role="alert" class="rounded-lg bg-amber-100 p-3 text-amber-950">{{ storageError }}</p>
      <div class="filters flex flex-wrap items-center gap-2">
        <input v-model="query" class="grow basis-56" type="search" aria-label="Cari rit" placeholder="Cari rute, sopir, atau plat…">
        <input v-model="date" type="date" aria-label="Tanggal rit">
        <select v-model="status" aria-label="Status rit">
          <option v-for="s in ['Semua status','Selesai','Di jalan','Selisih tertunda','Margin negatif']" :key="s">{{ s }}</option>
        </select>
        <button @click="clear">Hapus filter</button>
      </div>
      <div class="metrics grid grid-cols-2 gap-3 xl:grid-cols-4">
        <StatCard title="Rit selesai" :value="totals.finished.length" :subtitle="(rows.length-totals.finished.length) + ' rit di jalan'" />
        <StatCard title="Pendapatan" :value="rp(totals.revenue)" subtitle="Tarif rit selesai" />
        <StatCard title="Biaya perjalanan" :value="rp(totals.costs)" subtitle="Sopir + kantor · rit selesai" />
        <StatCard :class="totals.margin < 0 ? 'loss' : 'gain'" title="Margin langsung" :value="rp(totals.margin)" subtitle="Bukan laba bersih · belum termasuk biaya tetap dan pajak" />
      </div>
      <div class="grid gap-4 lg:grid-cols-3">
        <BaseCard class="lg:col-span-2">
          <template #header><h2>Tarif dan biaya (Rp) · {{ chart.labels.length }} dari {{ totals.finished.length }} rit selesai</h2></template>
          <BarChart v-if="chart.labels.length" :data="chart" :height="195" />
          <p v-else>Belum ada rit selesai dalam pilihan ini.</p>
        </BaseCard>
        <BaseCard>
          <template #header><h2>Selisih tertunda ({{ totals.pending.length }})</h2></template>
          <div class="max-h-52 overflow-auto space-y-2">
            <button v-for="t in totals.pending" :key="t.id" class="pending w-full text-left" @click="edit(t)">
              {{ t.driver }} · {{ t.plate }} →
              <span :class="amounts(t).balance < 0 ? 'pay' : 'collect'" class="block">{{ settlement(t) }}</span>
            </button>
            <p v-if="!totals.pending.length">Tidak ada selisih tertunda dalam pilihan ini.</p>
          </div>
        </BaseCard>
      </div>
      <BaseCard flush>
        <template #header>
          <div class="flex flex-wrap gap-2 items-center justify-between">
            <h2>Daftar rit ({{ rows.length }})</h2>
            <div class="flex gap-2">
              <select v-model="format" aria-label="Format ekspor" :disabled="exporting">
                <option value="xlsx">Excel (.xlsx)</option>
                <option value="csv">CSV</option>
              </select>
              <button :disabled="!rows.length || exporting" @click="download">{{ exporting ? 'Menyiapkan…' : 'Ekspor ↓' }}</button>
            </div>
            <p v-if="exportError" role="alert">{{ exportError }}</p>
          </div>
        </template>
        <div class="overflow-x-auto">
          <table class="w-full text-sm text-left">
            <thead><tr><th>Rute</th><th>Armada</th><th>Status &amp; kas</th><th>Tarif</th><th>Biaya</th><th>Margin</th><th>Detail</th></tr></thead>
            <tbody>
              <tr v-for="t in rows" :key="t.id">
                <td>{{ t.origin }} → {{ t.destination }}<small>{{ t.date }}</small></td>
                <td>{{ t.plate }}<small>{{ t.driver }}</small></td>
                <td><span class="state" :class="{ moving: !t.done }">{{ t.done ? 'Selesai' : 'Di jalan' }}</span><small>{{ settlement(t) }}</small></td>
                <td data-title="Tarif">{{ rp(t.fare) }}</td><td data-title="Biaya">{{ rp(amounts(t).cost) }}</td>
                <td data-title="Margin" :class="amounts(t).margin < 0 ? 'text-red-500' : 'text-emerald-600'">{{ t.done ? rp(amounts(t).margin) : '—' }}</td>
                <td><button :aria-label="'Ubah rit ' + t.driver" @click="edit(t)">Ubah</button></td>
              </tr>
            </tbody>
          </table>
          <p v-if="!rows.length" class="p-5">{{ trips.length ? 'Tidak ada rit yang sesuai. Coba hapus filter.' : 'Belum ada rit. Tambah rit atau pulihkan data contoh.' }}</p>
        </div>
      </BaseCard>
      <footer class="flex flex-wrap justify-between gap-3 text-sm">
        <p>Data simulasi hanya di browser ini. Laporan dan ekspor mengikuti filter.</p>
        <button @click="reset">Pulihkan data contoh</button>
      </footer>
    </main>
    <dialog ref="editor" aria-label="Formulir rit">
      <form class="space-y-4" @submit.prevent="save">
        <div class="flex justify-between items-center">
          <h2>{{ exists ? 'Detail rit' : 'Tambah rit' }}</h2>
          <button type="button" @click="editor?.close()">Batal</button>
        </div>
        <div class="grid grid-cols-2 gap-3">
          <label v-for="(label,k) in labels" :key="k">{{ label }}
            <input v-model.trim="editing[k]" @input="k === 'driver' && (editing.settled = false)" required maxlength="60" pattern=".*\S.*">
          </label>
          <label>Tanggal rit<input v-model="editing.date" required type="date" :max="today()"></label>
          <label>Status<select v-model="editing.done" @change="editing.settled = false">
            <option :value="false">Di jalan</option><option :value="true">Selesai</option>
          </select></label>
        </div>
        <h2>Rincian biaya dan tarif (Rp)</h2><p class="text-sm">Masukkan rupiah bulat dari 0 hingga {{ rp(maxAmount) }}. Uang jalan bukan biaya tambahan.</p>
        <div class="grid grid-cols-2 gap-3">
          <label v-for="(label,k) in fields" :key="k">{{ label }}
            <input v-model.number="editing[k]" required type="number" inputmode="numeric" min="0" :max="maxAmount" step="1"
              @input="resetSettlement(k)">
          </label>
        </div>
        <div v-if="validAmounts(editing)" class="rounded-lg bg-slate-900 p-4 text-white">
          <p>Biaya rit {{ rp(draft.cost) }} · Margin langsung {{ rp(draft.margin) }}</p>
          <p>Pengeluaran sopir {{ rp(draft.spent) }}</p>
          <strong class="text-orange-300">{{ settlement({ ...editing, settled: false }) }}</strong>
        </div>
        <label v-if="validAmounts(editing) && editing.done && draft.balance" class="block">
          <input v-model="editing.settled" type="checkbox"> {{ draft.balance > 0 ? 'Sopir sudah mengembalikan sisa uang' : 'Kantor sudah mengganti kekurangan' }}
        </label>
        <div class="flex gap-2 justify-end">
          <button v-if="exists" type="button" @click="remove">Hapus rit</button>
          <button class="primary">Simpan rit</button>
        </div>
      </form>
    </dialog>
    <dialog ref="preview" aria-label="Laporan WhatsApp">
      <h2>Laporan WhatsApp</h2><p class="text-sm">Salin dan kirim secara manual. Laporan mengikuti filter aktif.</p>
      <textarea ref="message" class="my-4 w-full" readonly rows="14" aria-label="Teks laporan" :value="report(rows)"></textarea>
      <p role="status">{{ feedback }}</p>
      <button @click="preview?.close()">Tutup</button>
      <button class="primary ml-2" @click="copy">Salin laporan</button>
    </dialog>
  </div>
</template>

<style scoped>
h2,button,th { font-weight: 600 }
button,input:not([type=checkbox]),select,textarea {
  border: 1px solid #94a3b875; border-radius: .55rem; padding: .55rem .8rem; min-width: 0; font-size: .9rem;
}
button { cursor:pointer }
button:hover { background-color:#94a3b82b }
button:disabled { opacity:.45; cursor:default }
button.primary:hover { background:#ffa55e }
button.primary { background:#ff913d; color:#0f172a }
select option { background:white; color:#0f172a }
td,th { padding:.9rem 1rem; border-bottom:1px solid #94a3b833 }
small { display:block; opacity:.75; font-size:.8rem }
dialog { margin:auto; width:min(95vw,620px); max-height:90dvh; border-radius:1rem; padding:1.25rem; color:#0f172a; background:white }
dialog::backdrop { background:#020617aa }
label { font-size:.85rem; font-weight:500; min-width:0 }
label input:not([type=checkbox]), label select { display:block; margin-top:.3rem; width:100% }
.trucking :deep(h3) { overflow-wrap:anywhere }

.trucking { font-variant-numeric:tabular-nums; overflow-wrap:anywhere }
:focus-visible { outline:3px solid #3985cf; outline-offset:2px }
.gain :deep(h3), .collect { color:#047857 }
.loss :deep(h3), .pay { color:#be123c }
.pending { border-left:4px solid #94a3b8 }
.state { display:inline-block; padding:.1rem .5rem; border-radius:.4rem; background:#d1fae5; color:#065f46; font-weight:600 }
.moving { background:#dbeafe; color:#1e40af }
thead { background:#94a3b815 }
th:nth-child(n+4),td:nth-child(n+4) { text-align:right }
td:first-child { font-weight:600 }
td { overflow-wrap:anywhere }
td[data-title] { white-space:nowrap }
td small { font-weight:400 }
td button { color:#2563eb }
.dark .gain :deep(h3), .dark .collect { color:#6ee7b7 }
.dark .loss :deep(h3), .dark .pay { color:#fda4af }
.dark td button { color:#93c5fd }
@media(max-width:1023px) {
  table,tbody { display:block }
  thead { display:none }
  tr { display:grid; grid-template-columns:1fr auto; gap:.5rem; padding:1rem; border-bottom:1px solid #94a3b855 }
  td { white-space:normal; padding:0; border:0; min-width:0 }
  td:last-child { grid-area:1/2 }
  td:nth-child(2),td:nth-child(3),td[data-title] { grid-column:1/-1; display:flex; justify-content:space-between; gap:.5rem; align-items:center; flex-wrap:wrap }
  td[data-title]::before { content:attr(data-title); color:inherit; font-weight:400 }
  td[data-title] { font-weight:600; white-space:normal }
}
@media(max-width:639px) {
  .metrics > div { padding:.75rem; min-width:0 }
  .metrics :deep(h3) { font-size:clamp(.85rem,4.1vw,1.25rem); line-height:1.4 }
  .filters > * { flex:1 1 44%; width:100% }
  .filters input[type=search],.filters button { flex-basis:100% }
  dialog { padding:1rem }
  label input:not([type=checkbox]),label select { padding:.55rem .35rem; font-size:1rem }
}
</style>
