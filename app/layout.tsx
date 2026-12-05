/**
 * layout.tsx
 * Layout raiz da aplicação Next.js (App Router).
 * Define metadados globais, fontes e estrutura base da página.
 */

import type { Metadata } from 'next';
import { Poppins, Quicksand } from 'next/font/google';
import AnalyticsConsent from '@/components/AnalyticsConsent';
import './globals.css';

// ─── Configuração das Fontes ───────────────────────────────────────────────
// Poppins: usada para títulos (display)
const poppins = Poppins({
  subsets: ['latin'],
  weight: ['400', '600', '700', '800', '900'],
  variable: '--font-poppins',
  display: 'swap',
});

// Quicksand: usada para corpo do texto (mais arredondada e amigável)
const quicksand = Quicksand({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-quicksand',
  display: 'swap',
});

// ─── Metadados SEO ─────────────────────────────────────────────────────────
export const metadata: Metadata = {
  metadataBase: new URL('https://escolajerbs.com.br'),
  title: 'Escola JERBS | Berçário e Educação Infantil em Carapicuíba',
  description:
    'Berçário, maternal e pré-escola em Carapicuíba. Desde 1994, educação infantil com cuidado, brincadeiras e parceria com as famílias. Agende uma visita!',
  keywords: [
    'escola infantil Carapicuíba',
    'berçário Carapicuíba',
    'educação infantil particular',
    'Escola JERBS',
    'colégio infantil carapicuíba',
  ],
  icons: {
    icon: '/images/icon-logo-jerbs.png',
    shortcut: '/images/icon-logo-jerbs.png',
    apple: '/images/icon-logo-jerbs.png',
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  openGraph: {
    title: 'Escola JERBS | Educação que Transforma, Cuidado que Acolhe',
    description:
      'Desde 1994, formando gerações em Carapicuíba. Berçário, maternal e pré-escola com cuidado e educação lúdica.',
    url: 'https://escolajerbs.com.br',
    siteName: 'Escola JERBS',
    images: [
      {
        url: '/images/logo-jerbs.png',
        alt: 'Logo da Escola JERBS',
      },
    ],
    type: 'website',
    locale: 'pt_BR',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Escola JERBS | Berçário e Educação Infantil',
    description: 'Berçário e educação infantil em Carapicuíba, com cuidado e educação lúdica desde 1994.',
    images: ['/images/logo-jerbs.png'],
  },
};

// ─── Componente de Layout Raiz ─────────────────────────────────────────────
export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'School',
    'name': 'Escola JERBS',
    'alternateName': 'Escola Infantil JERBS',
    'url': 'https://escolajerbs.com.br',
    'logo': 'https://escolajerbs.com.br/images/icon-logo-jerbs.png',
    'description': 'Escola de educação infantil e berçário em Carapicuíba desde 1994.',
    'address': {
      '@type': 'PostalAddress',
      'streetAddress': 'Rua Versalhes, 150',
      'addressLocality': 'Carapicuíba',
      'addressRegion': 'SP',
      'postalCode': '06385-505',
      'addressCountry': 'BR'
    },
    'telephone': '+551141885153',
    'sameAs': [
      'https://www.instagram.com/escolajerbs',
      'https://www.facebook.com/Escola.Jerbs/'
    ]
  };

  return (
    <html lang="pt-BR" className={`${poppins.variable} ${quicksand.variable}`} suppressHydrationWarning translate="no">
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </head>
      <body className="bg-[#FDFAF6] antialiased overflow-x-hidden" suppressHydrationWarning>
        {children}
        <AnalyticsConsent />
      </body>
    </html>
  );
}
