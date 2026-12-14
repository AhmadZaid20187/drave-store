import './globals.css'
import { Inter, Playfair_Display } from 'next/font/google'
import { getSiteUrl } from '@/lib/site-url'

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
})

const playfair = Playfair_Display({
  subsets: ['latin'],
  style: ['normal', 'italic'],
  variable: '--font-playfair',
  display: 'swap',
})

// Site-wide metadata. metadataBase turns relative URLs (share images,
// canonicals) into full links on the live domain (src/lib/site-url.js).
export const metadata = {
  metadataBase: new URL(getSiteUrl()),
  title: {
    default: 'DRAVE — Built Different. Worn Proud.',
    template: '%s | DRAVE',
  },
  description:
    'Premium streetwear crafted for those who define their own standard. Shop DRAVE — exclusive designs, finest fabrics, timeless silhouettes.',
  keywords: ['DRAVE', 'premium streetwear', 'fashion', 'Bangladesh', 'clothing brand'],
  openGraph: {
    type: 'website',
    siteName: 'DRAVE',
    title: 'DRAVE — Built Different. Worn Proud.',
    description: 'Premium streetwear crafted for those who define their own standard.',
    images: [{ url: '/assets/hero/hero-1.jpg', alt: 'DRAVE streetwear' }],
  },
  twitter: { card: 'summary_large_image' },
}

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className={`${inter.variable} ${playfair.variable} font-sans antialiased`}>
        {children}
      </body>
    </html>
  )
}