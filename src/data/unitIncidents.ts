export type UnitIncident = {
  unit: string
  title: string
  category: string
  evidence: string
  action: string
  source: string
  icon: 'droplets' | 'waves' | 'gauge' | 'wrench' | 'zap'
  priority: 'High' | 'Medium' | 'Low'
  contributesToFaultScore: boolean
}

// All entries are synthetic demonstration tickets. Only the first three are
// correlated with Lakeview's seeded shared-stack evidence score.
export const lakeviewUnitIncidents: UnitIncident[] = [
  { unit: 'B-204', title: 'Reduced water pressure', category: 'Hydraulic · shared stack', evidence: 'Tenant pressure report correlated with the elevated building-inlet flow.', action: 'Check the floor isolation valve, branch pressure and nearby joints.', source: 'Correlated sensor + tenant evidence', icon: 'droplets', priority: 'High', contributesToFaultScore: true },
  { unit: 'B-304', title: 'Dampness near bathroom wall', category: 'Physical condition · moisture', evidence: 'Later synthetic inspection records moisture; the source has not been established.', action: 'Trace the bathroom supply and waste lines; moisture-map the wall before opening finishes.', source: 'Later inspection observation', icon: 'waves', priority: 'High', contributesToFaultScore: true },
  { unit: 'B-404', title: 'Abnormal after-hours draw', category: 'Hydraulic · apartment branch', evidence: 'Apartment is on the same reported stack; no apartment-level submeter reading is supplied.', action: 'Inspect fixtures and compare a temporary branch meter with the building inlet.', source: 'Shared-stack correlation only', icon: 'gauge', priority: 'Medium', contributesToFaultScore: true },
  { unit: 'B-103', title: 'Balcony drain blockage report', category: 'Maintenance · drainage', evidence: 'Illustrative synthetic tenant ticket; not used in the water fault score.', action: 'Clear the balcony drain, perform a controlled water test and photograph the outlet.', source: 'Illustrative synthetic ticket', icon: 'wrench', priority: 'Medium', contributesToFaultScore: false },
  { unit: 'B-202', title: 'Intermittent corridor lighting', category: 'Maintenance · electrical', evidence: 'Illustrative synthetic tenant ticket; no electrical sensor data is represented.', action: 'Inspect the corridor circuit, protective device and fitting connections; record test results.', source: 'Illustrative synthetic ticket', icon: 'zap', priority: 'Low', contributesToFaultScore: false },
]
