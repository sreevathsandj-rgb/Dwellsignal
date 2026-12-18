import { useEffect, useMemo, useRef, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { ArrowUpRight, Bot, BrainCircuit, ChevronDown, LoaderCircle, Send, Sparkles, X } from 'lucide-react'
import { useDemoStore } from '../store/DemoStore'
import type { Property } from '../data/types'
import { analyseFault } from '../engine/faultEngine'

type ChatMessage = { role: 'user' | 'assistant'; content: string }
type AssistantMode = 'checking' | 'ai' | 'knowledge'

function localKnowledgeAnswer(question: string, properties: Property[], workOrders: ReturnType<typeof useDemoStore>['workOrders'], anomalies: Record<string, boolean>): string {
  const q = question.toLowerCase()
  const allWater = properties.map((p) => {
    const w = p.waterTelemetry
    if (!w) return `• ${p.name}: no seeded inlet telemetry.`
    const active = p.scenario === 'operations' && (anomalies[p.id] ?? true)
    const current = p.scenario === 'operations' ? (active ? 3.7 : w.baselineFlowLpm) : w.currentFlowLpm
    return `• ${p.name}: baseline ${w.baselineFlowLpm.toFixed(1)} L/min; current ${current.toFixed(1)} L/min; after-hours ${active ? 60 : w.afterHoursMinutes} min; meter imbalance ${active ? 22 : w.meterImbalancePercent}%.`
  }).join('\n')

  if (/what can you do|help me|capabilit|how to use/.test(q)) {
    return 'I can explain DwellSignal, compare the three demo properties, summarise document findings, explain the water-flow scenario, inspect apartment references, describe work-order states and guide you to the right module. With the generative-AI connection enabled, I can also answer broader questions in natural language. Try “Compare water flow across all buildings” or “What is wrong with Meridian Heights?”'
  }
  if (/where.*ai|how.*ai|ai used|artificial intelligence|machine learning|ml model/.test(q)) {
    return 'DwellSignal currently combines two kinds of intelligence.\n\n**Generative AI:** the DwellSignal Copilot can use an OpenAI model through a private Vercel server function when `OPENAI_API_KEY` is configured. It answers natural-language questions using the seeded project context.\n\n**Explainable deterministic engines:** PDF.js extracts selectable PDF text; the consistency engine compares matching fields; the Evidence Drift Engine flags changed observations at the same location; and the water-fault engine calculates a weighted score from flow, persistence, correlated complaints and meter imbalance. These are rule-based, not trained ML models. The virtual twin and telemetry are simulated.\n\nThis distinction is intentional: the project does not claim that every component is AI or that the demo proves real-world model accuracy.'
  }
  if (/water|flow|leak|pipeline|litre|liter|l\/min|consumption/.test(q) && /compare|all|each|every|building|property|flow/.test(q)) {
    return `Here are the seeded building-inlet readings (synthetic demonstration telemetry):\n${allWater}\n\nLakeview is the anomaly case. Its active sample is 3.7 L/min against a 2.0 L/min baseline, with 60 minutes of after-hours flow and a 22% meter imbalance. The projected excess is approximately 2,448 L/day. These are building-inlet values, not individual apartment consumption.`
  }

  if (/fault score|anomaly score|score breakdown|how.*score/.test(q)) {
    const lake = properties.find((p) => p.scenario === 'operations')
    if (lake?.waterTelemetry) {
      const active = anomalies[lake.id] ?? true
      const result = analyseFault({ baselineFlow: lake.waterTelemetry.baselineFlowLpm, currentFlow: active ? 3.7 : lake.waterTelemetry.baselineFlowLpm, afterHoursMinutes: active ? 60 : 0, affectedApartments: active ? 3 : 0, meterImbalanceRatio: active ? 0.22 : 0 })
      return `**Lakeview anomaly evidence score: ${result.total}/100 — ${result.category}**\n• Main-flow deviation: ${result.flowScore}/35\n• After-hours persistence: ${result.persistenceScore}/20\n• Correlated apartment reports: ${result.complaintScore}/25\n• Meter imbalance: ${result.imbalanceScore}/20\n\n${result.classification}. This is an explainable rule-based evidence score, not a calibrated probability or proof of a leak.`
    }
  }

  if (/building form|architecture|typolog|structure|different.*building|courtyard|twin tower|terrace/.test(q)) {
    return `**DwellSignal's three synthetic residential typologies**\n\n${properties.map((p) => `• **${p.name}: ${p.typology}** — ${p.formDescription}`).join('\n\n')}\n\nThe 3D models are procedural conceptual massing studies linked to the same apartment, document and operational records. They are not approved plans, measured surveys or verified BIM models.`
  }
  if (/priority|which.*attention|triage|review first|most urgent/.test(q)) {
    const ranked = properties.map((p) => {
      const score = Math.min(100, p.findings.filter((f) => f.severity === 'High' && f.status !== 'MATCH').length * 18 + p.findings.filter((f) => f.severity === 'Medium' && f.status !== 'MATCH').length * 10 + p.findings.filter((f) => f.severity === 'Low' && f.status !== 'MATCH').length * 3 + p.documents.filter((d) => d.status === 'Missing').length * 5 + p.documents.filter((d) => d.status === 'Review required').length * 2 + ((p.scenario === 'operations' && (anomalies[p.id] ?? true)) ? 20 : 0) + workOrders.filter((o) => o.propertyId === p.id && o.status !== 'Resolved' && (o.priority === 'High' || o.priority === 'Critical')).length * 8)
      return { p, score }
    }).sort((a, b) => b.score - a.score)
    return `**Portfolio review queue (heuristic, not a risk probability)**\n${ranked.map((item, index) => `• ${index + 1}. ${item.p.name}: ${item.score}/100`).join('\n')}\n\nThe score is a transparent triage heuristic based on finding severity, missing/review documents, active simulated anomalies and open high/critical work orders. Open the Portfolio Decision Brief for the full breakdown and next actions.`
  }

  const apartmentMatch = question.match(/\b([A-Z]-\d{3})\b/i)?.[1]?.toUpperCase()
  const property = properties.find((p) => q.includes(p.name.toLowerCase()) || q.includes(p.slug) || q.includes(p.locality.toLowerCase()) || q.includes(p.id.toLowerCase()) || (apartmentMatch && p.apartments.some((a) => a.unit === apartmentMatch)))
  if (property) {
    const active = property.scenario === 'operations' && (anomalies[property.id] ?? true)
    const water = property.waterTelemetry
    if (apartmentMatch) {
      const apartment = property.apartments.find((a) => a.unit === apartmentMatch)
      if (apartment) {
        const related = ['B-204', 'B-304', 'B-404'].includes(apartment.unit) && active
        const orders = workOrders.filter((o) => o.propertyId === property.id && (o.location.includes(apartment.unit) || o.location.toLowerCase().includes('shared')))
        return `**${apartment.unit} · ${property.name}**\nFloor ${apartment.floor} · Stack ${apartment.stack}\n\n${related ? 'This apartment is part of the seeded shared-pipeline scenario. The building inlet is at 3.7 L/min versus a 2.0 L/min baseline. Related demo reports include low pressure and dampness across B-204, B-304 and B-404.' : 'There is no unit-specific active water anomaly seeded for this apartment.'}\n\nRelated work orders: ${orders.length ? orders.map((o) => `${o.id} — ${o.status}`).join('; ') : 'No matching work order in the current browser state.'}\n\nOpen the Virtual Building module to inspect the unit and its status marker.`
      }
    }
    if (property.scenario === 'documents') {
      return `**${property.name} · Documentary review**\n${property.findings.map((f) => `• ${f.title} (${f.status}): ${f.description}`).join('\n')}\n\nThese are preliminary consistency findings from fictional demo records, not legal verification or a title opinion. Open Due Diligence to review the source references.`
    }
    if (property.scenario === 'operations') {
      return `**${property.name} · Operational scenario**\nBaseline flow: ${water?.baselineFlowLpm.toFixed(1)} L/min. Current demo flow: ${active ? '3.7' : water?.baselineFlowLpm.toFixed(1)} L/min.\nAfter-hours persistence: ${active ? 60 : 0} minutes. Meter imbalance: ${active ? 22 : 0}%.\nAffected apartments while the anomaly is active: ${active ? 'B-204, B-304 and B-404' : 'No active apartment alerts'}.\n\n${active ? 'The anomaly score is an explainable evidence score, not a probability or a confirmed diagnosis.' : 'The simulated anomaly is currently switched off in this browser.'} Open Operational Intelligence for the score breakdown and Maintenance to inspect the repair workflow.`
    }
    return `**${property.name} · ${property.locality}**\n${property.summary}\n\n${property.floors} floors · ${property.units} apartments · ${property.documents.length} document records · ${property.findings.length} evidence findings.\n\nWater inlet sample: baseline ${water?.baselineFlowLpm.toFixed(1) ?? '—'} L/min, current ${water?.currentFlowLpm.toFixed(1) ?? '—'} L/min.\n\nOpen the property workspace to explore Due Diligence, the Property Evidence Graph, Timeline and Virtual Building.`
  }

  if (/meridian|survey|subdivision|link deed|encumbrance|approval/.test(q)) {
    const p = properties.find((x) => x.scenario === 'documents')
    return p ? `**Meridian Heights — key documentary issues**\n${p.findings.map((f) => `• ${f.title}: ${f.description}`).join('\n')}\n\nThe demo highlights evidence gaps and discrepancies for professional review; it does not determine legal title.` : 'The documentary case is not available in the current dataset.'
  }
  if (/lakeview|b-204|b-304|b-404|damp|moisture|shared stack/.test(q)) {
    const p = properties.find((x) => x.scenario === 'operations')
    if (p) return `**Lakeview Residences — shared pipeline case**\nThe seeded scenario links abnormal building-inlet flow with three tenant reports along one vertical stack: B-204, B-304 and B-404. Active sample: 3.7 L/min against 2.0 L/min baseline, 60 after-hours minutes, 22% meter imbalance and approximately 2,448 L/day projected excess.\n\nThis indicates a case for inspection, not a confirmed root cause. Open Operational Intelligence and the Virtual Building to explore it.`
  }
  if (/aster|reference case|normal property/.test(q)) {
    const p = properties.find((x) => x.scenario === 'reference')
    return p ? `**Aster Grove Residences — reference case**\n${p.summary}\nThe supplied sample identifiers and ownership references are internally aligned within the fictional evidence packet. Its inlet water sample is ${p.waterTelemetry?.currentFlowLpm.toFixed(1)} L/min against a ${p.waterTelemetry?.baselineFlowLpm.toFixed(1)} L/min baseline. This is not a legal clearance or official verification.` : 'Aster Grove reference data is unavailable.'
  }
  if (/evidence graph|\bpeg\b|graph/.test(q)) {
    return 'The Property Evidence Graph (PEG) connects property records, documents, facts, apartments, inspections, sensor events, findings and work orders. Relationships identify whether a document asserts a fact, supports a finding, contradicts another source or records an observation at a location. It helps an evaluator trace a finding back to the evidence that raised it.'
  }
  if (/work order|repair|maintenance/.test(q)) {
    return `There are ${workOrders.length} work orders in this browser's demo state. ${workOrders.map((o) => `${o.id} (${o.location}) — ${o.status}`).join('; ')}. The Lakeview workflow is designed to move from active anomaly to maintenance required, then resolved after the simulated meter is reset and the work order is closed.`
  }
  return 'I’m currently in **DwellSignal knowledge mode**. I can answer questions about the three seeded properties, evidence findings, document checks, the virtual building, water telemetry, anomaly scoring and maintenance workflows. For open-ended questions outside this project, connect an OpenAI API key to the Vercel deployment to enable the generative-AI assistant. No key is stored in the browser.'
}

export default function AssistantWidget() {
  const { properties, events, workOrders, operationalAnomalies } = useDemoStore()
  const location = useLocation()
  const [open, setOpen] = useState(false)
  const [mode, setMode] = useState<AssistantMode>('checking')
  const [messages, setMessages] = useState<ChatMessage[]>([{ role: 'assistant', content: 'Hi, I’m DwellSignal Copilot. Ask me about a property, a finding, a building condition or how the platform works.' }])
  const [draft, setDraft] = useState('')
  const [sending, setSending] = useState(false)
  const scrollRef = useRef<HTMLDivElement>(null)
  const context = useMemo(() => {
    const pageTitle = location.pathname === '/' ? 'Overview' : location.pathname
    return {
      currentPage: pageTitle,
      properties: properties.map((p) => ({ id: p.id, name: p.name, slug: p.slug, locality: p.locality, summary: p.summary, floors: p.floors, units: p.units, scenario: p.scenario, type: p.type, structure: p.structure, typology: p.typology, formDescription: p.formDescription, survey: p.survey, waterTelemetry: p.waterTelemetry, documents: p.documents.map((d) => ({ title: d.title, reference: d.reference, status: d.status, description: d.description })), findings: p.findings.map((f) => ({ title: f.title, status: f.status, severity: f.severity, description: f.description, action: f.action })) })),
      events: events.slice(0, 15),
      workOrders,
      operationalAnomalies,
      note: 'All content is synthetic demonstration data. Do not present it as official property or government data.',
    }
  }, [location.pathname, properties, events, workOrders, operationalAnomalies])

  useEffect(() => {
    let alive = true
    fetch('/api/chat', { method: 'GET' }).then((r) => r.json()).then((data) => {
      if (alive && data?.mode === 'ai') setMode('ai')
      else if (alive) setMode('knowledge')
    }).catch(() => { if (alive) setMode('knowledge') })
    return () => { alive = false }
  }, [])
  useEffect(() => { scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' }) }, [messages, sending, open])

  async function sendMessage(text = draft) {
    const question = text.trim()
    if (!question || sending) return
    const nextMessages: ChatMessage[] = [...messages, { role: 'user', content: question }]
    setMessages(nextMessages)
    setDraft('')
    setSending(true)
    try {
      const response = await fetch('/api/chat', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: question, history: nextMessages.slice(-9), context }),
      })
      const data = await response.json().catch(() => ({}))
      if (response.ok && typeof data.answer === 'string' && data.answer.trim()) {
        setMessages((old) => [...old, { role: 'assistant', content: data.answer }])
        if (data.mode === 'ai') setMode('ai')
        return
      }
      if (response.status !== 404 && response.status !== 503 && data?.error && mode === 'ai') {
        setMessages((old) => [...old, { role: 'assistant', content: `The AI service returned an error: ${data.error}. I’ll answer from the local demo knowledge instead.\n\n${localKnowledgeAnswer(question, properties, workOrders, operationalAnomalies)}` }])
        return
      }
    } catch {
      // The Vite dev server does not host Vercel Functions; local knowledge remains available.
    } finally {
      setSending(false)
    }
    setMode((old) => old === 'ai' ? 'knowledge' : old)
    setMessages((old) => [...old, { role: 'assistant', content: localKnowledgeAnswer(question, properties, workOrders, operationalAnomalies) }])
  }

  const suggestions = ['Compare all three building forms', 'Which property needs attention first?', 'Compare water flow across all buildings']

  return <>
    <button className={`copilot-launcher ${open ? 'is-open' : ''}`} onClick={() => setOpen((v) => !v)} aria-label={open ? 'Close DwellSignal Copilot' : 'Open DwellSignal Copilot'} title="Ask DwellSignal Copilot">
      {open ? <X size={21}/> : <><span className="copilot-launcher-spark"><Sparkles size={12}/></span><Bot size={21}/><span className="copilot-launcher-label">Ask AI</span></>}
    </button>
    {open && <aside className="copilot-panel" aria-label="DwellSignal AI assistant">
      <div className="copilot-header">
        <div className="copilot-avatar"><BrainCircuit size={20}/></div>
        <div className="copilot-heading"><strong>DwellSignal Copilot</strong><span><i className={`copilot-mode-dot ${mode}`}/>{mode === 'ai' ? 'Generative AI connected' : mode === 'checking' ? 'Connecting…' : 'Property knowledge mode'}</span></div>
        <button className="copilot-close" onClick={() => setOpen(false)} aria-label="Close assistant"><ChevronDown size={19}/></button>
      </div>
      <div className="copilot-context"><Sparkles size={13}/><span>Context-aware assistant · {location.pathname === '/' ? 'Overview' : location.pathname.split('/').filter(Boolean).slice(-1)[0]?.replaceAll('-', ' ')}</span></div>
      <div className="copilot-messages" ref={scrollRef}>
        {messages.map((message, index) => <div key={`${message.role}-${index}`} className={`copilot-message ${message.role}`}>
          {message.role === 'assistant' && <span className="copilot-message-avatar"><Bot size={14}/></span>}
          <div className="copilot-bubble">{message.content.split('\n').map((line, i) => <p key={i}>{line.startsWith('• ') ? <><span className="copilot-bullet">•</span>{line.slice(2)}</> : line.split(/(\*\*[^*]+\*\*)/g).map((part, partIndex) => part.startsWith('**') && part.endsWith('**') ? <strong key={partIndex}>{part.slice(2, -2)}</strong> : part) || '\u00a0'}</p>)}</div>
        </div>)}
        {sending && <div className="copilot-message assistant"><span className="copilot-message-avatar"><Bot size={14}/></span><div className="copilot-bubble copilot-typing"><LoaderCircle size={14}/> Thinking through the evidence…</div></div>}
      </div>
      {messages.length < 3 && <div className="copilot-suggestions">{suggestions.map((item) => <button key={item} onClick={() => sendMessage(item)}>{item}<ArrowUpRight size={12}/></button>)}</div>}
      <form className="copilot-composer" onSubmit={(e) => { e.preventDefault(); void sendMessage() }}>
        <textarea value={draft} onChange={(e) => setDraft(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); void sendMessage() } }} placeholder="Ask anything about DwellSignal…" rows={1} maxLength={1200} aria-label="Ask DwellSignal Copilot"/>
        <button type="submit" disabled={!draft.trim() || sending} aria-label="Send message"><Send size={17}/></button>
      </form>
      <div className="copilot-footnote">{mode === 'ai' ? 'Prompts and synthetic app context are sent to the AI provider. Avoid entering sensitive personal data.' : 'Local answers use seeded demo data. Add OPENAI_API_KEY on Vercel for open-ended AI.'}</div>
    </aside>}
  </>
}
