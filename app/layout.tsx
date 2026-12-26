import type { Metadata } from 'next';
import {
  Inter,
  IBM_Plex_Sans_Arabic,
  Noto_Sans_Arabic,
  IBM_Plex_Mono,
} from 'next/font/google';
import './globals.css';

const inter = Inter({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-inter',
  display: 'swap',
});

const ibmPlexSansArabic = IBM_Plex_Sans_Arabic({
  subsets: ['arabic', 'latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-ibm-arabic',
  display: 'swap',
});

const notoSansArabic = Noto_Sans_Arabic({
  subsets: ['arabic'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-noto-arabic',
  display: 'swap',
});

const ibmPlexMono = IBM_Plex_Mono({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-ibm-mono',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'ArabEval — Arabic LLM Evaluation & Dialect Detector',
  description:
    'An offline evaluation workbench for Arabic language-model outputs featuring heuristic dialect detection, register analysis, side-by-side rubric scoring, benchmark tracking, and exportable results.',
  openGraph: {
    title: 'ArabEval — Arabic LLM Evaluation & Dialect Detector',
    description:
      'An offline evaluation workbench for Arabic language-model outputs featuring heuristic dialect detection, register analysis, side-by-side rubric scoring, benchmark tracking, and exportable results.',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'ArabEval — Arabic LLM Evaluation & Dialect Detector',
    description:
      'An offline evaluation workbench for Arabic language-model outputs featuring heuristic dialect detection, register analysis, side-by-side rubric scoring, benchmark tracking, and exportable results.',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      dir="ltr"
      className={`dark ${inter.variable} ${ibmPlexSansArabic.variable} ${notoSansArabic.variable} ${ibmPlexMono.variable}`}
      suppressHydrationWarning
    >
      <body
        className="min-h-screen bg-[#090d14] text-[#e7eef7] font-sans antialiased"
        suppressHydrationWarning
      >
        {children}
      </body>
    </html>
  );
}
