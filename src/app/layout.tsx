import type { ReactNode } from 'react'

import { Anek_Devanagari, Mukta } from 'next/font/google'
import type { Metadata, Viewport } from 'next'

import { SiteFooter } from '@/components/layout/site-footer'
import { SiteHeader } from '@/components/layout/site-header'
import { ThemeProvider } from '@/components/providers/theme-provider'

import { cn } from '@/lib/utils'

import './globals.css'

const display = Anek_Devanagari({
  variable: '--font-anek',
  subsets: ['latin', 'devanagari'],
  axes: ['wdth']
})

const body = Mukta({
  variable: '--font-mukta',
  subsets: ['latin', 'devanagari'],
  weight: ['400', '600']
})

export const metadata: Metadata = {
  title: { template: '%s · Abhyaas', default: 'Abhyaas' },
  description: 'Everything I am learning, one project at a time.'
}

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#f4ede5' },
    { media: '(prefers-color-scheme: dark)', color: '#171513' }
  ]
}

const RootLayout = ({ children }: Readonly<{ children: ReactNode }>) => {
  return (
    <html lang='en' className={cn(display.variable, body.variable, 'antialiased')} suppressHydrationWarning>
      <body className='flex min-h-dvh flex-col'>
        <ThemeProvider attribute='class' defaultTheme='system' enableSystem disableTransitionOnChange>
          <SiteHeader />
          {children}
          <SiteFooter />
        </ThemeProvider>
      </body>
    </html>
  )
}

export default RootLayout
