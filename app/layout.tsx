import type { Metadata } from 'next'
import { Caveat, Kalam } from 'next/font/google'
import './globals.css'
import Providers from './providers'
import NavHeader from './NavHeader'

const caveat = Caveat({ subsets: ['latin'], variable: '--font-caveat' })
const kalam  = Kalam({ subsets: ['latin'], weight: ['400', '700'], variable: '--font-kalam' })

export const metadata: Metadata = {
  title: 'JobSearch — job_opportunities',
  description: 'Dashboard personal para revisar y gestionar ofertas de trabajo',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es" className={`${caveat.variable} ${kalam.variable}`}>
      <body>
        <Providers>
          <div className="app-shell">
            <NavHeader />
            <main className="app-stage">{children}</main>
          </div>
        </Providers>
      </body>
    </html>
  )
}
