import type { Metadata } from 'next'
import { Inter, Roboto_Mono } from 'next/font/google'
import './globals.css'
import GlobalHeader from '@/components/shared/GlobalHeader'

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' })
const mono = Roboto_Mono({ subsets: ['latin'], variable: '--font-mono' })

export const metadata: Metadata = {
  title: 'INTELOPS | Mission Control',
  description: 'Geopolitical Intelligence Operations Environment',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" className={`${inter.variable} ${mono.variable} dark`}>
      <body className="bg-zinc-950 text-zinc-100 min-h-screen font-sans">
        <GlobalHeader />
        
        <div className="flex pt-16 h-screen overflow-hidden">
          {/* Left Sidebar */}
          <aside className="w-64 border-r border-zinc-900 bg-zinc-950/80 p-4 shrink-0 flex flex-col gap-2">
            <nav className="flex flex-col gap-2">
              <a href="/" className="px-4 py-2 hover:bg-zinc-900 rounded-md text-sm font-mono tracking-wide text-zinc-400 hover:text-white transition-colors">OVERVIEW</a>
              <a href="/signal" className="px-4 py-2 hover:bg-zinc-900 rounded-md text-sm font-mono tracking-wide text-blue-400 hover:bg-blue-900/10 transition-colors">SIGNAL DOMAIN</a>
              <a href="/infrastructure" className="px-4 py-2 hover:bg-zinc-900 rounded-md text-sm font-mono tracking-wide text-amber-500 hover:bg-amber-900/10 transition-colors">INFRASTRUCTURE</a>
              <a href="/events" className="px-4 py-2 hover:bg-zinc-900 rounded-md text-sm font-mono tracking-wide text-emerald-500 hover:bg-emerald-900/10 transition-colors">EVENTS</a>
              <a href="/human" className="px-4 py-2 hover:bg-zinc-900 rounded-md text-sm font-mono tracking-wide text-purple-500 hover:bg-purple-900/10 transition-colors">HUMAN SIM</a>
            </nav>
            
            <div className="mt-auto border-t border-zinc-900 pt-4">
              <div className="text-[10px] text-zinc-600 font-mono text-center">
                CONNECTION: ws://localhost:8000
                <br />
                INTELOPS FOUNDATION v1.0
              </div>
            </div>
          </aside>

          {/* Main Content Area */}
          <main className="flex-1 relative overflow-auto">
            {children}
          </main>
        </div>
      </body>
    </html>
  )
}
