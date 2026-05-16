import React from 'react';
import { Navbar } from './Navbar';
import { useI18n } from '@/lib/i18n';

interface LayoutProps {
  children: React.ReactNode;
}

export function Layout({ children }: LayoutProps) {
  const { dir } = useI18n();
  
  return (
    <div className="min-h-[100dvh] flex flex-col bg-background text-foreground" dir={dir}>
      <Navbar />
      <main className="flex-1 flex flex-col">
        {children}
      </main>
      <footer className="border-t py-8 md:py-12 bg-muted/40 mt-auto">
        <div className="container flex flex-col md:flex-row items-center justify-between gap-4 text-center md:text-left text-sm text-muted-foreground">
          <p>© {new Date().getFullYear()} PiMedic. All rights reserved.</p>
          <div className="flex gap-4">
            <a href="#" className="hover:text-foreground transition-colors">Terms</a>
            <a href="#" className="hover:text-foreground transition-colors">Privacy</a>
            <a href="#" className="hover:text-foreground transition-colors">Contact</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
