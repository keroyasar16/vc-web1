import type { Metadata, Viewport } from 'next'
import { Inter } from 'next/font/google'
import { Providers } from './providers'
import '@/styles/globals.css'

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-sans',
  display: 'swap',
})

export const metadata: Metadata = {
  title: {
    default: 'VC Admin Panel',
    template: '%s | VC Admin Panel',
  },
  description: 'VC Chat uygulaması için yönetici paneli',
  keywords: ['VC', 'Admin', 'Panel', 'Chat', 'Voice', 'Moderation'],
  authors: [{ name: 'VC Team' }],
  creator: 'VC Team',
  publisher: 'VC Chats',
  robots: 'noindex, nofollow',
  openGraph: {
    type: 'website',
    locale: 'tr_TR',
    url: 'https://panel.vcchats.com',
    siteName: 'VC Admin Panel',
    title: 'VC Admin Panel',
    description: 'VC Chat uygulaması için yönetici paneli',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'VC Admin Panel',
    description: 'VC Chat uygulaması için yönetici paneli',
  },
  verification: {
    google: 'your-google-verification-code',
  },
}

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#ffffff' },
    { media: '(prefers-color-scheme: dark)', color: '#0f0f1a' },
  ],
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="tr" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Space+Grotesk:wght@500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className={`${inter.variable} font-sans antialiased`}>
        <Providers>{children}</Providers>
      </body>
    </html>
  )
}