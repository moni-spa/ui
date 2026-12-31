import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import '@moni-labs/ui/styles';

export const metadata: Metadata = {
  title: 'M3E + Next.js Starter',
  description: 'Material Design 3 Expressive with React Server Components.',
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" data-mn-motion="expressive">
      <body>{children}</body>
    </html>
  );
}
