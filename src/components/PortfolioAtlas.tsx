import { useState } from 'react'
import { Activity, ArrowUpRight, Building2, CheckCircle2, FileSearch, MapPin, Network, Sparkles } from 'lucide-react'
import { Link } from 'react-router-dom'
import type { Property } from '../data/types'
import BuildingCanvas from '../virtual-building/BuildingCanvas'
import type { UnitOperationalStatus } from '../engine/unitOperationalStatus'
import { lakeviewUnitIncidents } from '../data/unitIncidents'

export default function PortfolioAtlas({ properties }: { properties: Property[] }) {
  const [selectedId, setSelectedId] = useState(properties[0]?.id ?? '')
  const property = properties.find((item) => item.id === selectedId) ?? properties[0]
  if (!property) return null
  const destinations = [
    { label: 'Evidence', description: 'Documents & findings', to: `/properties/${property.slug}/due-diligence`, icon: FileSearch },
    { label: '3D twin', description: 'Explore the structure', to: `/properties/${property.slug}/building`, icon: Building2 },
    { label: 'Operations', description: 'Water & maintenance', to: `/properties/${property.slug}/operations`, icon: Activity },
  ]
  const affected = new Set(property.scenario === 'operations' ? ['B-204', 'B-304', 'B-404'] : [])
  const maintenanceUnits = new Set(property.scenario === 'operations' ? lakeviewUnitIncidents.filter((incident) => !incident.contributesToFaultScore).map((incident) => incident.unit) : [])
  const statuses = Object.fromEntries(property.apartments.map((apartment) => [
    apartment.unit,
    (affected.has(apartment.unit) ? 'anomaly' : maintenanceUnits.has(apartment.unit) ? 'maintenance' : property.waterTelemetry ? 'monitoring' : 'no-data') as UnitOperationalStatus,
  ])) as Record<string, UnitOperationalStatus>

  return <section className="portfolio-atlas" aria-label="Interactive portfolio architecture atlas">
    <div className="atlas-heading"><div><div className="eyebrow">INTERACTIVE PROPERTY ATLAS</div><h2>Three building forms. One intelligence layer.</h2><p>Rotate each building, zoom into its massing and select a property before opening its evidence and operational records.</p></div><span className="atlas-live-tag"><i/> 3 SYNTHETIC CASE STUDIES</span></div>
    <div className="atlas-layout">
      <div className="atlas-selector" role="tablist" aria-label="Select a demonstration property">
        {properties.map((item, index) => <button type="button" role="tab" aria-selected={item.id === property.id} className={`atlas-option ${item.id === property.id ? 'active' : ''}`} onClick={() => setSelectedId(item.id)} key={item.id}>
          <span className="atlas-option-index">0{index + 1}</span><span className="atlas-option-copy"><strong>{item.name}</strong><small>{item.typology} · {item.locality}</small></span><ArrowUpRight size={16}/>
        </button>)}
        <div className="atlas-selection-note"><Network size={16}/><span>Each model uses its own architectural form. The operational overlay identifies seeded apartment-level issues.</span></div>
      </div>
      <div className={`atlas-visual atlas-${property.structure}`} key={property.id}>
        <div className="atlas-visual-top"><span><MapPin size={13}/>{property.locality}, CHENNAI</span><span>3D FORM STUDY / {property.floors} LEVELS</span></div>
        <div className="atlas-svg-wrap"><div className="atlas-grid-lines"/><BuildingCanvas property={property} layer="Operational" selectedUnit={null} onSelect={() => undefined} operationalStatuses={statuses} anomalyActive={property.scenario === 'operations'}/><div className="atlas-visual-marker"><Sparkles size={12}/> DRAG TO ORBIT · SCROLL TO ZOOM</div></div>
        <div className="atlas-visual-footer"><div><strong>{property.name}</strong><span>{property.type}</span></div><div className="atlas-unit-count"><b>{property.units}</b><small>homes</small></div></div>
      </div>
    </div>
    <div className="atlas-detail-row"><div className="atlas-form-description"><div className="eyebrow">ARCHITECTURAL INTENT</div><p>{property.formDescription}</p><div className="atlas-meta-pills"><span>{property.floors} floors</span><span>{property.units} homes</span><span>{property.unitsPerFloor} homes / floor</span></div></div>
      <div className="atlas-destinations">{destinations.map(({ label, description, to, icon: Icon }) => <Link to={to} key={label}><span><Icon size={17}/></span><div><strong>{label}</strong><small>{description}</small></div><ArrowUpRight size={14}/></Link>)}</div>
    </div>
    <div className="atlas-footnote"><CheckCircle2 size={14}/> Conceptual procedural building massing for demonstration; not an approved architectural plan, BIM model or measured survey.</div>
  </section>
}
