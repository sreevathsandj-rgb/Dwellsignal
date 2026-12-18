export interface FaultInputs {
  baselineFlow: number
  currentFlow: number
  afterHoursMinutes: number
  affectedApartments: number
  meterImbalanceRatio: number
}

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, Number.isFinite(value) ? value : min))

export function analyseFault(input: FaultInputs) {
  const baseline = Math.max(0.01, input.baselineFlow)
  const ratio = Math.max(0, input.currentFlow) / baseline
  const flowScore = clamp(((ratio - 1.2) / 1.0) * 35, 0, 35)
  const persistenceScore = clamp((input.afterHoursMinutes / 60) * 20, 0, 20)
  const complaintScore = clamp(Math.max(0, input.affectedApartments - 1) * 12.5, 0, 25)
  const imbalanceScore = clamp((input.meterImbalanceRatio / 0.3) * 20, 0, 20)
  const total = Math.round(flowScore + persistenceScore + complaintScore + imbalanceScore)
  const excessLitresPerDay = Math.max(0, input.currentFlow - baseline) * 60 * 24
  const category = total >= 75 ? 'Critical' : total >= 50 ? 'High' : total >= 25 ? 'Moderate' : 'Normal'
  const likelyShared = input.affectedApartments >= 2 && flowScore >= 8 && persistenceScore >= 5
  return {
    total: clamp(total, 0, 100), category,
    flowScore: Math.round(flowScore), persistenceScore: Math.round(persistenceScore),
    complaintScore: Math.round(complaintScore), imbalanceScore: Math.round(imbalanceScore),
    excessLitresPerDay: Math.round(excessLitresPerDay),
    classification: likelyShared ? 'Probable shared-infrastructure fault' : input.currentFlow / baseline > 1.5 ? 'Possible individual or local fault' : 'No strong fault pattern',
    explanation: [
      `Main-flow anomaly contributes ${Math.round(flowScore)} / 35 points.`,
      `After-hours persistence contributes ${Math.round(persistenceScore)} / 20 points.`,
      `Correlated apartment complaints contribute ${Math.round(complaintScore)} / 25 points.`,
      `Meter imbalance contributes ${Math.round(imbalanceScore)} / 20 points.`,
    ],
  }
}
