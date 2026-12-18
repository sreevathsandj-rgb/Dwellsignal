import { ArrowUpRight, ClipboardList, ShieldAlert } from 'lucide-react'
import { Link } from 'react-router-dom'
import type { Property, WorkOrder } from '../data/types'
import { calculatePortfolioPriority } from '../engine/portfolioPriority'

export default function PortfolioPriorityPanel({ properties, anomalies, workOrders }: {
  properties: Property[]
  anomalies: Record<string, boolean>
  workOrders: WorkOrder[]
}) {
  const ranked = properties.map((property) => ({ property, result: calculatePortfolioPriority(property, Boolean(anomalies[property.id]), workOrders) }))
    .sort((a, b) => b.result.score - a.result.score)
  return <section className="priority-panel">
    <div className="priority-header"><div><div className="eyebrow">HUMAN-IN-THE-LOOP REVIEW QUEUE</div><h2>What deserves attention first?</h2><p>A transparent triage queue converts findings into the next practical action.</p></div><Link to="/decision-brief" className="button button-secondary"><ClipboardList size={15}/> Decision brief <ArrowUpRight size={14}/></Link></div>
    <div className="priority-list">{ranked.map(({ property, result }, index) => <article className="priority-item" key={property.id}>
      <div className="priority-rank">0{index + 1}</div>
      <div className="priority-property"><strong>{property.name}</strong><span>{property.locality} · {property.typology}</span><small>{result.nextAction}</small></div>
      <div className="priority-score-wrap"><div className={`priority-score ${result.score >= 60 ? 'high' : result.score >= 35 ? 'medium' : 'low'}`}><strong>{result.score}</strong><small>/100</small></div><span>{result.tier}</span></div>
      <Link aria-label={`Review ${property.name}`} to={`/properties/${property.slug}/${property.scenario === 'documents' ? 'due-diligence' : property.scenario === 'operations' ? 'operations' : 'evidence'}`}><ArrowUpRight size={18}/></Link>
    </article>)}</div>
    <div className="priority-method"><ShieldAlert size={15}/><span>Review-priority heuristic only: High finding +18, Medium +10, Low +3, missing document +5, document marked for review +2, active anomaly +20, open high/critical work order +8. Capped at 100; not a probability, legal opinion, valuation or building-safety rating.</span></div>
  </section>
}
