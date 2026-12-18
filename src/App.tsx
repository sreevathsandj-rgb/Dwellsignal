import { Navigate, Route, Routes } from 'react-router-dom'
import AppShell from './components/AppShell'
import HomePage from './pages/HomePage'
import PropertiesPage from './pages/PropertiesPage'
import PropertyPage from './pages/PropertyPage'
import DueDiligencePage from './pages/DueDiligencePage'
import EvidencePage from './pages/EvidencePage'
import TimelinePage from './pages/TimelinePage'
import BuildingPage from './pages/BuildingPage'
import OperationsPage from './pages/OperationsPage'
import MaintenancePage from './pages/MaintenancePage'
import RentalPage from './pages/RentalPage'
import MethodologyPage from './pages/MethodologyPage'
import GuidePage from './pages/GuidePage'
import NotFoundPage from './pages/NotFoundPage'
import DecisionBriefPage from './pages/DecisionBriefPage'

export default function App() {
  return <Routes><Route element={<AppShell/>}>
    <Route path="/" element={<HomePage/>}/>
    <Route path="/properties" element={<PropertiesPage/>}/>
    <Route path="/properties/:slug" element={<PropertyPage/>}/>
    <Route path="/properties/:slug/due-diligence" element={<DueDiligencePage/>}/>
    <Route path="/properties/:slug/evidence" element={<EvidencePage/>}/>
    <Route path="/properties/:slug/timeline" element={<TimelinePage/>}/>
    <Route path="/properties/:slug/building" element={<BuildingPage/>}/>
    <Route path="/properties/:slug/operations" element={<OperationsPage/>}/>
    <Route path="/properties/:slug/maintenance" element={<MaintenancePage/>}/>
    <Route path="/properties/:slug/rentals" element={<RentalPage/>}/>
    <Route path="/methodology" element={<MethodologyPage/>}/>
    <Route path="/decision-brief" element={<DecisionBriefPage/>}/>
    <Route path="/demo-guide" element={<GuidePage/>}/>
    <Route path="/documents/:propertySlug/:filename" element={<DocumentRedirect/>}/>
    <Route path="/404" element={<NotFoundPage/>}/>
    <Route path="*" element={<Navigate to="/404" replace/>}/>
  </Route></Routes>
}

function DocumentRedirect() { return <NotFoundPage/> }
