import { describe, it, expect } from 'vitest'
import { amounts, csv, emptyTrip, report, samples, settlement, summary } from '../trips'

describe('Trucking demo', () => {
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
