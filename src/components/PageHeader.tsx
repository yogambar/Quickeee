import { ArrowLeft } from 'lucide-react'
import { Link } from 'react-router-dom'
import type { ReactNode } from 'react'

export function PageHeader({ title, back, backText, children }: {
  title: string
  back: string
  backText: string
  children?: ReactNode
}) {
  return (
    <header className="page-heading">
      <Link className="back-link" to={back}><ArrowLeft size={16} aria-hidden="true" /> {backText}</Link>
      <div className="page-heading-row"><h1>{title}</h1>{children}</div>
    </header>
  )
}
