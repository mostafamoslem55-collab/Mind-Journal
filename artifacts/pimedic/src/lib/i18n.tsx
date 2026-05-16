import React, { createContext, useContext, useState, useEffect } from 'react';

type Language = 'en' | 'ar';

interface Translations {
  [key: string]: {
    en: string;
    ar: string;
  };
}

const translations: Translations = {
  // Navigation
  "nav.home": { en: "Home", ar: "الرئيسية" },
  "nav.doctors": { en: "Doctors", ar: "الأطباء" },
  "nav.dashboard": { en: "Dashboard", ar: "لوحة التحكم" },
  "nav.patient_dashboard": { en: "My Bookings", ar: "حجوزاتي" },
  "nav.doctor_dashboard": { en: "Provider Portal", ar: "بوابة الطبيب" },

  // Home Page
  "home.hero.title": { en: "Medical Consultations, Powered by Pi", ar: "استشارات طبية، مدعومة بعملة Pi" },
  "home.hero.subtitle": { en: "Connect with certified doctors globally and pay seamlessly with Pi cryptocurrency.", ar: "تواصل مع أطباء معتمدين عالمياً وادفع بسهولة باستخدام عملة Pi." },
  "home.hero.cta": { en: "Find a Doctor", ar: "ابحث عن طبيب" },
  "home.stats.doctors": { en: "Registered Doctors", ar: "الأطباء المسجلين" },
  "home.stats.patients": { en: "Happy Patients", ar: "المرضى السعداء" },
  "home.stats.consultations": { en: "Consultations", ar: "الاستشارات" },
  "home.specialties.title": { en: "Browse by Specialty", ar: "تصفح حسب التخصص" },
  "home.top_doctors.title": { en: "Top Rated Doctors", ar: "أفضل الأطباء" },
  "home.how.title": { en: "How it Works", ar: "كيف تعمل المنصة" },
  "home.how.step1.title": { en: "1. Find a Doctor", ar: "1. ابحث عن طبيب" },
  "home.how.step1.desc": { en: "Browse our directory of certified professionals.", ar: "تصفح دليل المتخصصين المعتمدين لدينا." },
  "home.how.step2.title": { en: "2. Book & Pay", ar: "2. احجز وادفع" },
  "home.how.step2.desc": { en: "Select a time and pay securely with Pi.", ar: "حدد وقتاً وادفع بأمان باستخدام Pi." },
  "home.how.step3.title": { en: "3. Consult", ar: "3. استشر" },
  "home.how.step3.desc": { en: "Chat or video call with auto-translation.", ar: "دردشة أو مكالمة فيديو مع ترجمة تلقائية." },

  // General Actions
  "action.book": { en: "Book Appointment", ar: "احجز موعداً" },
  "action.view_profile": { en: "View Profile", ar: "عرض الملف الشخصي" },
  "action.search": { en: "Search", ar: "بحث" },
  "action.filter": { en: "Filter", ar: "تصفية" },
  "action.pay": { en: "Pay Now", ar: "ادفع الآن" },
  "action.send": { en: "Send", ar: "إرسال" },
  "action.save": { en: "Save", ar: "حفظ" },

  // Terms
  "term.rating": { en: "Rating", ar: "التقييم" },
  "term.reviews": { en: "Reviews", ar: "التقييمات" },
  "term.experience": { en: "Years Exp", ar: "سنوات الخبرة" },
  "term.rate": { en: "Rate/min", ar: "السعر/دقيقة" },
  "term.pi": { en: "π", ar: "π" },
  "term.available": { en: "Available", ar: "متاح" },
  "term.unavailable": { en: "Unavailable", ar: "غير متاح" },
};

interface I18nContextType {
  lang: Language;
  setLang: (lang: Language) => void;
  t: (key: string) => string;
  dir: 'ltr' | 'rtl';
  isRtl: boolean;
}

const I18nContext = createContext<I18nContextType | undefined>(undefined);

export function I18nProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLang] = useState<Language>(() => {
    const saved = localStorage.getItem('pimedic_lang');
    return (saved === 'ar' || saved === 'en') ? saved : 'en';
  });

  useEffect(() => {
    localStorage.setItem('pimedic_lang', lang);
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    document.documentElement.lang = lang;
  }, [lang]);

  const t = (key: string): string => {
    if (!translations[key]) {
      console.warn(`Translation key not found: ${key}`);
      return key;
    }
    return translations[key][lang];
  };

  return (
    <I18nContext.Provider value={{
      lang,
      setLang,
      t,
      dir: lang === 'ar' ? 'rtl' : 'ltr',
      isRtl: lang === 'ar'
    }}>
      {children}
    </I18nContext.Provider>
  );
}

export function useI18n() {
  const context = useContext(I18nContext);
  if (context === undefined) {
    throw new Error('useI18n must be used within an I18nProvider');
  }
  return context;
}
