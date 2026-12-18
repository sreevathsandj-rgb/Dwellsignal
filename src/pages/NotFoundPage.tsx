import { Link } from 'react-router-dom'
import { ArrowLeft, SearchX } from 'lucide-react'
export default function NotFoundPage(){return <div className="not-found"><div className="not-found-icon"><SearchX size={30}/></div><div className="eyebrow">404 · PAGE NOT FOUND</div><h1>This record could not be found.</h1><p>The page may have moved or the requested record is not part of the demonstration dataset.</p><Link to="/" className="button button-primary"><ArrowLeft size={16}/> Return to overview</Link></div>}
