import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: 'Sigma Pack — 1100+ Tools & Resources, Lifetime Access Rs 1,000',
  description:
    'Sigma Pack: 1100+ AI tools, courses, premium apps aur methods ek hi private Telegram channel mein. One-time Rs 1,000 — lifetime access, daily updates.',
};

// Runs before first paint: restores the saved Day/Night choice (default Day).
const themeInit = `try{var t=localStorage.getItem('sp-theme');if(t==='dark'){document.documentElement.dataset.theme='dark';}}catch(e){}`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Plus+Jakarta+Sans:wght@500;600;700;800&display=swap"
          rel="stylesheet"
        />
        <script dangerouslySetInnerHTML={{ __html: themeInit }} />
      </head>
      <body className="font-sans antialiased bg-navy text-slate-100">
        {children}
      </body>
    </html>
  );
}
