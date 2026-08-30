import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'VedaAI',
  description: 'Upload a question paper and answer sheet to automatically map and grade student answers',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
