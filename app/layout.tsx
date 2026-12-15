import type { Metadata } from "next";
import "./globals.css";
import { Header } from "@/components/site/Header";
import { Footer } from "@/components/site/Footer";

export const metadata: Metadata = {
  title: {
    default: "تردد — متجر عتاد الصوت والمكتب",
    template: "%s | تردد",
  },
  description:
    "متجر مصري كامل لعتاد الصوت والمكتب: سماعات، سبيكرات، كيبورد، ساعات، وشواحن — ببناء كامل من الواجهة للباك إند ولوحة إدارة.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ar" dir="rtl">
      <body className="min-h-screen antialiased">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:absolute focus:start-4 focus:top-4 focus:z-[100] focus:bg-ink focus:px-4 focus:py-2 focus:text-paper"
        >
          تخطَّ إلى المحتوى
        </a>
        <Header />
        <main id="main">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
