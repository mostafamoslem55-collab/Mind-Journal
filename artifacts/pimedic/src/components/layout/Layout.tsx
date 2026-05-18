import React from 'react';
import { Link } from 'wouter';
import { Navbar } from './Navbar';
import { useI18n } from '@/lib/i18n';
import { FeedbackButton } from '@/components/FeedbackButton';

interface LayoutProps {
  children: React.ReactNode;
}

export function Layout({ children }: LayoutProps) {
  const { dir, lang } = useI18n();
  
  return (
    <div className="min-h-[100dvh] flex flex-col bg-background text-foreground" dir={dir}>
      <Navbar />
      <main className="flex-1 flex flex-col">
        {children}
      </main>
      <FeedbackButton />
      <footer className="border-t py-8 md:py-12 bg-muted/40 mt-auto">
        <div className="container flex flex-col md:flex-row items-center justify-between gap-4 text-center md:text-left text-sm text-muted-foreground">
          <p>© {new Date().getFullYear()} PiMedic. All rights reserved.</p>
          <div className="flex gap-4">
            <Link href="/terms" className="hover:text-foreground transition-colors">{lang === "ar" ? "الشروط" : "Terms"}</Link>
            <Link href="/privacy" className="hover:text-foreground transition-colors">{lang === "ar" ? "الخصوصية" : "Privacy"}</Link>
            <a href="mailto:Mostafamoslem55@gmail.com" className="hover:text-foreground transition-colors">{lang === "ar" ? "تواصل معنا" : "Contact"}</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
