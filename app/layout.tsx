import type {Metadata} from 'next';
import './globals.css'; // Global styles

export const metadata: Metadata = {
  title: 'VectorLab — AI-Native UI Design & Code Studio',
  description:
    'Open-source AI-native UI design studio with an infinite vector canvas, flexbox auto-layout, interactive prototyping, React/Tailwind code export, and VectorLab Make AI component generation.',
  openGraph: {
    title: 'VectorLab — AI-Native UI Design & Code Studio',
    description:
      'Open-source AI-native UI design studio with an infinite vector canvas, flexbox auto-layout, interactive prototyping, React/Tailwind code export, and VectorLab Make AI component generation.',
  },
};

export default function RootLayout({children}: {children: React.ReactNode}) {
  return (
    <html lang="en">
      <body suppressHydrationWarning>{children}</body>
    </html>
  );
}
