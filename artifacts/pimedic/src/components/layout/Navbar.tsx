import React from 'react';
import { useI18n } from '@/lib/i18n';
import { Link } from 'wouter';
import { Button } from '@/components/ui/button';
import { Stethoscope, Globe } from 'lucide-react';

export function Navbar() {
  const { lang, setLang, t, isRtl } = useI18n();

  const toggleLang = () => {
    setLang(lang === 'en' ? 'ar' : 'en');
  };

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-16 items-center justify-between">
        <div className="flex items-center gap-6">
          <Link href="/" className="flex items-center gap-2">
            <div className="bg-primary text-primary-foreground p-1.5 rounded-lg">
              <Stethoscope className="h-5 w-5" />
            </div>
            <span className="font-bold text-xl tracking-tight">PiMedic</span>
          </Link>
          
          <nav className="hidden md:flex gap-6">
            <Link href="/" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">
              {t('nav.home')}
            </Link>
            <Link href="/doctors" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">
              {t('nav.doctors')}
            </Link>
          </nav>
        </div>

        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={toggleLang} title="Toggle Language" aria-label="Toggle Language">
            <Globe className="h-5 w-5" />
            <span className="sr-only">Toggle Language</span>
            <span className="absolute -top-1 -right-1 text-[10px] font-bold bg-primary text-primary-foreground px-1 rounded-sm">
              {lang === 'en' ? 'AR' : 'EN'}
            </span>
          </Button>
          
          <div className="flex items-center gap-2">
            <Link href="/dashboard/patient/1">
              <Button variant="outline" className="hidden sm:flex">
                {t('nav.patient_dashboard')}
              </Button>
            </Link>
            <Link href="/doctors">
              <Button>{t('action.book')}</Button>
            </Link>
          </div>
        </div>
      </div>
    </header>
  );
}
