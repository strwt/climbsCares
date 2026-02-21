import type { Metadata, Viewport } from 'next'
import { Inter, Plus_Jakarta_Sans } from 'next/font/google'
import { Analytics } from '@vercel/analytics/next'
import { AppProvider } from '@/lib/app-context'
import { Navbar } from '@/components/navbar'
import { TooltipProvider } from '@/components/ui/tooltip'
import { Toaster } from '@/components/ui/toaster'
import './globals.css'

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" })
const jakarta = Plus_Jakarta_Sans({ subsets: ["latin"], variable: "--font-jakarta" })

export const metadata: Metadata = {
  title: 'Climbs Cares - Community Service Hub',
  description: 'A centralized hub for community service events and donations by Climbs Life and General Insurance Cooperative.',
}

export const viewport: Viewport = {
  themeColor: "#1e40af",
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en">
      <body suppressHydrationWarning className={`${inter.variable} ${jakarta.variable} font-sans antialiased`}>
        <AppProvider>
          <TooltipProvider>
            <Navbar />
            <main className="min-h-[calc(100vh-4rem)]">
              {children}
            </main>
          </TooltipProvider>
        </AppProvider>
        <Toaster />
        <Analytics />
      </body>
    </html>
  )
}
