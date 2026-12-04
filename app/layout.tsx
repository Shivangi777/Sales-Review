import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Global Teams AI · Call Review',
  description: 'Sales call scoring and coaching dashboard',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link href="https://fonts.googleapis.com/css2?family=Outfit:wght@500;600;700;800&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap" rel="stylesheet" />
        <link rel="icon" href="./mark.png" />
      </head>
      <body>{children}</body>
    </html>
  );
}
