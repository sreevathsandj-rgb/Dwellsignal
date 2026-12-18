import { useMemo, useState } from 'react'
import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { Building2, CircleHelp, ClipboardList, Home, Layers3, Network, Search, ShieldCheck } from 'lucide-react'
import { useDemoStore } from '../store/DemoStore'
import AssistantWidget from './AssistantWidget'

const nav = [
  { to: '/', label: 'Overview', icon: Home, end: true },
  { to: '/properties', label: 'Explore properties', icon: Building2 },
  { to: '/methodology', label: 'Three truths & PEG', icon: Network },
  { to: '/decision-brief', label: 'Decision brief', icon: ClipboardList },
  { to: '/demo-guide', label: 'Evaluator guide', icon: CircleHelp },
]

export default function AppShell() {
  const { properties, resetDemo } = useDemoStore()
  const [query, setQuery] = useState('')
  const [focused, setFocused] = useState(false)
  const navigate = useNavigate()

  const results = useMemo(() => {
    const q = query.toLowerCase().trim()
    if (!q) return []
    const matches: Array<{ label: string; detail: string; to: string; kind: string }> = []
    for (const p of properties) {
      const fields = `${p.name} ${p.id} ${p.locality} ${p.address} ${p.survey} ${p.summary} ${p.type} ${p.typology} ${p.formDescription}`.toLowerCase()
      if (fields.includes(q)) matches.push({ label: p.name, detail: `${p.locality} · ${p.units} homes · ${p.typology}`, to: `/properties/${p.slug}`, kind: 'Property' })
      for (const a of p.apartments) {
        if (`${a.unit} ${a.owner} ${a.tenant}`.toLowerCase().includes(q)) matches.push({ label: a.unit, detail: `${p.name} · Floor ${a.floor}`, to: `/properties/${p.slug}/building?unit=${a.unit}`, kind: 'Apartment' })
      }
      for (const d of p.documents) {
        if (`${d.title} ${d.reference} ${d.id}`.toLowerCase().includes(q)) matches.push({ label: d.title, detail: `${p.name} · ${d.reference}`, to: `/properties/${p.slug}/due-diligence`, kind: 'Document' })
      }
      for (const f of p.findings) {
        if (`${f.title} ${f.description} ${f.id}`.toLowerCase().includes(q)) matches.push({ label: f.title, detail: `${p.name} · ${f.id}`, to: `/properties/${p.slug}/due-diligence`, kind: 'Finding' })
      }
    }
    if (/water|leak|pipeline|dampness|shared/.test(q)) {
      const lake = properties.find((p) => p.slug === 'lakeview-residences')
      if (lake) matches.push({ label: 'Shared pipeline demonstration', detail: 'Lakeview Residences · Operational intelligence', to: `/properties/${lake.slug}/operations`, kind: 'Scenario' })
    }
    return matches.slice(0, 8)
  }, [query, properties])

  const openResult = (to: string) => {
    navigate(to)
    setQuery('')
    setFocused(false)
  }

  return <div className="app-shell">
    <aside className="sidebar" aria-label="Main navigation">
      <div className="brand-lockup">
        <div className="brand-mark"><Layers3 size={21}/></div>
        <div className="brand-copy"><div className="brand-name">DwellSignal</div><div className="brand-sub">PROPERTY INTELLIGENCE</div></div>
      </div>
      <div className="sidebar-label">WORKSPACE</div>
      <nav className="side-nav">
        {nav.map(({to,label,icon:Icon,end}) => <NavLink key={to} to={to} end={end} title={label} aria-label={label} className={({isActive}) => `side-link ${isActive?'active':''}`}><Icon size={18}/><span>{label}</span></NavLink>)}
      </nav>
      <div className="sidebar-label property-label">DEMO PROPERTIES</div>
      <nav className="side-nav property-nav">
        {properties.map((p) => <NavLink key={p.id} to={`/properties/${p.slug}`} title={p.name} aria-label={p.name} className={({isActive}) => `side-link property-side-link ${isActive?'active':''}`}><span className={`property-dot ${p.scenario}`}/><span>{p.name}</span></NavLink>)}
      </nav>
      <div className="sidebar-bottom">
        <div className="privacy-note"><ShieldCheck size={17}/><div><strong>Demo environment</strong><span>All property records are synthetic.</span></div></div>
        <NavLink to="/demo-guide" title="How to explore" aria-label="How to explore" className="side-link"><CircleHelp size={17}/><span>How to explore</span></NavLink>
        <div className="sidebar-version">DWELLSIGNAL · RELEASE 2.2</div>
      </div>
    </aside>

    <main className="main-area">
      <header className="topbar">
        <div className="breadcrumbs"><span>Workspace</span><span className="crumb-slash">/</span><strong>Property intelligence</strong></div>
        <div className="topbar-actions">
          <div className="global-search-wrap">
            <Search size={17}/>
            <input value={query} onChange={(e)=>setQuery(e.target.value)} onFocus={()=>setFocused(true)} onBlur={()=>setTimeout(()=>setFocused(false),160)} onKeyDown={(e)=>{if(e.key==='Enter'&&results[0])openResult(results[0].to)}} placeholder="Search properties, units, documents…" aria-label="Search properties, units and documents"/>
            <kbd>Search</kbd>
            {focused && query && <div className="search-results">{results.length ? results.map((r,i)=><button key={`${r.to}-${i}`} className="search-result" onMouseDown={()=>openResult(r.to)}><span className="search-result-icon"><Search size={15}/></span><span className="search-result-copy"><strong>{r.label}</strong><small>{r.detail}</small></span><span className="search-kind">{r.kind}</span></button>) : <div className="search-empty">No matching demo records. Try Aster Grove, Meridian Heights, Lakeview or B-304.</div>}</div>}
          </div>
          <div className="demo-chip"><span className="pulse-dot"/> Demo live</div>
          <button className="icon-button help-button" onClick={()=>navigate('/demo-guide')} aria-label="Open evaluator guide" title="Evaluator guide"><CircleHelp size={19}/></button>
        </div>
      </header>
      <div className="page-area"><Outlet/></div>
      <footer className="app-footer"><span>© 2026 DwellSignal · Demonstration prototype</span><span>All names, documents and measurements are fictional.</span><button className="footer-reset" onClick={()=>{if(window.confirm('Reset this browser’s demo changes?'))resetDemo()}}>Reset demo data</button></footer>
    </main>
    <AssistantWidget/>
  </div>
}
