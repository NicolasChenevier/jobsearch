'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'

const TABS = [
  { href: '/swipe',  label: 'Swipe',  num: 'V1' },
  { href: '/split',  label: 'Split',  num: 'V2' },
  { href: '/tabla',  label: 'Tabla',  num: 'V3' },
  { href: '/kanban', label: 'Kanban', num: 'V4' },
]

export default function NavHeader() {
  const path = usePathname()

  return (
    <header className="app-header">
      <div className="app-title">
        <span>JobSearch</span>
        <span className="app-tag">dashboard</span>
      </div>
      <nav className="app-nav">
        {TABS.map((t) => (
          <Link
            key={t.href}
            href={t.href}
            className={path.startsWith(t.href) ? 'active' : ''}
          >
            <span className="tab-num">{t.num}</span>{t.label}
          </Link>
        ))}
      </nav>
    </header>
  )
}
