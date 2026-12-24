import { describe, it, expect } from 'vitest'
import { workbookRows } from '../excel'
import { readTrips, validAmounts, amounts, csv, emptyTrip, report, samples, settlement, summary } from '../trips'

describe('Trucking demo', () => {
  it('exports selected rows with numeric rupiah, literal text and blank ongoing margins', () => {
    const rows = workbookRows(samples().filter(t => ['Dedi', 'Imam'].includes(t.driver))
      .map(t => ({ ...t, driver: '=1+1' })))
    expect(rows).toHaveLength(3)
    expect(rows[1]?.[4]).toMatchObject({ type: String, value: '=1+1' })
    expect(rows[1]?.[14]).toMatchObject({ type: Number, value: 1700000 })
    expect(rows[2]?.[14]).toBeNull()
  })
  it('excludes ongoing trips and reconciles the sample report', () => {
    const result = summary(samples())
    expect(result.revenue).toBe(24500000)
    expect(result.costs).toBe(18250000)
    expect(result.margin).toBe(6250000)
    expect(result.pending.length).toBe(2)
    expect(report(samples())).toContain('Rp6.250.000')
  })
  it('keeps advances and settlements out of costs', () => {
    const t = { ...emptyTrip(), done:true, advance:500, fuel:700, office:100, fare:750 }
    expect(amounts(t).margin).toBe(-50)
    expect(settlement(t)).toBe('Kantor ganti Rp200')
    t.advance = 800
    expect(settlement(t)).toBe('Sopir kembalikan Rp100')
    t.settled = true
    expect(amounts(t).pending).toBe(false)
    expect(amounts(t).margin).toBe(-50)
    t.done = false
    expect(summary([t]).costs).toBe(0)
  })
  it('exports only the selected trips and quotes spreadsheet formulas', () => {
    expect(csv([{ ...emptyTrip(), driver: '=2+2' }])).toContain("'=2+2")
    expect(summary([]).margin).toBe(0)
  })
})

describe('Trip reconciliation and persistence', () => {
  it('reconciles both parties without reducing the margin twice', () => {
    const rows = samples()
    const dedi = rows[0]!
    expect(summary(rows).finished).toHaveLength(4)
    dedi.toll += 100000
    expect(settlement(dedi)).toBe('Kantor ganti Rp400.000')
    expect(summary(rows).margin).toBe(6150000)
    dedi.settled = true
    expect(summary(rows).pending.map(settlement)).toEqual(['Sopir kembalikan Rp200.000'])
    expect(summary(rows).margin).toBe(6150000)
    expect(report(rows)).not.toContain('Dedi')
  })

  it('keeps balanced and unfinished trips out of pending payments', () => {
    const t = { ...emptyTrip(), done: true, advance: 10, fuel: 1, toll: 2, handling: 3, other: 4, office: 5 }
    expect(amounts(t)).toMatchObject({ spent: 10, cost: 15, balance: 0, margin: -15, pending: false })
    expect(settlement(t)).toBe('Pas')
    expect(summary([{ ...t, done: false, advance: 0 }]).pending).toEqual([])
  })

  it('preserves empty lists and rejects corrupt records', () => {
    const rows = samples()
    expect(readTrips('[]')).toEqual([])
    expect(readTrips(JSON.stringify(rows))).toEqual(rows)
    expect(() => readTrips(JSON.stringify([...rows, rows[0]]))).toThrow()
    for (const patch of [{driver:' '}, {date:'2026-02-30'}, {fuel:-1}, {fare:'500'}]) {
      expect(() => readTrips(JSON.stringify([{...rows[0], ...patch}]))).toThrow()
    }
  })

  it.each([-1, 0.5, NaN, Infinity, 100000000000])('rejects invalid toll %s', toll => {
    expect(validAmounts({...emptyTrip(), toll})).toBe(false)
  })
})
