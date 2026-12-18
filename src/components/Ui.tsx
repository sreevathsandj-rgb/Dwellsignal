import type { ReactNode } from 'react'
import { ArrowUpRight, ChevronRight } from 'lucide-react'
import type { Property } from '../data/types'

export function PageHeader({eyebrow,title,description,actions}:{eyebrow?:string;title:string;description?:string;actions?:ReactNode}) {
  return <div className="page-header"><div><div className="eyebrow">{eyebrow}</div><h1>{title}</h1>{description&&<p>{description}</p>}</div>{actions&&<div className="page-header-actions">{actions}</div>}</div>
}
export function StatusBadge({status}:{status:string}) {
  const s=status.toLowerCase()
  const cls=s.includes('match')||s.includes('resolved')||s.includes('reference')||s.includes('recorded')||s.includes('available')?'success':s.includes('missing')||s.includes('mismatch')||s.includes('critical')||s.includes('alert')?'danger':s.includes('review')||s.includes('stale')||s.includes('high')||s.includes('medium')?'warning':'neutral'
  return <span className={`status-badge ${cls}`}>{status}</span>
}
export function StatCard({label,value,detail,icon:Icon,tone='blue'}:{label:string;value:string|number;detail?:string;icon:any;tone?:string}) {
  return <div className="stat-card"><div className={`stat-icon ${tone}`}><Icon size={19}/></div><div className="stat-label">{label}</div><div className="stat-value">{value}</div>{detail&&<div className="stat-detail">{detail}</div>}</div>
}
export function SectionTitle({title,link,linkText='View all'}:{title:string;link?:string;linkText?:string}) {return <div className="section-title"><h2>{title}</h2>{link&&<a className="text-link" href={link}>{linkText}<ArrowUpRight size={14}/></a>}</div>}
export function PropertyIdentity({property}:{property:Property}) {return <div className="property-identity"><div className="property-avatar">{property.name.split(' ').slice(0,2).map(x=>x[0]).join('')}</div><div><strong>{property.name}</strong><span>{property.locality}, Chennai · {property.floors} floors · {property.units} units</span></div><ChevronRight size={16}/></div>}
export function InfoNote({children,tone='blue'}:{children:ReactNode;tone?:string}) {return <div className={`info-note ${tone}`}>{children}</div>}
