import type { LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'

export function EmptyState({ icon: Icon, title, description, children }: {
  icon: LucideIcon
  title: string
  description: string
  children: ReactNode
}) {
  return (
    <section className="empty-state">
      <div className="empty-icon"><Icon aria-hidden="true" size={27} /></div>
      <h2>{title}</h2>
      <p>{description}</p>
      {children}
    </section>
  )
}
