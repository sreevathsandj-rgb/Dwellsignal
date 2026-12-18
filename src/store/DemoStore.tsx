import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { initialEvents, initialWorkOrders, properties as seedProperties } from '../data/demoData'
import type { EvidenceEvent, Property, WorkOrder } from '../data/types'

interface StoreValue {
  properties: Property[]
  events: EvidenceEvent[]
  workOrders: WorkOrder[]
  addEvent: (event: EvidenceEvent) => void
  addWorkOrder: (order: WorkOrder) => void
  updateWorkOrder: (id: string, status: WorkOrder['status']) => void
  operationalAnomalies: Record<string, boolean>
  setOperationalAnomaly: (propertyId: string, active: boolean) => void
  resetDemo: () => void
}

const Store = createContext<StoreValue | null>(null)
const STORAGE_KEY = 'dwellsignal-demo-v1'

type Stored = { events: EvidenceEvent[]; workOrders: WorkOrder[]; operationalAnomalies: Record<string, boolean> }
const defaultAnomalies = { 'PROP-DEMO-003': true }

function readStored(): Stored {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return { events: initialEvents, workOrders: initialWorkOrders, operationalAnomalies: defaultAnomalies }
    const parsed = JSON.parse(raw) as Partial<Stored>
    return {
      events: Array.isArray(parsed.events) ? parsed.events : initialEvents,
      workOrders: Array.isArray(parsed.workOrders) ? parsed.workOrders : initialWorkOrders,
      operationalAnomalies: parsed.operationalAnomalies && typeof parsed.operationalAnomalies === 'object' ? { ...defaultAnomalies, ...parsed.operationalAnomalies } : defaultAnomalies,
    }
  } catch {
    return { events: initialEvents, workOrders: initialWorkOrders, operationalAnomalies: defaultAnomalies }
  }
}

export function DemoStoreProvider({ children }: { children: ReactNode }) {
  const [stored, setStored] = useState<Stored>(() => readStored())
  useEffect(() => { localStorage.setItem(STORAGE_KEY, JSON.stringify(stored)) }, [stored])
  const value = useMemo<StoreValue>(() => ({
    properties: seedProperties,
    events: stored.events,
    workOrders: stored.workOrders,
    operationalAnomalies: stored.operationalAnomalies,
    setOperationalAnomaly: (propertyId, active) => setStored((old) => ({ ...old, operationalAnomalies: { ...old.operationalAnomalies, [propertyId]: active } })),
    addEvent: (event) => setStored((old) => ({ ...old, events: [event, ...old.events] })),
    addWorkOrder: (order) => setStored((old) => ({ ...old, workOrders: old.workOrders.some((x) => x.id === order.id) ? old.workOrders : [order, ...old.workOrders] })),
    updateWorkOrder: (id, status) => setStored((old) => ({ ...old, workOrders: old.workOrders.map((x) => x.id === id ? { ...x, status } : x) })),
    resetDemo: () => setStored({ events: initialEvents, workOrders: initialWorkOrders, operationalAnomalies: defaultAnomalies }),
  }), [stored])
  return <Store.Provider value={value}>{children}</Store.Provider>
}

export function useDemoStore() {
  const value = useContext(Store)
  if (!value) throw new Error('useDemoStore must be used inside DemoStoreProvider')
  return value
}
