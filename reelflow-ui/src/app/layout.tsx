import type { Metadata } from "next";
import { ThemeProvider } from 'next-themes'
import "./globals.css";

export const metadata: Metadata = {
  title: "ReelFlow AI",
  description: "Turn one video into 20+ pieces of content with AI",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="antialiased transition-colors duration-300">
        <ThemeProvider
          attribute="class"
          defaultTheme="dark"
          enableSystem
          disableTransitionOnChange={false}
        >
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}