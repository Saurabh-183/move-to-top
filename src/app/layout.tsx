import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'ScrollUp - Instant & Auto Scroll to Top for ChatGPT, PDFs, and Everywhere',
  description: 'The ultimate tool to reach the top of long ChatGPT conversations, PDFs, image feeds, and web pages effortlessly.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark">
      <body className="antialiased selection:bg-brand-500 selection:text-white">
        {children}
      </body>
    </html>
  );
}
