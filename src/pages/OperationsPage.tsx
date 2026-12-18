import { useState } from 'react'
import { Navigate, useParams } from 'react-router-dom'
import { Activity, AlertTriangle, CheckCircle2, ClipboardPlus, Droplets, Gauge, Waves, Wrench, Zap } from 'lucide-react'
import { useDemoStore } from '../store/DemoStore'
import { analyseFault } from '../engine/faultEngine'
import { InfoNote, PageHeader, StatCard, StatusBadge } from '../components/Ui'
import { lakeviewUnitIncidents } from '../data/unitIncidents'

export default function OperationsPage() {
  const { slug } = useParams()
  const { properties, addEvent, addWorkOrder, workOrders, operationalAnomalies, setOperationalAnomaly } = useDemoStore()
  const property = properties.find((item) => item.slug === slug)
  const [notice, setNotice] = useState('')

  if (!property) return <Navigate to="/404" replace />

  // Capture the narrowed identifier before defining callbacks. TypeScript does not
  // preserve optional-property narrowing reliably inside nested event handlers.
  const propertyId = property.id
  const isLakeviewCase = property.scenario === 'operations'
  const anomaly = isLakeviewCase ? (operationalAnomalies[propertyId] ?? true) : false

  const water = property.waterTelemetry
  const baselineFlow = water?.baselineFlowLpm ?? 0
  const currentFlow = isLakeviewCase ? (anomaly ? 3.7 : 2.0) : (water?.currentFlowLpm ?? baselineFlow)
  const afterHoursMinutes = isLakeviewCase ? (anomaly ? 60 : 0) : (water?.afterHoursMinutes ?? 0)
  const meterImbalance = isLakeviewCase ? (anomaly ? 0.22 : 0) : ((water?.meterImbalancePercent ?? 0) / 100)
  const affectedApartments = anomaly && isLakeviewCase ? 3 : 0
  const result = analyseFault({ baselineFlow, currentFlow, afterHoursMinutes, affectedApartments, meterImbalanceRatio: meterImbalance })
  const existing = workOrders.find((order) => order.propertyId === propertyId && order.id === 'WO-LR-SHARED-001')
  const excessLitresPerDay = Math.max(0, Math.round((currentFlow - baselineFlow) * 60 * 24))
  const ratioPercent = baselineFlow > 0 ? Math.round((currentFlow / baselineFlow) * 100) : 0

  function recordSample() {
    addEvent({
      id: `EV-${Date.now()}`,
      propertyId: propertyId,
      date: new Date().toISOString().slice(0, 10),
      title: 'Building inlet water-flow sample recorded',
      description: `Synthetic building-inlet sample: ${currentFlow.toFixed(1)} L/min against a ${baselineFlow.toFixed(1)} L/min reference baseline.`,
      type: 'Sensor',
      status: 'Recorded',
    })
    setNotice(`The ${currentFlow.toFixed(1)} L/min sample was added to the evidence timeline.`)
  }

  function trigger() {
    if (anomaly) {
      setNotice('The shared-pipeline scenario is already active.')
      return
    }
    setOperationalAnomaly(propertyId, true)
    addEvent({
      id: `EV-${Date.now()}`,
      propertyId: propertyId,
      date: new Date().toISOString().slice(0, 10),
      title: 'Simulated water telemetry anomaly',
      description: 'Main flow increased to 3.7 L/min and correlated tenant reports were added to the shared stack.',
      type: 'Sensor',
      status: 'Review required',
    })
    setNotice('New simulated sensor evidence recorded. The finding has been recalculated.')
  }

  function createOrder() {
    if (existing) {
      setNotice('A work order already exists for this demonstration alert.')
      return
    }
    addWorkOrder({
      id: 'WO-LR-SHARED-001',
      propertyId: propertyId,
      title: 'Inspect probable shared-pipeline fault',
      location: 'Block B · Vertical stack 1 · B-204 / B-304 / B-404',
      priority: 'Critical',
      status: 'Open',
      description: 'Abnormal after-hours main flow and three correlated tenant reports. Verify with physical inspection.',
    })
    addEvent({
      id: `EV-${Date.now()}`,
      propertyId: propertyId,
      date: new Date().toISOString().slice(0, 10),
      title: 'Priority maintenance work order created',
      description: 'A work order was generated from the correlated operational evidence.',
      type: 'Maintenance',
      status: 'Recorded',
    })
    setNotice('Work order created. Open the Maintenance module to progress it.')
  }

  const anomalyUnits = ['B-204', 'B-304', 'B-404']
  const unitIncidents = lakeviewUnitIncidents
  const incidentIcons = { droplets: Droplets, waves: Waves, gauge: Gauge, wrench: Wrench, zap: Zap }


  function createUnitIncidentOrder(incident: typeof lakeviewUnitIncidents[number]) {
    const orderId = `WO-LR-${incident.unit.replace('-', '')}-001`
    const alreadyExists = workOrders.some((order) => order.propertyId === propertyId && order.id === orderId)
    if (alreadyExists) {
      setNotice(`A work order already exists for ${incident.unit}.`)
      return
    }
    addWorkOrder({
      id: orderId,
      propertyId,
      title: `Investigate ${incident.title.toLowerCase()}`,
      location: `Block B · Apartment ${incident.unit}`,
      priority: incident.priority,
      status: 'Open',
      description: `${incident.evidence} Recommended action: ${incident.action}`,
    })
    addEvent({
      id: `EV-${Date.now()}-${incident.unit}`,
      propertyId,
      date: new Date().toISOString().slice(0, 10),
      title: `Apartment work order created · ${incident.unit}`,
      description: `${incident.title}. ${incident.action}`,
      type: 'Maintenance',
      status: 'Recorded',
    })
    setNotice(`Work order created for ${incident.unit}. Track it in Maintenance.`)
  }
  return <div className="page-stack">
    <PageHeader
      eyebrow={`${property.name.toUpperCase()} · OPERATIONAL TRUTH`}
      title="Operational intelligence"
      description="Review building-level water telemetry, tenant observations and the explainable fault-attribution result."
      actions={<StatusBadge status="Simulated telemetry" />}
    />
    <div className="stat-grid">
      <StatCard label="Baseline main flow" value={`${baselineFlow.toFixed(1)} L/min`} detail="Synthetic reference" icon={Gauge} />
      <StatCard label="Current main flow" value={`${currentFlow.toFixed(1)} L/min`} detail={anomaly ? 'Above sample baseline' : 'Seeded sample reading'} icon={Droplets} tone={anomaly ? 'amber' : 'teal'} />
      <StatCard label="After-hours flow" value={`${afterHoursMinutes} min`} detail="Scenario window" icon={Waves} />
      <StatCard label="Correlated apartments" value={affectedApartments} detail="Same vertical stack" icon={Activity} tone="purple" />
    </div>

    <section className="operations-grid">
      <div className="panel">
        <div className="panel-heading">
          <div><h2>Water monitoring</h2><p>{water?.coverage ?? 'Building inlet meter'} · L/min · {water?.monitoredStack ?? 'Main stack'}</p></div>
          <StatusBadge status={anomaly ? 'Anomaly detected' : 'Normal sample'} />
        </div>
        <div className="flow-comparison">
          <div className="flow-number"><span>Baseline</span><strong>{baselineFlow.toFixed(1)}</strong><small>L/min</small></div>
          <div className="flow-arrow">→</div>
          <div className={`flow-number ${anomaly ? 'alert' : ''}`}><span>Current</span><strong>{currentFlow.toFixed(1)}</strong><small>L/min</small></div>
        </div>
        <div className="meter-bars">
          <div><span>Baseline reference · 100%</span><div className="meter-track"><i style={{ width: '65%' }} /></div></div>
          <div><span>Current reading · {ratioPercent}% of baseline</span><div className="meter-track"><i className={anomaly ? 'red' : ''} style={{ width: `${Math.min(100, ratioPercent / 1.5)}%` }} /></div></div>
        </div>
        <div className="building-anomaly-metrics operations-water-metrics">
          <div><span>After-hours window</span><strong>{afterHoursMinutes} <small>min</small></strong></div>
          <div><span>Meter imbalance</span><strong>{Math.round(meterImbalance * 100)}<small>%</small></strong></div>
          <div><span>Daily excess estimate</span><strong>{excessLitresPerDay.toLocaleString('en-IN')} <small>L/day</small></strong></div>
        </div>
        <p className="muted-text water-profile-note">{water?.note ?? 'No water-flow profile is configured.'} The main meter is building-level telemetry; it is not a reading for each apartment.</p>
        <div className="scenario-actions">
          {isLakeviewCase ? <>
            <button className="button button-primary" onClick={trigger}><Activity size={16} /> {anomaly ? 'Anomaly scenario active' : 'Simulate next reading'}</button>
            <button className="button button-secondary" onClick={() => { setOperationalAnomaly(propertyId, false); setNotice('Sensor view returned to the baseline scenario. The twin status markers have been updated.') }}>Reset to normal</button>
          </> : <button className="button button-primary" onClick={recordSample}><CheckCircle2 size={16} /> Record current sample</button>}
        </div>
        {notice && <div className="inline-success"><CheckCircle2 size={15} />{notice}</div>}
      </div>

      <div className="panel">
        <div className="panel-heading"><div><h2>Fault attribution</h2><p>Explainable rule-based evidence score</p></div><StatusBadge status={result.category} /></div>
        <div className="score-ring-wrap">
          <div className={`score-ring ${result.category.toLowerCase()}`}><div><strong>{result.total}</strong><span>/100</span></div></div>
          <div><strong>{result.classification}</strong><p className="muted-text">Evidence score, not a calibrated probability.</p></div>
        </div>
        <div className="score-breakdown">
          {[{ label: 'Main-flow anomaly', value: result.flowScore, max: 35 }, { label: 'After-hours persistence', value: result.persistenceScore, max: 20 }, { label: 'Complaint cluster', value: result.complaintScore, max: 25 }, { label: 'Meter imbalance', value: result.imbalanceScore, max: 20 }].map((item) => <div className="score-row" key={item.label}><div><span>{item.label}</span><b>{item.value}/{item.max}</b></div><div className="score-track"><i style={{ width: `${item.value / item.max * 100}%` }} /></div></div>)}
        </div>
      </div>
    </section>

    {isLakeviewCase && <section className="panel alert-panel">
      <div className="panel-heading"><div><h2><AlertTriangle size={18} /> Apartment-level incidents & maintenance</h2><p>Five synthetic apartment tickets are mapped to specific units. Only the first three contribute to the shared-stack evidence score.</p></div><StatusBadge status={anomaly ? 'High priority' : 'Monitoring'} /></div>
      <div className="unit-incident-grid">
        {unitIncidents.map((incident) => {
          const Icon = incidentIcons[incident.icon]
          const sharedCoverage = anomaly && anomalyUnits.includes(incident.unit) && existing
          const individualOrder = workOrders.find((order) => order.propertyId === propertyId && order.id === `WO-LR-${incident.unit.replace('-', '')}-001`)
          return <article className="unit-incident-card" key={incident.unit}>
            <div className="unit-incident-top"><span className="unit-incident-icon"><Icon size={17}/></span><span className={`incident-priority ${incident.priority.toLowerCase()}`}>{incident.priority}</span></div>
            <div className="unit-incident-location">BLOCK B <b>{incident.unit}</b></div>
            <h3>{incident.title}</h3><p className="unit-incident-category">{incident.category}</p>
            <p>{incident.evidence}</p>
            <div className="unit-incident-action"><strong>Recommended action</strong><span>{incident.action}</span></div>
            <small className="unit-incident-source">{incident.source}</small>
            <button className="button button-secondary" onClick={() => createUnitIncidentOrder(incident)} disabled={Boolean(sharedCoverage || individualOrder)}>
              <ClipboardPlus size={14}/>{sharedCoverage ? 'Covered by shared work order' : individualOrder ? 'Work order created' : 'Create apartment work order'}
            </button>
          </article>
        })}
      </div>
      <div className="loss-estimate"><div><span>Projected excess water use</span><strong>{result.excessLitresPerDay.toLocaleString('en-IN')} L/day</strong><small>(3.7 − 2.0) × 60 × 24 · scenario estimate</small></div><button className="button button-primary" onClick={createOrder} disabled={!anomaly || Boolean(existing)}><ClipboardPlus size={16} /> {!anomaly ? 'Activate anomaly to create shared order' : existing ? 'Shared work order created' : 'Create shared-pipeline work order'}</button></div>
    </section>}
    <InfoNote tone="amber">All three properties now have seeded building-level water-flow profiles. These readings and any associated tenant reports are synthetic demonstration data, not live meter feeds or verified consumption records. The Lakeview fault score suggests an inspection priority; it does not prove a leak or its physical cause. Validate any real issue using calibrated meters and a qualified technician.</InfoNote>
  </div>
}
