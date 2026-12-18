import { useCallback, useMemo, useState } from 'react'
import { Navigate, useParams, useSearchParams } from 'react-router-dom'
import { Activity, AlertTriangle, Building2, CheckCircle2, Droplets, Info, MinusCircle, MousePointer2, Rotate3D, ShieldAlert, Waves, Wrench } from 'lucide-react'
import { useDemoStore } from '../store/DemoStore'
import { InfoNote, PageHeader, StatusBadge } from '../components/Ui'
import BuildingCanvas, { type BuildingLayer } from '../virtual-building/BuildingCanvas'
import { getUnitOperationalStatus, unitStatusMeta, type UnitOperationalStatus } from '../engine/unitOperationalStatus'
import { lakeviewUnitIncidents } from '../data/unitIncidents'

const layerLabels: Record<BuildingLayer, string> = {
  Documents: 'Documentary Truth',
  Inspection: 'Physical Truth',
  Operational: 'Operational Truth',
}

export default function BuildingPage() {
  const { slug } = useParams()
  const { properties, events, workOrders, operationalAnomalies } = useDemoStore()
  const property = properties.find((item) => item.slug === slug)
  const [searchParams] = useSearchParams()
  const [layer, setLayer] = useState<BuildingLayer>('Operational')
  const [selected, setSelected] = useState<string | null>(searchParams.get('unit'))
  const onSelect = useCallback((unit: string) => setSelected(unit), [])

  const hasOperationalCase = property?.scenario === 'operations'
  const anomalyActive = property && hasOperationalCase ? (operationalAnomalies[property.id] ?? true) : false
  const waterProfile = property?.waterTelemetry
  const baselineFlow = waterProfile?.baselineFlowLpm ?? 0
  const currentFlow = hasOperationalCase ? (anomalyActive ? 3.7 : 2.0) : (waterProfile?.currentFlowLpm ?? 0)
  const afterHoursMinutes = hasOperationalCase ? (anomalyActive ? 60 : 0) : (waterProfile?.afterHoursMinutes ?? 0)
  const meterImbalance = hasOperationalCase ? (anomalyActive ? 22 : 0) : (waterProfile?.meterImbalancePercent ?? 0)
  const excessLitresPerDay = Math.max(0, Math.round((currentFlow - baselineFlow) * 60 * 24))
  const architectureLabel = property?.typology ?? 'Conceptual residential model'
  const operationalStatuses = useMemo<Record<string, UnitOperationalStatus>>(() => property ? Object.fromEntries(property.apartments.map((apartment) => [
    apartment.unit, (property.scenario === 'operations' && ['B-103', 'B-202'].includes(apartment.unit) ? 'maintenance' : getUnitOperationalStatus(property, apartment, events, workOrders, anomalyActive)),
  ])) as Record<string, UnitOperationalStatus> : {}, [property, events, workOrders, anomalyActive])

  if (!property) return <Navigate to="/404" replace/>
  const unit = property.apartments.find((apartment) => apartment.unit === selected)
  const selectedStatus = unit ? operationalStatuses[unit.unit] : undefined
  const selectedIncident = unit && property.scenario === 'operations' ? lakeviewUnitIncidents.find((incident) => incident.unit === unit.unit) : undefined
  const StatusIcon = selectedStatus === 'normal' ? CheckCircle2 : selectedStatus === 'monitoring' ? Activity : selectedStatus === 'maintenance' ? Wrench : selectedStatus === 'anomaly' ? AlertTriangle : MinusCircle

  return <div className="page-stack">
    <PageHeader
      eyebrow={`${property.name.toUpperCase()} · VIRTUAL BUILDING TWIN`}
      title="Explore the building"
      description={property.formDescription + ' Explore the conceptual 3D massing, select apartments and inspect the documentary, physical and operational evidence attached to each location.'}
    />

    <div className="building-toolbar">
      <div className="layer-segment">
        <span>Evidence layer</span>
        {(['Documents', 'Inspection', 'Operational'] as BuildingLayer[]).map((item) => <button key={item} className={layer === item ? 'active' : ''} onClick={() => setLayer(item)}>{layerLabels[item]}</button>)}
      </div>
      <div className="canvas-hint"><Rotate3D size={15}/> Drag to rotate <span>·</span><MousePointer2 size={14}/> Select an apartment <span>·</span> Scroll to zoom</div>
    </div>

    <section className={`building-anomaly-banner ${anomalyActive && hasOperationalCase ? 'is-alert' : 'is-monitoring'}`} aria-label="Building water-flow monitoring">
      <div className="building-anomaly-heading">
        <div className="building-anomaly-icon"><Droplets size={19}/></div>
        <div><strong>{anomalyActive && hasOperationalCase ? 'Shared water-stack anomaly detected' : 'Building water-flow monitoring'}</strong><span>Simulated telemetry · {waterProfile?.monitoredStack ?? 'Main inlet'} · {waterProfile?.coverage ?? 'Building inlet meter'}</span></div>
        <StatusBadge status={anomalyActive && hasOperationalCase ? 'High priority' : 'Normal sample'}/>
      </div>
      <div className="building-anomaly-metrics">
        <div><span>Baseline flow</span><strong>{baselineFlow.toFixed(1)} <small>L/min</small></strong></div>
        <div><span>Current flow</span><strong className={anomalyActive && hasOperationalCase ? 'anomaly-value' : ''}>{currentFlow.toFixed(1)} <small>L/min</small></strong></div>
        <div><span>After-hours flow</span><strong>{afterHoursMinutes} <small>min</small></strong></div>
        <div><span>Meter imbalance</span><strong>{meterImbalance}<small>%</small></strong></div>
        <div><span>Excess estimate</span><strong>{excessLitresPerDay.toLocaleString('en-IN')} <small>L/day</small></strong></div>
      </div>
      <div className="building-affected-units"><span>{anomalyActive && hasOperationalCase ? 'Related tenant reports' : 'Monitoring note'}</span>{(anomalyActive && hasOperationalCase ? ['B-204 · Low pressure', 'B-304 · Dampness', 'B-404 · Wall moisture'] : [waterProfile?.note ?? 'No seeded telemetry profile is available.']).map((item) => <span key={item} className="affected-unit-chip"><i className={anomalyActive && hasOperationalCase ? '' : 'normal'}/>{item}</span>)}</div>
    </section>

    <div className="building-layout">
      <section className="building-panel">
        <div className="building-panel-top">
          <div><strong>{property.name}</strong><span>{property.floors} levels · {property.units} homes · Block {property.block} · {architectureLabel}</span></div>
          <StatusBadge status="Simulated 3D twin"/>
        </div>
        <div className="building-layer-caption">
          <span className={`layer-caption-dot ${layer.toLowerCase()}`}/>
          <div><strong>{layerLabels[layer]}</strong><small>{layer === 'Documents' ? 'Amber markers identify locations associated with documentary findings. Apartment status badges remain visible.' : layer === 'Inspection' ? 'Blue markers indicate recorded physical inspection observations. Apartment status badges remain visible.' : hasOperationalCase && anomalyActive ? 'The red riser and red branch markers identify the shared-stack event; apartment take-offs show the affected branch locations.' : 'The blue riser, floor manifolds and apartment take-offs show the building-level distribution path. Five apartment issue markers are distributed across the building.'}</small></div>
        </div>
        <BuildingCanvas property={property} layer={layer} selectedUnit={selected} onSelect={onSelect} operationalStatuses={operationalStatuses} anomalyActive={anomalyActive}/>
        <div className="building-legend">
          <span><i className="legend-dot selected"/> Selected apartment</span>
          <span><i className="legend-dot warning"/> Documentary review</span>
          <span><i className="legend-dot physical"/> Inspection observation</span>
          <span><i className="legend-dot danger"/> Operational anomaly</span>
        </div>
        <div className="unit-status-legend" aria-label="Apartment operational status legend">
          <strong>Apartment status</strong>
          <span className="status-key normal"><CheckCircle2 size={14}/> Normal</span>
          <span className="status-key monitoring"><Activity size={14}/> Monitoring</span>
          <span className="status-key maintenance"><Wrench size={14}/> Maintenance</span>
          <span className="status-key anomaly"><AlertTriangle size={14}/> Active anomaly</span>
          <span className="status-key no-data"><MinusCircle size={14}/> No data</span>
        </div>
      </section>

      <aside className="panel selected-unit-panel">
        <div className="panel-heading"><div><h2>{unit ? unit.unit : 'Select an apartment'}</h2><p>{unit ? `Floor ${unit.floor} · Block ${property.block}` : 'Click an apartment on the building model.'}</p></div><Building2 size={20}/></div>
        {unit ? <>
          <div className="unit-facts">
            <div><span>Owner (demo)</span><strong>{unit.owner}</strong></div>
            <div><span>Tenant (demo)</span><strong>{unit.tenant}</strong></div>
            <div><span>Monthly rent (demo)</span><strong>₹{unit.rent.toLocaleString('en-IN')}</strong></div>
            <div><span>Pipeline stack</span><strong>{unit.stack}</strong></div>
          </div>
          {selectedStatus && <div className={`unit-status-card ${selectedStatus}`} title={unitStatusMeta[selectedStatus].description}>
            <div className="unit-status-card-icon"><StatusIcon size={18}/></div>
            <div><strong>{unitStatusMeta[selectedStatus].label}</strong><span>{unitStatusMeta[selectedStatus].description}</span></div>
          </div>}
          <div className="unit-layer-info">
            <div className="eyebrow">{layerLabels[layer].toUpperCase()}</div>
            {layer === 'Documents' ? <p>{property.scenario === 'documents' && unit.floor === 3 ? 'This floor is associated with the Meridian Heights sample survey-reference finding. It applies to the property document packet and is not proof of a defect in this apartment.' : 'No unit-specific documentary issue is seeded at this location. Property-level records remain available in the due-diligence section.'}</p> : layer === 'Inspection' ? <p>{property.scenario === 'operations' && unit.unit === 'B-304' ? 'A later synthetic inspection records wall moisture near this location. The cause has not been established and requires a qualified inspection.' : 'No additional unit-specific physical observation is seeded for this apartment.'}</p> : <p>{selectedIncident ? `${selectedIncident.title}. ${selectedIncident.evidence} Recommended action: ${selectedIncident.action}` : `Building inlet telemetry for this property is ${currentFlow.toFixed(1)} L/min against a ${baselineFlow.toFixed(1)} L/min baseline. No unit-specific issue is seeded for this apartment.`}</p>}
          </div>
          {<div className={`unit-operational-note ${hasOperationalCase && anomalyActive && ['B-204', 'B-304', 'B-404'].includes(unit.unit) ? 'is-alert' : 'is-monitoring'}`}><Droplets size={16}/><div><strong>{hasOperationalCase && ['B-103', 'B-202'].includes(unit.unit) ? 'Apartment maintenance ticket' : hasOperationalCase && ['B-204', 'B-304', 'B-404'].includes(unit.unit) ? 'Shared stack correlation' : 'Building water meter'}</strong><span>{hasOperationalCase && unit.unit === 'B-103' ? 'Illustrative drain-maintenance ticket; not part of the water fault score.' : hasOperationalCase && unit.unit === 'B-202' ? 'Illustrative electrical-maintenance ticket; no electrical sensor data is represented.' : hasOperationalCase && ['B-204', 'B-304', 'B-404'].includes(unit.unit) ? (anomalyActive ? 'Related to the 3.7 L/min main-meter reading and 22% meter imbalance.' : 'Previously correlated with the shared stack; the demo meter is now at its 2.0 L/min baseline.') : `${currentFlow.toFixed(1)} L/min current · ${baselineFlow.toFixed(1)} L/min baseline · ${waterProfile?.monitoredStack ?? 'Main inlet'}.`}</span></div></div>}
          <button className="button button-secondary button-full" onClick={() => setSelected(null)}>Clear selection</button>
        </> : <div className="empty-state compact"><Building2 size={27}/><span>Try selecting B-304 in Lakeview Residences or A-303 in Meridian Heights.</span></div>}
        <div className="canvas-instructions"><Info size={15}/><span>Drag to orbit, scroll to zoom and click a unit. Switch evidence layers to see how documentary, physical and operational records relate to the building.</span></div>
      </aside>
    </div>

    <section className={`building-operational-footnote ${anomalyActive && hasOperationalCase ? 'is-alert' : 'is-monitoring'}`}>
      <div><Waves size={17}/><strong>{anomalyActive && hasOperationalCase ? 'How to read the shared-stack anomaly' : 'How to read building water flow'}</strong></div>
      <p>{anomalyActive && hasOperationalCase ? `The highlighted red riser represents Lakeview's shared water stack. The three affected apartment markers are correlated demonstration reports, not proof that the apartments themselves caused the leak. The estimated ${excessLitresPerDay.toLocaleString('en-IN')} L/day is calculated from the simulated flow difference and is not a measured loss. For the repair sequence, create the work order while the anomaly is active, reset telemetry to baseline, then mark the related work order Resolved.` : `${waterProfile?.note ?? 'A building-level water profile is not configured for this property.'} The visible inlet meter, riser, floor manifolds and individual apartment take-offs represent the conceptual water-distribution path. The ${currentFlow.toFixed(1)} L/min reading is a synthetic building-inlet sample, not a unit-level consumption reading or verified water audit.`}</p>
      <span><Activity size={14}/> {layer === 'Operational' ? 'Animated droplets show flow in the riser; floor manifolds feed individual apartment branches.' : 'Select Operational Truth to view the water-distribution path.'}</span>
    </section>

    <InfoNote>The building is a procedural architectural representation for demonstration. It is not a measured BIM/as-built survey. Documentary findings and operational readings are synthetic and must not be treated as legal certification or physically verified measurements.</InfoNote>
  </div>
}
