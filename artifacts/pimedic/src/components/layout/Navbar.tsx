import React from 'react';
import { useI18n } from '@/lib/i18n';
import { Link } from 'wouter';
import { Button } from '@/components/ui/button';
import { Stethoscope, Globe, User, Pi } from 'lucide-react';
import { usePiAuth } from '@/lib/piAuth';

export function Navbar() {
  const { lang, setLang, t, isRtl } = useI18n();
  const { patientId, user, isAuthenticated, isLoading, login } = usePiAuth();

  const toggleLang = () => setLang(lang === 'en' ? 'ar' : 'en');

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

        <div className="flex items-center gap-3">
          <Button variant="ghost" size="icon" onClick={toggleLang} title="Toggle Language" className="relative">
            <Globe className="h-5 w-5" />
            <span className="absolute -top-1 -right-1 text-[10px] font-bold bg-primary text-primary-foreground px-1 rounded-sm">
              {lang === 'en' ? 'AR' : 'EN'}
            </span>
          </Button>

          {/* Pi auth display */}
          {isAuthenticated && user ? (
            <div className="hidden sm:flex items-center gap-1.5 text-xs bg-violet-50 border border-violet-200 text-violet-700 px-2.5 py-1.5 rounded-full font-medium">
              <Pi className="h-3.5 w-3.5" />
              {user.username}
            </div>
          ) : (
            <Button
              variant="ghost"
              size="sm"
              className="hidden sm:flex gap-1.5 text-xs h-8"
              onClick={login}
              disabled={isLoading}
            >
              <Pi className="h-3.5 w-3.5" />
              {isLoading ? (lang === 'ar' ? 'جارٍ...' : 'Connecting...') : (lang === 'ar' ? 'تسجيل Pi' : 'Pi Login')}
            </Button>
          )}

          <div className="flex items-center gap-2">
            <Link href={`/dashboard/patient/${patientId}`}>
              <Button variant="outline" className="hidden sm:flex gap-1.5">
                <User className="h-4 w-4" />
                {t('nav.patient_dashboard')}
              </Button>
            </Link>
            <Link href="/doctor-dashboard">
              <Button variant="outline" className="hidden sm:flex gap-1.5 border-emerald-400 text-emerald-700 hover:bg-emerald-50 hover:border-emerald-500">
                <Stethoscope className="h-4 w-4" />
                {lang === 'ar' ? 'انضم إلينا' : 'Join Us'}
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
