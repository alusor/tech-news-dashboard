import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Tech News Dashboard",
  description: "AI/LLM news insights from HackerNews",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased">
        <nav className="glass border-b border-white/10 sticky top-0 z-50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between h-16">
              <div className="flex items-center gap-8">
                <a href="/" className="text-white font-medium text-lg">
                  Tech News
                </a>
                <div className="flex gap-4">
                  <a 
                    href="/" 
                    className="text-gray-300 hover:text-white transition-colors text-sm"
                  >
                    RSS Feed
                  </a>
                  <a 
                    href="/crawler" 
                    className="text-gray-300 hover:text-white transition-colors text-sm"
                  >
                    AI Crawler
                  </a>
                </div>
              </div>
            </div>
          </div>
        </nav>
        {children}
      </body>
    </html>
  );
}