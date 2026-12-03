import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Mağaza & Atölye Vitrinim',
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
