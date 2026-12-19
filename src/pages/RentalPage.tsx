import { useEffect, useState, type FormEvent } from 'react'
import { Navigate, useParams } from 'react-router-dom'
import { BadgeIndianRupee, CalendarDays, CheckCircle2, ClipboardList, Clock3, CreditCard, ReceiptText, Send, ShieldCheck, Wrench } from 'lucide-react'
import { useDemoStore } from '../store/DemoStore'
import { InfoNote, PageHeader, StatusBadge } from '../components/Ui'
import type { WorkOrder } from '../data/types'
import './RentalPage.css'

type PaymentStatus = 'Paid' | 'Due' | 'Overdue'
type PaymentState = Record<string, PaymentStatus>
type PaymentEntry = { id: string; apartmentId: string; amount: number; date: string; method: string; reference: string }
const statusFor = (index: number): PaymentStatus => index % 5 === 0 ? 'Overdue' : index % 3 === 0 ? 'Due' : 'Paid'
const money = (amount: number) => '₹' + amount.toLocaleString('en-IN')
const today = () => new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })

export default function RentalPage() {
  const { slug } = useParams()
  const { properties, workOrders, addWorkOrder, updateWorkOrder, addEvent } = useDemoStore()
  const property = properties.find((item) => item.slug === slug)
  const storageKey = `dwellsignal-payments-${property?.id}`
  const historyKey = `dwellsignal-payment-history-${property?.id}`
  const [payments, setPayments] = useState<PaymentState>({})
  const [history, setHistory] = useState<PaymentEntry[]>([])
  const [role, setRole] = useState<'Owner' | 'Tenant'>('Owner')
  const [selectedId, setSelectedId] = useState('')
  const [requestTitle, setRequestTitle] = useState('')
  const [requestDescription, setRequestDescription] = useState('')
  const [requestPriority, setRequestPriority] = useState<WorkOrder['priority']>('Medium')
  const [notice, setNotice] = useState('')

  useEffect(() => {
    try {
      const raw = localStorage.getItem(storageKey)
      setPayments(raw ? JSON.parse(raw) as PaymentState : {})
      const oldHistory = localStorage.getItem(historyKey)
      setHistory(oldHistory ? JSON.parse(oldHistory) as PaymentEntry[] : [])
    } catch {
      setPayments({})
      setHistory([])
    }
  }, [storageKey, historyKey])

  useEffect(() => { localStorage.setItem(storageKey, JSON.stringify(payments)) }, [storageKey, payments])
  useEffect(() => { localStorage.setItem(historyKey, JSON.stringify(history)) }, [historyKey, history])

  useEffect(() => {
    if (property && !property.apartments.some((apartment) => apartment.id === selectedId)) setSelectedId(property.apartments[0]?.id ?? '')
  }, [property, selectedId])

  if (!property) return <Navigate to="/404" replace />

  const rows = property.apartments.map((apartment, index) => ({
    ...apartment,
    status: payments[apartment.id] ?? statusFor(index),
  }))
  const selected = property.apartments.find((apartment) => apartment.id === selectedId) ?? property.apartments[0]
  const selectedStatus = selected ? payments[selected.id] ?? statusFor(property.apartments.findIndex((item) => item.id === selected.id)) : 'Due'
  const selectedHistory = history.filter((entry) => entry.apartmentId === selected?.id)
  const propertyOrders = workOrders.filter((order) => order.propertyId === property.id)
  const paidCount = rows.filter((row) => row.status === 'Paid').length
  const pendingCount = rows.length - paidCount
  const expectedRent = rows.reduce((sum, row) => sum + row.rent, 0)
  const collectedRent = rows.filter((row) => row.status === 'Paid').reduce((sum, row) => sum + row.rent, 0)
  const overdueRent = rows.filter((row) => row.status === 'Overdue').reduce((sum, row) => sum + row.rent, 0)

  const recordPayment = () => {
    if (!selected) return
    const entry: PaymentEntry = {
      id: `PAY-${Date.now()}`,
      apartmentId: selected.id,
      amount: selected.rent,
      date: today(),
      method: 'Demo payment',
      reference: `DW-${Date.now().toString().slice(-8)}`,
    }
    setPayments((old) => ({ ...old, [selected.id]: 'Paid' }))
    setHistory((old) => [entry, ...old])
    addEvent({
      id: entry.id,
      propertyId: property.id,
      date: new Date().toISOString().slice(0, 10),
      title: `Rent marked received · ${selected.unit}`,
      description: `A simulated rent payment of ${money(selected.rent)} was recorded in the local demo.`,
      type: 'Tenant',
      status: 'Recorded',
    })
    setNotice(`Demo payment recorded for ${selected.unit}. No money was transferred.`)
  }

  const submitRequest = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!selected || !requestTitle.trim() || !requestDescription.trim()) return
    const id = `TEN-${Date.now().toString().slice(-7)}`
    addWorkOrder({
      id,
      propertyId: property.id,
      title: requestTitle.trim(),
      location: selected.unit,
      priority: requestPriority,
      status: 'Open',
      description: `Tenant request from ${selected.tenant}: ${requestDescription.trim()}`,
    })
    addEvent({
      id: `EVT-${id}`,
      propertyId: property.id,
      date: new Date().toISOString().slice(0, 10),
      title: `Tenant maintenance request · ${selected.unit}`,
      description: requestTitle.trim(),
      type: 'Tenant',
      status: 'Recorded',
    })
    setRequestTitle('')
    setRequestDescription('')
    setRequestPriority('Medium')
    setNotice(`Request ${id} submitted. It is now visible in the owner maintenance queue.`)
  }

  const tenantOrders = propertyOrders.filter((order) => order.location === selected?.unit || order.description.includes(selected?.tenant ?? '\u0000'))

  return <div className="page-stack smart-management">
    <PageHeader
      eyebrow={`${property.name.toUpperCase()} · SMART PROPERTY MANAGEMENT`}
      title="Rentals & resident services"
      description="A connected demonstration workspace for rent tracking, payment records, tenant requests and owner-side maintenance review."
    />

    <div className="sm-role-switch" role="group" aria-label="Choose demonstration role">
      <button className={role === 'Owner' ? 'active' : ''} onClick={() => { setRole('Owner'); setNotice('') }}><ShieldCheck size={16}/> Owner workspace</button>
      <button className={role === 'Tenant' ? 'active' : ''} onClick={() => { setRole('Tenant'); setNotice('') }}><Wrench size={16}/> Tenant portal</button>
    </div>

    {notice && <div className="sm-notice" role="status"><CheckCircle2 size={16}/>{notice}</div>}

    {role === 'Owner' ? <>
      <div className="stat-grid">
        <div className="stat-card"><div className="stat-icon blue"><ReceiptText size={19}/></div><div className="stat-label">Visible rental accounts</div><div className="stat-value">{rows.length}</div></div>
        <div className="stat-card"><div className="stat-icon teal"><CheckCircle2 size={19}/></div><div className="stat-label">Rent marked received</div><div className="stat-value">{paidCount}</div></div>
        <div className="stat-card"><div className="stat-icon amber"><CalendarDays size={19}/></div><div className="stat-label">Due / overdue accounts</div><div className="stat-value">{pendingCount}</div></div>
        <div className="stat-card"><div className="stat-icon purple"><BadgeIndianRupee size={19}/></div><div className="stat-label">Outstanding overdue rent</div><div className="stat-value">{money(overdueRent)}</div></div>
      </div>
      <div className="sm-finance-strip">
        <div><span>Illustrative rent expected</span><strong>{money(expectedRent)}</strong></div>
        <div><span>Marked as collected</span><strong>{money(collectedRent)}</strong></div>
        <div><span>Open maintenance requests</span><strong>{propertyOrders.filter((order) => order.status !== 'Resolved').length}</strong></div>
      </div>
      <section className="panel">
        <div className="panel-heading"><div><h2>Rental & payment register</h2><p>Owner view · fictional apartment accounts · due on the 5th of each month.</p></div><StatusBadge status="Demo ledger"/></div>
        <div className="table-wrap"><table className="data-table"><thead><tr><th>Apartment</th><th>Tenant</th><th>Monthly rent</th><th>Due date</th><th>Payment status</th><th>Owner action</th></tr></thead><tbody>
          {rows.map((apartment) => <tr key={apartment.id}><td><strong>{apartment.unit}</strong></td><td>{apartment.tenant}</td><td>{money(apartment.rent)}</td><td>5th of month</td><td><StatusBadge status={apartment.status}/></td><td><button className="table-action" onClick={() => { setPayments((old) => ({ ...old, [apartment.id]: apartment.status === 'Paid' ? 'Due' : 'Paid' })); setNotice(`${apartment.unit} payment status updated in the demo ledger.`) }}>{apartment.status === 'Paid' ? 'Mark unpaid' : 'Mark received'}</button></td></tr>)}
        </tbody></table></div>
      </section>
      <section className="panel">
        <div className="panel-heading"><div><h2>Resident service & maintenance queue</h2><p>Review tenant-submitted requests and advance their lifecycle.</p></div><StatusBadge status={`${propertyOrders.length} requests`}/></div>
        {propertyOrders.length ? <div className="work-order-list">{propertyOrders.map((order) => <article className="work-order-card" key={order.id}><div className="work-order-main"><div className="work-order-icon"><Wrench size={19}/></div><div><div className="work-order-id">{order.id} · {order.priority.toUpperCase()} PRIORITY</div><h3>{order.title}</h3><p>{order.description}</p><div className="work-order-location">{order.location}</div></div></div><div className="work-order-controls"><StatusBadge status={order.status}/><label className="select-label">Update status<select value={order.status} onChange={(event) => { updateWorkOrder(order.id, event.target.value as WorkOrder['status']); setNotice(`${order.id} status updated.`) }}>{(['Open', 'In progress', 'Awaiting tenant verification', 'Resolved'] as WorkOrder['status'][]).map((status) => <option key={status} value={status}>{status}</option>)}</select></label></div></article>)}</div> : <div className="empty-state"><ClipboardList size={28}/><strong>No maintenance requests</strong><span>Requests submitted through the tenant portal will appear here.</span></div>}
      </section>
    </> : <>
      <section className="sm-tenant-banner">
        <div><div className="eyebrow light">RESIDENT ACCESS · DEMO MODE</div><h2>Welcome to your property portal</h2><p>View your rent status, record a simulated payment and raise a maintenance request.</p></div>
        <div className="sm-tenant-icon"><Building2Icon/></div>
      </section>
      <section className="panel sm-tenant-select">
        <label className="select-label">Choose a demo resident account<select value={selectedId} onChange={(event) => { setSelectedId(event.target.value); setNotice('') }}>{property.apartments.map((apartment) => <option key={apartment.id} value={apartment.id}>{apartment.unit} · {apartment.tenant}</option>)}</select></label>
        {selected && <div className="sm-account-meta"><span>Resident <strong>{selected.tenant}</strong></span><span>Apartment <strong>{selected.unit}</strong></span><span>Owner <strong>{selected.owner}</strong></span></div>}
      </section>
      {selected && <div className="sm-tenant-grid">
        <section className="panel sm-rent-card"><div className="sm-panel-kicker"><CreditCard size={16}/> RENT & PAYMENTS</div><span className="sm-rent-label">Monthly rent</span><strong className="sm-rent-amount">{money(selected.rent)}</strong><div className="sm-rent-due"><CalendarDays size={15}/> Due on the 5th of each month</div><div className="sm-rent-status"><span>Current status</span><StatusBadge status={selectedStatus}/></div><button className="button button-primary sm-pay-button" onClick={recordPayment} disabled={selectedStatus === 'Paid'}>{selectedStatus === 'Paid' ? <CheckCircle2 size={16}/> : <CreditCard size={16}/>} {selectedStatus === 'Paid' ? 'Rent marked received' : 'Record demo payment'}</button><p className="sm-microcopy">Simulation only. This does not connect to UPI, a bank or a payment gateway.</p></section>
        <section className="panel"><div className="panel-heading"><div><h2>Payment history</h2><p>Recorded demo transactions for this apartment.</p></div><ReceiptText size={18}/></div>{selectedHistory.length ? <div className="sm-history-list">{selectedHistory.map((entry) => <div className="sm-history-item" key={entry.id}><div><strong>{entry.reference}</strong><span>{entry.date} · {entry.method}</span></div><b>{money(entry.amount)}</b></div>)}</div> : <div className="empty-state"><ReceiptText size={25}/><strong>No payment entries yet</strong><span>Record a demo payment to create a receipt entry.</span></div>}</section>
      </div>}
      <section className="panel">
        <div className="panel-heading"><div><h2>Raise a maintenance request</h2><p>Describe an issue in your apartment for the owner to review.</p></div><Wrench size={18}/></div>
        <form className="sm-request-form" onSubmit={submitRequest}>
          <label>Issue title<input required maxLength={90} value={requestTitle} onChange={(event) => setRequestTitle(event.target.value)} placeholder="e.g. Kitchen tap leakage"/></label>
          <label>Priority<select value={requestPriority} onChange={(event) => setRequestPriority(event.target.value as WorkOrder['priority'])}><option>Low</option><option>Medium</option><option>High</option><option>Critical</option></select></label>
          <label className="sm-description-field">Describe the issue<textarea required rows={3} maxLength={500} value={requestDescription} onChange={(event) => setRequestDescription(event.target.value)} placeholder="Add details to help the property owner understand the issue."/></label>
          <button className="button button-primary" type="submit"><Send size={15}/> Submit maintenance request</button>
        </form>
      </section>
      <section className="panel"><div className="panel-heading"><div><h2>My service requests</h2><p>Track requests associated with this resident account.</p></div><StatusBadge status={`${tenantOrders.length} requests`}/></div>{tenantOrders.length ? <div className="work-order-list">{tenantOrders.map((order) => <article className="work-order-card" key={order.id}><div className="work-order-main"><div className="work-order-icon"><Wrench size={18}/></div><div><div className="work-order-id">{order.id} · {order.priority.toUpperCase()} PRIORITY</div><h3>{order.title}</h3><p>{order.description}</p></div></div><StatusBadge status={order.status}/></article>)}</div> : <div className="empty-state"><ClipboardList size={25}/><strong>No requests submitted</strong><span>Your requests will appear here after submission.</span></div>}</section>
    </>}

    <InfoNote tone="amber">All residents, rents and payment records are fictional. Owner and tenant roles are demonstration views, not authenticated accounts. Payments are simulated locally; no funds are collected or transferred, and records do not synchronise across devices.</InfoNote>
  </div>
}

function Building2Icon() {
  return <span className="sm-building-glyph">DS</span>
}
