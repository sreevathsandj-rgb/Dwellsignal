import { useMemo } from 'react'
import { ArrowLeft, FileDown, ShieldCheck } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useDemoStore } from '../store/DemoStore'
import { calculatePortfolioPriority } from '../engine/portfolioPriority'
import { PageHeader, StatusBadge } from '../components/Ui'

export default function DecisionBriefPage() {
  const { properties, workOrders, events, operationalAnomalies } = useDemoStore()
  const ranked = useMemo(() => properties.map((property) => {
    const anomalyActive = property.scenario === 'operations' ? (operationalAnomalies[property.id] ?? true) : false
    const telemetry = property.waterTelemetry
    const water = telemetry ? {
      baseline: telemetry.baselineFlowLpm,
      current: property.scenario === 'operations' ? (anomalyActive ? 3.7 : telemetry.baselineFlowLpm) : telemetry.currentFlowLpm,
      afterHours: property.scenario === 'operations' ? (anomalyActive ? 60 : 0) : telemetry.afterHoursMinutes,
      imbalance: property.scenario === 'operations' ? (anomalyActive ? 22 : 0) : telemetry.meterImbalancePercent,
      excess: Math.max(0, Math.round(((property.scenario === 'operations' && anomalyActive ? 3.7 : property.scenario === 'operations' ? telemetry.baselineFlowLpm : telemetry.currentFlowLpm) - telemetry.baselineFlowLpm) * 60 * 24)),
    } : null
    return {
      property, water,
      priority: calculatePortfolioPriority(property, anomalyActive, workOrders),
      activeOrders: workOrders.filter((order) => order.propertyId === property.id && order.status !== 'Resolved'),
    }
  }).sort((a, b) => b.priority.score - a.priority.score), [properties, workOrders, operationalAnomalies])
  const totalFindings = properties.reduce((sum, property) => sum + property.findings.filter((finding) => finding.status !== 'MATCH').length, 0)
  const timestamp = new Date().toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })
  return <div className="page-stack decision-brief-page">
    <PageHeader eyebrow="EVALUATOR / REVIEW OUTPUT" title="Portfolio decision brief" description="A consolidated snapshot of the seeded portfolio, priority findings, water telemetry and recommended next steps." actions={<><Link to="/" className="button button-secondary"><ArrowLeft size={15}/> Overview</Link><button type="button" className="button button-primary" onClick={() => window.print()}><FileDown size={15}/> Print / Save PDF</button></>} />
    <section className="brief-cover"><div><div className="eyebrow light">DWELLSIGNAL / EVIDENCE & LIFECYCLE INTELLIGENCE</div><h2>Portfolio review brief</h2><p>One view across documentary, physical and operational signals.</p><span>Generated {timestamp} · Fictional demonstration portfolio</span></div><div className="brief-mark"><ShieldCheck size={34}/><strong>3D + EVIDENCE</strong><small>CONNECTED PROPERTY RECORD</small></div></section>
    <div className="brief-kpis"><div><span>Properties</span><strong>{properties.length}</strong></div><div><span>Findings for review</span><strong>{totalFindings}</strong></div><div><span>Timeline events</span><strong>{events.length}</strong></div><div><span>Open work orders</span><strong>{workOrders.filter((order) => order.status !== 'Resolved').length}</strong></div></div>
    <section className="panel brief-table-panel"><div className="panel-heading"><div><h2>Portfolio comparison</h2><p>Sorted by transparent review priority, highest first.</p></div><StatusBadge status="Synthetic evidence"/></div><div className="brief-table-wrap"><table className="brief-table"><thead><tr><th>Property</th><th>Typology</th><th>Priority</th><th>Packet presence</th><th>Water inlet</th><th>Open orders</th></tr></thead><tbody>{ranked.map(({ property, priority, activeOrders, water }) => <tr key={property.id}><td><strong>{property.name}</strong><small>{property.locality} · {property.id}</small></td><td>{property.typology}</td><td><strong>{priority.score}/100</strong><small>{priority.tier}</small></td><td>{property.documents.filter((doc) => doc.status !== 'Missing').length}/{property.documents.length} supplied</td><td>{water ? `${water.current.toFixed(1)} / ${water.baseline.toFixed(1)} L/min` : 'Not configured'}</td><td>{activeOrders.length}</td></tr>)}</tbody></table></div></section>
    <section className="brief-property-grid">{ranked.map(({ property, priority, activeOrders, water }) => <article className="brief-property-card" key={property.id}><div className="brief-property-top"><div><div className="eyebrow">{property.id} · {property.locality.toUpperCase()}</div><h3>{property.name}</h3><span>{property.type}</span></div><strong>{priority.score}<small>/100</small></strong></div><div className="brief-progress"><i style={{ width: `${priority.score}%` }}/></div><div className="brief-tier">{priority.tier}</div><h4>Priority action</h4><p>{priority.nextAction}</p>{property.findings.filter((finding) => finding.status !== 'MATCH').slice(0, 3).map((finding) => <div className="brief-finding" key={finding.id}><b>{finding.severity}</b><span>{finding.title}</span></div>)}{water && <div className="brief-water"><span>Building inlet flow · synthetic sample</span><strong>{water.current.toFixed(1)} L/min</strong><small>Baseline {water.baseline.toFixed(1)} L/min · {water.afterHours} after-hours min · {water.imbalance}% meter imbalance</small>{water.excess > 0 && <small className="brief-water-impact">Estimated excess while active: {water.excess.toLocaleString('en-IN')} L/day</small>}{property.scenario === 'operations' && !water.excess && <small className="brief-water-impact">Flow returned to baseline in this browser's demo state.</small>}</div>}<div className="brief-card-footer"><span>{activeOrders.length} active work orders</span><Link to={`/properties/${property.slug}/${property.scenario === 'documents' ? 'due-diligence' : property.scenario === 'operations' ? 'operations' : 'evidence'}`}>Open workspace →</Link></div></article>)}</section>
    <section className="panel brief-method"><div className="eyebrow">HOW TO INTERPRET THIS BRIEF</div><h2>Evidence-led triage, not an automated verdict.</h2><p>The review-priority score is a transparent queue-ordering heuristic. It combines the severity of unresolved findings, missing or review-marked documents, active simulated anomalies and open high-priority work orders. It is not a legal clearance, valuation, probability of loss or structural-safety rating. “Packet presence” only counts files in this synthetic demo pack; it does not prove legal completeness.</p><div className="brief-disclaimer"><ShieldCheck size={17}/><span>All names, property addresses, documents, persons, measurements and sensor readings in this brief are fictional demonstration data. Validate real property records with the relevant authorities and qualified professionals.</span></div></section>
  </div>
}
