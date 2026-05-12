import type { Metadata, Viewport } from 'next';
import { Inter } from 'next/font/google';
import { ThemeProvider } from '@/components/layout/theme-provider';
import { Toaster } from 'sonner';
import './globals.css';

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' });

export const metadata: Metadata = {
  title: {
    default: 'NexusAI — Intelligent AI Agent Platform',
    template: '%s | NexusAI',
  },
  description:
    'Production-ready AI Agent platform with multi-model support, RAG, web search, and intelligent automation.',
  keywords: ['AI', 'ChatGPT', 'Claude', 'AI Agent', 'LangChain', 'RAG', 'Automation'],
  authors: [{ name: 'NexusAI Team' }],
  openGraph: {
    type: 'website',
    title: 'NexusAI — Intelligent AI Agent Platform',
    description: 'Chat with AI, run agents, analyze documents, and automate workflows.',
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${inter.variable} font-sans antialiased`}>
        <ThemeProvider
          attribute="class"
          defaultTheme="dark"
          enableSystem
          disableTransitionOnChange
        >
          {children}
          <Toaster
            position="top-right"
            richColors
            closeButton
            toastOptions={{ duration: 4000 }}
          />
        </ThemeProvider>
      </body>
    </html>
  );
}
