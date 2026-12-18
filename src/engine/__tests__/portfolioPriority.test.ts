import { describe, expect, it } from 'vitest'
import { properties } from '../../data/demoData'
import { initialWorkOrders } from '../../data/demoData'
import { calculatePortfolioPriority } from '../portfolioPriority'

describe('portfolio review-priority heuristic', () => {
  it('keeps the internally consistent reference case at monitor priority', () => {
    const result = calculatePortfolioPriority(properties[0], false, initialWorkOrders)
    expect(result.tier).toBe('Monitor')
    expect(result.score).toBe(0)
  })

  it('raises the document-audit property because it has high findings and packet gaps', () => {
    const result = calculatePortfolioPriority(properties[1], false, initialWorkOrders)
    expect(result.tier).toBe('Immediate review')
    expect(result.breakdown.missingDocuments).toBe(1)
    expect(result.breakdown.highFindings).toBe(2)
  })

  it('raises the active operations case and reduces the score when its anomaly is cleared', () => {
    const active = calculatePortfolioPriority(properties[2], true, initialWorkOrders)
    const cleared = calculatePortfolioPriority(properties[2], false, initialWorkOrders)
    expect(active.score - cleared.score).toBe(20)
    expect(active.nextAction).toContain('shared water infrastructure')
  })

  it('caps the display score at 100', () => {
    const overloaded = { ...properties[1], findings: Array.from({ length: 20 }, (_, index) => ({ ...properties[1].findings[0], id: `TEST-${index}` })) }
    expect(calculatePortfolioPriority(overloaded, true, []).score).toBe(100)
  })
})
