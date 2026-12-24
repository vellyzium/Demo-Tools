<script setup lang="ts">
import { computed, ref } from 'vue'
import { BaseCard, StatCard } from '@purdia/ui'
import { BarChart } from '@purdia/charts'
import { amounts, csv, emptyTrip, fields, report, rp, samples, settlement, summary, today } from './trips'
import type { Trip } from './trips'

const key = 'demo-tools.trucking.v1'
const local = ref(true)
function load(): Trip[] {
  try {
    const saved = localStorage.getItem(key)
    if (saved) {
      const parsed = JSON.parse(saved)
      if (Array.isArray(parsed) && parsed.every(t => t && Object.keys(emptyTrip()).every(k =>
        typeof t[k] === typeof emptyTrip()[k as keyof Trip]))) return parsed
    }
  } catch { local.value = false }
  return samples()
}
const trips = ref(load())
const query = ref('')
const status = ref('Semua status')
const date = ref('')
const editing = ref(emptyTrip())
const editor = ref<HTMLDialogElement>()
const preview = ref<HTMLDialogElement>()
const message = ref<HTMLTextAreaElement>()
const feedback = ref('')
const labels = { origin: 'Asal', destination: 'Tujuan', plate: 'Nomor polisi', driver: 'Sopir' }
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
  try {
    localStorage.setItem(key, JSON.stringify(trips.value))
    local.value = true
  } catch { local.value = false }
}
function reset() {
  if (!confirm('Hapus perubahan demo dan pulihkan enam rit contoh?')) return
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
function download() {
  const link = document.createElement('a')
  link.href = URL.createObjectURL(new Blob(['\ufeff',csv(rows.value)], { type: 'text/csv;charset=utf-8' }))
  link.download = 'rit-' + today() + '.csv'
  link.click()
  setTimeout(() => URL.revokeObjectURL(link.href), 5000)
}
</script>

<template>
  <div class="trucking min-h-screen bg-gray-50 text-gray-900 dark:bg-gray-900 dark:text-gray-100">
    <header class="bg-slate-900 text-white">
      <div class="mx-auto max-w-7xl flex flex-wrap items-center justify-between gap-4 px-4 py-5 sm:px-6">
        <div>
          <p class="text-orange-300 text-xs font-semibold tracking-widest">CV ARMADA JAYA · SIMULASI</p>
          <h1 class="text-2xl font-bold mt-1">Rit &amp; uang jalan</h1>
        </div>
        <div class="flex flex-wrap gap-2">
          <button :disabled="!rows.length" @click="feedback = ''; preview?.showModal()">Laporan WhatsApp</button>
          <button class="primary" @click="edit()">＋ Tambah rit</button>
        </div>
      </div>
    </header>
    <main class="mx-auto max-w-7xl space-y-5 p-4 sm:p-6">
      <div class="flex flex-wrap items-center gap-2">
        <input v-model="query" class="grow" type="search" aria-label="Cari rit" placeholder="Cari rute, sopir, atau plat…">
        <input v-model="date" type="date" aria-label="Tanggal rit">
        <select v-model="status" aria-label="Status rit">
          <option v-for="s in ['Semua status','Selesai','Di jalan','Selisih tertunda','Margin negatif']" :key="s">{{ s }}</option>
        </select>
        <button @click="clear">Hapus filter</button>
      </div>
      <div class="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard title="Rit selesai" :value="totals.finished.length" :subtitle="(rows.length-totals.finished.length) + ' rit di jalan'" />
        <StatCard title="Pendapatan" :value="rp(totals.revenue)" subtitle="Tarif rit selesai" />
        <StatCard title="Biaya perjalanan" :value="rp(totals.costs)" subtitle="Sopir + kantor · rit selesai" />
        <StatCard title="Estimasi margin" :value="rp(totals.margin)" subtitle="Sebelum biaya tetap & pajak" />
      </div>
      <div class="grid gap-4 lg:grid-cols-3">
        <BaseCard class="lg:col-span-2">
          <template #header><h2>Tarif dan biaya · {{ chart.labels.length }} rit selesai pertama</h2></template>
          <BarChart v-if="chart.labels.length" :data="chart" :height="195" />
          <p v-else>Belum ada rit selesai dalam pilihan ini.</p>
        </BaseCard>
        <BaseCard>
          <template #header><h2>Selisih tertunda ({{ totals.pending.length }})</h2></template>
          <div class="max-h-52 overflow-auto space-y-2">
            <button v-for="t in totals.pending" :key="t.id" class="w-full text-left" @click="edit(t)">
              {{ t.driver }} · {{ t.plate }} →
              <span class="block font-normal">{{ settlement(t) }}</span>
            </button>
            <p v-if="!totals.pending.length">Tidak ada selisih tertunda dalam pilihan ini.</p>
          </div>
        </BaseCard>
      </div>
      <BaseCard flush>
        <template #header>
          <div class="flex flex-wrap gap-2 items-center justify-between">
            <h2>Daftar rit ({{ rows.length }})</h2>
            <button :disabled="!rows.length" @click="download">Ekspor CSV ↓</button>
          </div>
        </template>
        <div class="overflow-x-auto">
          <table class="w-full text-sm text-left whitespace-nowrap">
            <thead><tr><th>Rute</th><th>Armada</th><th>Status &amp; kas</th><th>Tarif</th><th>Biaya</th><th>Margin</th><th>Detail</th></tr></thead>
            <tbody>
              <tr v-for="t in rows" :key="t.id">
                <td>{{ t.origin }} → {{ t.destination }}<small>{{ t.date }}</small></td>
                <td>{{ t.plate }}<small>{{ t.driver }}</small></td>
                <td>{{ t.done ? 'Selesai' : 'Di jalan' }}<small>{{ settlement(t) }}</small></td>
                <td>{{ rp(t.fare) }}</td><td>{{ rp(amounts(t).cost) }}</td>
                <td :class="amounts(t).margin < 0 ? 'text-red-500' : 'text-emerald-600'">{{ t.done ? rp(amounts(t).margin) : '—' }}</td>
                <td><button @click="edit(t)">Ubah</button></td>
              </tr>
            </tbody>
          </table>
          <p v-if="!rows.length" class="p-5">Tidak ada rit yang sesuai.</p>
        </div>
      </BaseCard>
      <footer class="flex flex-wrap justify-between gap-3 text-sm">
        <p>{{ local ? 'Data simulasi hanya di browser ini.' : 'Penyimpanan gagal. Ekspor sebelum menutup.' }} Laporan dan CSV mengikuti filter.</p>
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
            <input v-model.trim="editing[k]" required maxlength="60" pattern=".*\S.*">
          </label>
          <label>Tanggal rit<input v-model="editing.date" required type="date" :max="today()"></label>
          <label>Status<select v-model="editing.done" @change="editing.settled = false">
            <option :value="false">Di jalan</option><option :value="true">Selesai</option>
          </select></label>
        </div>
        <h2>Rincian rupiah</h2>
        <div class="grid grid-cols-2 gap-3">
          <label v-for="(label,k) in fields" :key="k">{{ label }}
            <input v-model.number="editing[k]" required type="number" inputmode="numeric" min="0" max="99999999999"
              @input="resetSettlement(k)">
          </label>
        </div>
        <div class="rounded-lg bg-slate-900 p-4 text-white">
          <p>Biaya rit {{ rp(draft.cost) }} · Margin {{ rp(draft.margin) }}</p>
          <p>Pengeluaran sopir {{ rp(draft.spent) }}</p>
          <strong class="text-orange-300">{{ settlement({ ...editing, settled: false }) }}</strong>
        </div>
        <label v-if="editing.done && draft.balance" class="block">
          <input v-model="editing.settled" type="checkbox"> Selisih sudah dibayarkan
        </label>
        <div class="flex gap-2 justify-end">
          <button v-if="exists" type="button" @click="remove">Hapus rit</button>
          <button class="primary">Simpan rit</button>
        </div>
      </form>
    </dialog>
    <dialog ref="preview" aria-label="Laporan WhatsApp">
      <h2>Laporan WhatsApp</h2>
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
button.primary { background:#ff913d; color:#0f172a }
select option { background:white; color:#0f172a }
td,th { padding:.9rem 1rem; border-bottom:1px solid #94a3b833 }
small { display:block; opacity:.75; font-size:.8rem }
dialog { margin:auto; width:min(95vw,620px); max-height:90dvh; border-radius:1rem; padding:1.25rem; color:#0f172a; background:white }
dialog::backdrop { background:#020617aa }
label { font-size:.85rem; font-weight:500; min-width:0 }
label input:not([type=checkbox]), label select { display:block; margin-top:.3rem; width:100% }
.trucking :deep(h3) { overflow-wrap:anywhere }
</style>
