import { useEffect, useState } from 'react'
import { Navigate, useParams } from 'react-router-dom'
import { BadgeIndianRupee, CalendarDays, CheckCircle2, ReceiptText } from 'lucide-react'
import { useDemoStore } from '../store/DemoStore'
import { InfoNote, PageHeader, StatusBadge } from '../components/Ui'

type PaymentState=Record<string,'Paid'|'Due'|'Overdue'>
export default function RentalPage(){
 const {slug}=useParams();const {properties}=useDemoStore();const p=properties.find(x=>x.slug===slug);const key=`dwellsignal-payments-${p?.id}`
 const [payments,setPayments]=useState<PaymentState>({})
 useEffect(()=>{try{const raw=localStorage.getItem(key);setPayments(raw?JSON.parse(raw):{})}catch{setPayments({})}},[key])
 useEffect(()=>{localStorage.setItem(key,JSON.stringify(payments))},[key,payments])
 if(!p)return <Navigate to="/404" replace/>
 const rows=p.apartments.slice(0,12).map((a,i)=>({...a,status:payments[a.id]??(i%5===0?'Overdue':i%3===0?'Due':'Paid') as 'Paid'|'Due'|'Overdue'}))
 const paid=rows.filter(x=>x.status==='Paid').length;const pending=rows.filter(x=>x.status!=='Paid').length
 return <div className="page-stack"><PageHeader eyebrow={`${p.name.toUpperCase()} · RENTAL MANAGEMENT`} title="Rental & payment register" description="Review illustrative tenant records, monthly rent and simulated payment status. This is not a payment gateway or financial ledger."/><div className="stat-grid"><div className="stat-card"><div className="stat-icon blue"><ReceiptText size={19}/></div><div className="stat-label">Visible apartment records</div><div className="stat-value">{rows.length}</div></div><div className="stat-card"><div className="stat-icon teal"><CheckCircle2 size={19}/></div><div className="stat-label">Marked paid</div><div className="stat-value">{paid}</div></div><div className="stat-card"><div className="stat-icon amber"><CalendarDays size={19}/></div><div className="stat-label">Due / overdue</div><div className="stat-value">{pending}</div></div><div className="stat-card"><div className="stat-icon purple"><BadgeIndianRupee size={19}/></div><div className="stat-label">Illustrative monthly rent</div><div className="stat-value">₹{rows.reduce((n,a)=>n+a.rent,0).toLocaleString('en-IN')}</div></div></div><section className="panel"><div className="panel-heading"><div><h2>Tenant payment register</h2><p>Demo records for the first 12 apartments. Changes persist in this browser.</p></div><StatusBadge status="Payment simulator"/></div><div className="table-wrap"><table className="data-table"><thead><tr><th>Apartment</th><th>Tenant (fictional)</th><th>Monthly rent</th><th>Due date</th><th>Status</th><th>Action</th></tr></thead><tbody>{rows.map(a=><tr key={a.id}><td><strong>{a.unit}</strong></td><td>{a.tenant}</td><td>₹{a.rent.toLocaleString('en-IN')}</td><td>5th of month</td><td><StatusBadge status={a.status}/></td><td><button className="table-action" onClick={()=>setPayments(old=>({...old,[a.id]:a.status==='Paid'?'Due':'Paid'}))}>{a.status==='Paid'?'Mark due':'Mark received'}</button></td></tr>)}</tbody></table></div></section><InfoNote tone="amber">All tenants and amounts are fictional. Payment controls only change a local demonstration status. No money is collected, transferred or reconciled.</InfoNote></div>
}
