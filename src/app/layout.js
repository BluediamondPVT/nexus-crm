import { Inter } from "next/font/google";
import "./globals.css";

// Yeh 'Inter' font Next.js directly Google se optimize karke load karega
const inter = Inter({ subsets: ["latin"] });

export const metadata = {
  title: "Nexus CRM",
  description: "Premium Awwwards-style CRM",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      {/* antialiased class font ko ekdum smooth aur sharp banati hai */}
      <body className={`${inter.className} antialiased min-h-screen bg-gray-50 text-gray-900`}>
        {children}
      </body>
    </html>
  );
}