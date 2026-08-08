import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Chatiksa',
  description: 'Enterprise AI agent + omnichannel inbox',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id">
      <body>{children}</body>
    </html>
  );
}
