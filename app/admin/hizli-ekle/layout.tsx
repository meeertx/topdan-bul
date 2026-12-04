import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Kurucu Saha Ekranı',
  robots: { index: false, follow: false },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
