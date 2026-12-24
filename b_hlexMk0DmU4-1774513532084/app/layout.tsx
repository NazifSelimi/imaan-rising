import type { Metadata, Viewport } from 'next'
import { Geist, Geist_Mono, Amiri } from 'next/font/google'
import { Analytics } from '@vercel/analytics/next'
import './globals.css'

const geistSans = Geist({ 
  subsets: ["latin"],
  variable: "--font-sans"
});
const geistMono = Geist_Mono({ 
  subsets: ["latin"],
  variable: "--font-mono"
});
const amiri = Amiri({ 
  subsets: ["arabic"],
  weight: ["400", "700"],
  variable: "--font-arabic"
});

export const metadata: Metadata = {
  title: 'Imaan Rising - Strengthen Your Faith Daily',
  description: 'Your companion for spiritual growth. Track prayers, read Quran with progress tracking, find Qibla direction, and explore authentic Hadith - all in one beautiful app.',
  generator: 'v0.app',
  keywords: ['Muslim app', 'prayer times', 'Quran', 'Qibla', 'Islamic app', 'Hadith', 'Salah tracker'],
  icons: {
    icon: [
      {
        url: '/icon-light-32x32.png',
        media: '(prefers-color-scheme: light)',
      },
      {
        url: '/icon-dark-32x32.png',
        media: '(prefers-color-scheme: dark)',
      },
      {
        url: '/icon.svg',
        type: 'image/svg+xml',
      },
    ],
    apple: '/apple-icon.png',
  },
}

export const viewport: Viewport = {
  themeColor: '#2d6a4f',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable} ${amiri.variable}`}>
      <body className="font-sans antialiased">
        {children}
        <Analytics />
      </body>
    </html>
  )
}
