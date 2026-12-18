export interface Observation { id: string; date: string; location: string; condition: string; source: string }

export function assessEvidenceDrift(previous: Observation, incoming: Observation) {
  const sameLocation = previous.location.trim().toLowerCase() === incoming.location.trim().toLowerCase()
  const changedCondition = previous.condition.trim().toLowerCase() !== incoming.condition.trim().toLowerCase()
  const driftDetected = sameLocation && changedCondition
  return {
    driftDetected,
    previous,
    incoming,
    affectedAssessment: driftDetected ? 'The earlier condition assessment is outdated for this location and should be reassessed.' : 'No direct condition change is identified from these two observations.',
    note: 'This comparison identifies a change in recorded observations. It does not establish the cause of the change.',
  }
}
