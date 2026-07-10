import type { Metadata } from 'next';
import './globals.css';
import { BrandProvider } from '@/context/BrandContext';
import { AuthProvider } from '@/context/AuthContext';

export const metadata: Metadata = {
  title: {
    default: 'EdSphere — Education Asset Suite',
    template: '%s | EdSphere',
  },
  description:
    'EdSphere is the professional automation dashboard for generating certificates, badges, and ATS-optimized resumes at scale.',
  keywords: ['certificate generator', 'resume builder', 'AI polish', 'EdTech', 'portfolio'],
  authors: [{ name: 'EdSphere Team' }],
  openGraph: {
    type: 'website',
    siteName: 'EdSphere',
    title: 'EdSphere — Education Asset Suite',
    description: 'Generate high-fidelity certificates and ATS-optimized resumes in your browser.',
    images: [{ url: '/og-image.png', width: 1200, height: 630 }],
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-brand="edmentor" suppressHydrationWarning>
      <head>
        <link rel="icon" href="/favicon.ico" sizes="any" />
        <meta name="theme-color" content="#F7F2EA" />
        <meta name="generator" content="EdSphere-Automation-Suite/1.0" />
        <meta name="edsphere:verification" content="es-open-graph-network-v1" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Sora:wght@700&family=Inter:wght@400;600&family=Poppins:wght@600&display=swap" rel="stylesheet" />
      </head>
      <body style={{ margin: 0, padding: 0, backgroundColor: '#F7F2EA' }}>
        <BrandProvider>
          <AuthProvider>{children}</AuthProvider>
        </BrandProvider>
      </body>
    </html>
  );
}
