import { Link } from 'react-router-dom'
import { ArrowUpRight, Building2, MapPin, Search } from 'lucide-react'
import { useMemo, useState } from 'react'
import { useDemoStore } from '../store/DemoStore'
import { PageHeader, StatusBadge } from '../components/Ui'

export default function PropertiesPage(){
  const {properties}=useDemoStore(); const [q,setQ]=useState('');
  const filtered=useMemo(()=>properties.filter(p=>`${p.name} ${p.locality} ${p.id} ${p.type} ${p.typology} ${p.formDescription}`.toLowerCase().includes(q.toLowerCase())),[properties,q])
  return <div className="page-stack"><PageHeader eyebrow="PROPERTY DIRECTORY" title="Explore properties" description="Browse the three seeded residential case studies and open their connected evidence records."/><div className="directory-toolbar"><div className="inline-search"><Search size={17}/><input value={q} onChange={e=>setQ(e.target.value)} placeholder="Filter by property, locality, ID or building form"/></div><span className="muted-text">{filtered.length} properties</span></div><div className="property-card-grid">{filtered.map(p=><Link className="property-card" to={`/properties/${p.slug}`} key={p.id}><div className="property-card-image large" style={{backgroundImage:`url(${p.image})`}}><StatusBadge status={p.status}/><span className="property-card-id">{p.id}</span></div><div className="property-card-body"><div className="property-location"><MapPin size={12}/>{p.locality.toUpperCase()}, CHENNAI</div><h3>{p.name}</h3><p>{p.summary}</p><p className="property-form-summary">{p.formDescription}</p><div className="property-card-meta"><span><Building2 size={13}/>{p.floors} levels</span><span>{p.units} homes</span><span>{p.typology}</span></div><div className="property-card-link">Open property <ArrowUpRight size={15}/></div></div></Link>)}</div>{!filtered.length&&<div className="empty-state">No properties match this search.</div>}</div>
}
