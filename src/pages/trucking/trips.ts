export const fields = {
  fare: 'Tarif angkut', advance: 'Uang jalan diberikan',
  fuel: 'Solar', toll: 'Tol', handling: 'Bongkar muat',
  other: 'Lainnya (sopir)', office: 'Dibayar langsung oleh kantor',
}
export type Trip = Record<keyof typeof fields, number> & {
  id: string
  date: string
  origin: string
  destination: string
  plate: string
  driver: string
  done: boolean
  settled: boolean
}

export const rp = (amount: number) =>
  (amount < 0 ? '−' : '') + 'Rp' + Math.abs(amount).toLocaleString('id-ID')

export function today() {
  const d = new Date()
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10)
}

export function emptyTrip(): Trip {
  return {
    id: Date.now().toString(), date: today(), origin: '', destination: '', plate: '', driver: '',
    done: false, settled: false, fare: 0, advance: 0, fuel: 0, toll: 0, handling: 0, other: 0, office: 0,
  }
}


export const maxAmount = 99999999999
export const labels = { origin: 'Asal', destination: 'Tujuan', plate: 'Nomor polisi', driver: 'Sopir' }

export function validAmounts(t: Trip) {
  return (Object.keys(fields) as (keyof typeof fields)[]).every(key =>
    Number.isSafeInteger(t[key]) && t[key] >= 0 && t[key] <= maxAmount)
}

export function readTrips(raw: string): Trip[] {
  const rows = JSON.parse(raw)
  const ids = new Set<string>()
  if (!Array.isArray(rows)) throw new Error('Format data tidak sesuai')
  for (const t of rows) {
    if (!t || typeof t.id !== 'string' || !t.id || ids.has(t.id) ||
      typeof t.done !== 'boolean' || typeof t.settled !== 'boolean' ||
      typeof t.date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(t.date) ||
      new Date(t.date).toISOString().slice(0, 10) !== t.date ||
      !Object.keys(labels).every(k => typeof t[k] === 'string' && t[k].trim()) ||
      !validAmounts(t)) throw new Error('Data rit tidak valid')
    ids.add(t.id)
  }
  return rows
}

export function samples(): Trip[] {
  function trip(id: string, origin: string, destination: string, plate: string, driver: string,
    fare: number, advance: number, fuel: number, toll: number, handling: number, other: number,
    office: number, done = true): Trip {
    return { id, origin, destination, plate, driver, date: today(), done, settled: false,
      fare, advance, fuel, toll, handling, other, office }
  }
  return [
    trip('1','Bekasi','Surabaya','B 9857 KCU','Dedi',8500000,4800000,3100000,1520000,350000,130000,1700000),
    trip('2','Cirebon','Semarang','E 8321 KT','Agus',3400000,2200000,1220000,520000,200000,60000,500000),
    trip('3','Jakarta','Bandung','B 9214 TX','Yusuf',2500000,1300000,700000,390000,150000,60000,400000),
    trip('4','Karawang','Malang','T 8735 AA','Hendra',10100000,5760000,3400000,1800000,400000,160000,1490000),
    trip('5','Tangerang','Solo','B 9132 JW','Imam',6800000,4200000,1500000,800000,0,0,0,false),
    trip('6','Bogor','Cirebon','F 8729 KL','Asep',3200000,1800000,750000,150000,0,0,0,false),
  ]
}

export function amounts(t: Trip) {
  const spent = Number(t.fuel) + Number(t.toll) + Number(t.handling) + Number(t.other)
  const cost = spent + Number(t.office)
  const balance = t.advance - spent
  return { spent, cost, balance, margin: t.fare - cost, pending: t.done && !t.settled && balance !== 0 }
}

export function settlement(t: Trip) {
  const { balance } = amounts(t)
  if (!t.done) return 'Belum final'
  if (!balance) return 'Pas'
  if (t.settled) return 'Lunas'
  return (balance > 0 ? 'Sopir kembalikan ' : 'Kantor ganti ') + rp(Math.abs(balance))
}

export function summary(rows: Trip[]) {
  const finished = rows.filter(t => t.done)
  const pending = finished.filter(t => amounts(t).pending)
  const revenue = finished.reduce((sum,t) => sum + t.fare, 0)
  const costs = finished.reduce((sum,t) => sum + amounts(t).cost, 0)
  return { finished, pending, revenue, costs, margin: revenue - costs }
}

export function report(rows: Trip[]) {
  const { finished, pending, revenue, costs, margin } = summary(rows)
  return [
    '*CV Rifki Jaya • Simulasi*',
    'Tanggal rit: ' + [...new Set(rows.map(t => t.date))].sort().join(', '),
    finished.length + ' rit selesai • ' + (rows.length - finished.length) + ' di jalan',
    '', '*Rit selesai*', 'Pendapatan: ' + rp(revenue), 'Biaya perjalanan: ' + rp(costs),
    'Margin langsung: ' + rp(margin), 'Belum termasuk biaya tetap dan pajak.',
    '', '*Penyelesaian uang jalan (' + pending.length + ')*',
    ...(!pending.length ? ['Tidak ada selisih tertunda.'] : []),
    ...pending.map(t => t.plate + ' • ' + t.driver + ' • ' + settlement(t)),
  ].join('\n')
}

export function exportRows(rows: Trip[]) {
  const keys = Object.keys(fields) as (keyof typeof fields)[]
  return [
    ['Tanggal','Asal','Tujuan','Plat','Sopir','Status',...Object.values(fields),'Biaya rit','Margin selesai','Selisih awal','Penyelesaian'],
    ...rows.map(t => [t.date,t.origin,t.destination,t.plate,t.driver,t.done ? 'Selesai' : 'Di jalan',
      ...keys.map(key => t[key]),amounts(t).cost,t.done ? amounts(t).margin : '',amounts(t).balance,settlement(t)]),
  ]
}

export function csv(rows: Trip[]) {
  return exportRows(rows).map(row => row.map(value => {
    const prefix = typeof value === 'string' && /^\s*[=+@-]/.test(value) ? "'" : ''
    return '"' + prefix + String(value).replaceAll('"','""') + '"'
  }).join(',')).join('\r\n')
}
