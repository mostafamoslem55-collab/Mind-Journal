import { Layout } from "@/components/layout/Layout";
import { useI18n } from "@/lib/i18n";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { Shield, ArrowRight, Star, Stethoscope, Users, Heart, Globe2, HandHeart, Zap, ShieldCheck } from "lucide-react";
import { useListSpecialties, useGetOverviewStats, useListDoctors } from "@workspace/api-client-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Card, CardContent } from "@/components/ui/card";
import { useEffect, useState } from "react";

interface Review { id: number; doctorId: number; rating: number; comment: string; commentAr: string; }
interface Doctor { id: number; name: string; nameAr: string; specialty: string; specialtyAr: string; }

export default function Home() {
  const { t, isRtl, lang } = useI18n();

  const { data: stats, isLoading: statsLoading } = useGetOverviewStats();
  const { data: specialties, isLoading: specsLoading } = useListSpecialties();
  const { data: topDoctors, isLoading: docsLoading } = useListDoctors({ available: true });

  const [reviews, setReviews] = useState<Review[]>([]);
  const [doctors, setDoctors] = useState<Record<number, Doctor>>({});
  useEffect(() => {
    fetch("/api/doctors")
      .then(r => r.json())
      .then((docs: Doctor[]) => {
        const map: Record<number, Doctor> = {};
        docs.forEach(d => { map[d.id] = d; });
        setDoctors(map);
        return Promise.all(docs.slice(0, 4).map(d =>
          fetch(`/api/doctors/${d.id}/reviews`).then(r => r.json())
        ));
      })
      .then((allReviews: Review[][]) => {
        const flat = allReviews.flat().filter(r => r.rating >= 4 && r.comment);
        setReviews(flat.slice(0, 6));
      })
      .catch(() => {});
  }, []);

  return (
    <Layout>
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-primary/5 py-20 md:py-32 border-b">
        <div className="container relative z-10 flex flex-col items-center text-center">
          <div className="inline-flex items-center rounded-full border border-primary/20 bg-primary/10 px-3 py-1 text-sm font-medium text-primary mb-8">
            <Shield className="mr-2 h-4 w-4" />
            Secure Pi Payments
          </div>
          <h1 className="text-4xl md:text-6xl font-bold tracking-tight text-foreground max-w-3xl mb-6">
            {t("home.hero.title")}
          </h1>
          <p className="text-xl text-muted-foreground max-w-2xl mb-10">
            {t("home.hero.subtitle")}
          </p>
          <div className="flex flex-col sm:flex-row gap-4 w-full sm:w-auto">
            <Link href="/doctors">
              <Button size="lg" className="w-full sm:w-auto h-12 px-8 text-base">
                {t("home.hero.cta")}
                <ArrowRight className={`ml-2 h-5 w-5 ${isRtl ? 'rotate-180' : ''}`} />
              </Button>
            </Link>
            <Link href="/emergency">
              <Button size="lg" variant="outline" className="w-full sm:w-auto h-12 px-8 text-base border-red-400 text-red-600 hover:bg-red-50 hover:border-red-500 gap-2">
                <Zap className="h-5 w-5" />
                {lang === "ar" ? "استشارة طارئة فورية" : "Emergency Consultation"}
              </Button>
            </Link>
          </div>
        </div>
        
        {/* Abstract background shapes */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-primary/10 rounded-full blur-3xl opacity-50 pointer-events-none" />
      </section>

      {/* Stats Section */}
      <section className="border-b bg-card py-12">
        <div className="container grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="flex flex-col items-center text-center space-y-2">
            <div className="text-4xl font-bold text-primary">
              {statsLoading ? <Skeleton className="h-10 w-20" /> : stats?.totalDoctors || "0"}
            </div>
            <div className="text-sm font-medium text-muted-foreground">{t("home.stats.doctors")}</div>
          </div>
          <div className="flex flex-col items-center text-center space-y-2">
            <div className="text-4xl font-bold text-primary">
              {statsLoading ? <Skeleton className="h-10 w-20" /> : stats?.completedConsultations || "0"}
            </div>
            <div className="text-sm font-medium text-muted-foreground">{t("home.stats.consultations")}</div>
          </div>
          <div className="flex flex-col items-center text-center space-y-2">
            <div className="text-4xl font-bold text-primary">
              {statsLoading ? <Skeleton className="h-10 w-20" /> : stats?.totalPatients || "0"}
            </div>
            <div className="text-sm font-medium text-muted-foreground">{t("home.stats.patients")}</div>
          </div>
          <div className="flex flex-col items-center text-center space-y-2">
            <div className="text-4xl font-bold text-primary flex items-center gap-1">
              <span className="font-serif italic font-medium">π</span>
              {statsLoading ? <Skeleton className="h-10 w-20" /> : stats?.totalPiEarned || "0"}
            </div>
            <div className="text-sm font-medium text-muted-foreground">Total Pi Paid</div>
          </div>
        </div>
      </section>

      {/* Specialties Section */}
      <section className="py-20 bg-muted/30">
        <div className="container">
          <div className="flex flex-col items-center text-center mb-12">
            <h2 className="text-3xl font-bold tracking-tight mb-4">{t("home.specialties.title")}</h2>
            <p className="text-muted-foreground max-w-2xl">Find the right specialist for your specific medical needs.</p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {specsLoading ? (
               Array.from({ length: 8 }).map((_, i) => (
                 <Skeleton key={i} className="h-24 w-full rounded-xl" />
               ))
            ) : (
              specialties?.map((spec) => (
                <Link key={spec.specialty} href={`/doctors?specialty=${encodeURIComponent(spec.specialty)}`}>
                  <Card className="hover:border-primary/50 transition-colors cursor-pointer bg-card hover:shadow-md">
                    <CardContent className="p-6 flex flex-col items-center text-center gap-3">
                      <div className="p-3 bg-primary/10 text-primary rounded-full">
                        <Stethoscope className="h-6 w-6" />
                      </div>
                      <div>
                        <div className="font-semibold">{lang === 'ar' ? spec.specialtyAr : spec.specialty}</div>
                        <div className="text-xs text-muted-foreground mt-1">{spec.count} Doctors</div>
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              ))
            )}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="py-20 border-t bg-card">
        <div className="container">
          <div className="flex flex-col items-center text-center mb-16">
            <h2 className="text-3xl font-bold tracking-tight mb-4">{t("home.how.title")}</h2>
            <p className="text-muted-foreground max-w-2xl">A seamless experience from booking to consultation.</p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            <div className="flex flex-col items-center text-center">
              <div className="h-16 w-16 bg-primary text-primary-foreground rounded-2xl flex items-center justify-center shadow-lg mb-6 rotate-3">
                <Users className="h-8 w-8" />
              </div>
              <h3 className="text-xl font-bold mb-2">{t("home.how.step1.title")}</h3>
              <p className="text-muted-foreground">{t("home.how.step1.desc")}</p>
            </div>
            
            <div className="flex flex-col items-center text-center">
              <div className="h-16 w-16 bg-emerald-500 text-white rounded-2xl flex items-center justify-center shadow-lg mb-6 -rotate-3">
                <span className="font-serif italic font-bold text-3xl">π</span>
              </div>
              <h3 className="text-xl font-bold mb-2">{t("home.how.step2.title")}</h3>
              <p className="text-muted-foreground">{t("home.how.step2.desc")}</p>
            </div>

            <div className="flex flex-col items-center text-center">
              <div className="h-16 w-16 bg-blue-500 text-white rounded-2xl flex items-center justify-center shadow-lg mb-6 rotate-3">
                <Stethoscope className="h-8 w-8" />
              </div>
              <h3 className="text-xl font-bold mb-2">{t("home.how.step3.title")}</h3>
              <p className="text-muted-foreground">{t("home.how.step3.desc")}</p>
            </div>
          </div>
        </div>
      </section>

      {/* Charity Banner */}
      <section className="relative overflow-hidden py-24 border-t">
        {/* Deep warm gradient background */}
        <div className="absolute inset-0 bg-gradient-to-br from-rose-950 via-rose-900 to-orange-900" />
        {/* Subtle texture overlay */}
        <div className="absolute inset-0 opacity-10"
          style={{
            backgroundImage: `radial-gradient(circle at 20% 50%, white 1px, transparent 1px),
                              radial-gradient(circle at 80% 20%, white 1px, transparent 1px),
                              radial-gradient(circle at 60% 80%, white 1px, transparent 1px)`,
            backgroundSize: "60px 60px, 90px 90px, 45px 45px"
          }}
        />
        {/* Soft glow */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-rose-500/20 rounded-full blur-3xl" />

        <div className="container relative z-10">
          <div className="max-w-3xl mx-auto text-center">
            {/* Eyebrow */}
            <div className="inline-flex items-center gap-2 rounded-full border border-rose-300/30 bg-rose-300/10 px-4 py-1.5 text-sm font-medium text-rose-200 mb-8">
              <Heart className="h-4 w-4 fill-rose-400 text-rose-400" />
              {t("charity.eyebrow")}
            </div>

            {/* Headline */}
            <h2 className="text-4xl md:text-5xl font-bold text-white mb-6 leading-tight">
              {t("charity.title")}
            </h2>

            {/* Body */}
            <p className="text-lg text-rose-100/80 leading-relaxed mb-12 max-w-2xl mx-auto">
              {t("charity.body")}
            </p>

            {/* Impact stats */}
            <div className="grid grid-cols-3 gap-6 mb-14">
              <div className="flex flex-col items-center gap-2 p-5 rounded-2xl bg-white/5 border border-white/10">
                <HandHeart className="h-7 w-7 text-rose-300 mb-1" />
                <span className="text-3xl font-bold text-white">{t("charity.impact1.number")}</span>
                <span className="text-sm text-rose-200/70 text-center leading-snug">{t("charity.impact1.label")}</span>
              </div>
              <div className="flex flex-col items-center gap-2 p-5 rounded-2xl bg-white/5 border border-white/10">
                <Globe2 className="h-7 w-7 text-rose-300 mb-1" />
                <span className="text-3xl font-bold text-white">{t("charity.impact2.number")}</span>
                <span className="text-sm text-rose-200/70 text-center leading-snug">{t("charity.impact2.label")}</span>
              </div>
              <div className="flex flex-col items-center gap-2 p-5 rounded-2xl bg-white/5 border border-white/10">
                <span className="font-serif italic text-rose-300 text-2xl mb-1">π</span>
                <span className="text-3xl font-bold text-white">{t("charity.impact3.number")}</span>
                <span className="text-sm text-rose-200/70 text-center leading-snug">{t("charity.impact3.label")}</span>
              </div>
            </div>

            {/* Pull quote */}
            <blockquote className="relative mx-auto max-w-xl">
              <div className="text-5xl text-rose-400/40 font-serif leading-none mb-2 select-none">"</div>
              <p className="text-rose-100 text-lg italic leading-relaxed -mt-4">
                {t("charity.quote").replace(/^"|"$/g, "")}
              </p>
            </blockquote>
          </div>
        </div>
      </section>

      {/* Top Doctors */}
      <section className="py-20 border-t bg-muted/30">
        <div className="container">
          <div className="flex justify-between items-end mb-10">
            <div>
              <h2 className="text-3xl font-bold tracking-tight mb-2">{t("home.top_doctors.title")}</h2>
              <p className="text-muted-foreground">Highly rated professionals ready to help.</p>
            </div>
            <Link href="/doctors">
              <Button variant="outline" className="hidden sm:flex">View All</Button>
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {docsLoading ? (
               Array.from({ length: 3 }).map((_, i) => (
                 <Skeleton key={i} className="h-64 w-full rounded-xl" />
               ))
            ) : (
              topDoctors?.slice(0, 3).map((doc) => (
                <Card key={doc.id} className="overflow-hidden flex flex-col hover:shadow-md transition-shadow">
                  <div className="p-6 pb-0 flex items-start gap-4">
                    <div className="h-16 w-16 rounded-full bg-primary/10 flex items-center justify-center text-primary text-2xl font-bold shrink-0">
                      {doc.avatarUrl ? (
                        <img src={doc.avatarUrl} alt={doc.name} className="h-full w-full rounded-full object-cover" />
                      ) : (
                        doc.name.charAt(0)
                      )}
                    </div>
                    <div>
                      <h3 className="text-lg font-bold line-clamp-1" title={lang === 'ar' ? doc.nameAr : doc.name}>
                        {lang === 'ar' ? doc.nameAr : doc.name}
                      </h3>
                      <div className="text-sm text-primary font-medium flex items-center gap-1.5 mt-1">
                        <Stethoscope className="h-3.5 w-3.5" />
                        {lang === 'ar' ? doc.specialtyAr : doc.specialty}
                      </div>
                      <div className="flex items-center gap-1 text-amber-500 text-sm font-medium mt-2">
                        <Star className="h-4 w-4 fill-amber-500" />
                        {doc.rating.toFixed(1)} <span className="text-muted-foreground font-normal">({doc.reviewCount})</span>
                      </div>
                    </div>
                  </div>
                  <CardContent className="p-6">
                    <div className="bg-muted/50 rounded-lg p-3 flex justify-between text-sm mb-4">
                      <div className="flex flex-col">
                        <span className="text-muted-foreground">Experience</span>
                        <span className="font-medium">{doc.yearsExperience} yrs</span>
                      </div>
                      <div className="flex flex-col text-right">
                        <span className="text-muted-foreground">Rate</span>
                        <span className="font-medium flex items-center gap-1 justify-end">
                          <span className="font-serif italic text-primary">π</span>
                          {doc.piRatePerMinute}/min
                        </span>
                      </div>
                    </div>
                    <Link href={`/doctors/${doc.id}`} className="w-full block">
                      <Button className="w-full" variant="default">
                        Book Session
                      </Button>
                    </Link>
                  </CardContent>
                </Card>
              ))
            )}
          </div>
        </div>
      </section>

      {/* Join Us / Doctor CTA */}
      <section className="py-20 border-t bg-gradient-to-br from-emerald-50 to-teal-50">
        <div className="container">
          <div className="max-w-3xl mx-auto text-center">
            <div className="inline-flex items-center gap-2 bg-emerald-100 text-emerald-700 border border-emerald-200 rounded-full px-4 py-1.5 text-sm font-medium mb-6">
              <Stethoscope className="h-4 w-4" />
              {lang === "ar" ? "للأطباء" : "For Doctors"}
            </div>
            <h2 className="text-3xl md:text-4xl font-bold tracking-tight mb-4">
              {lang === "ar" ? "انضم إلى شبكة أطباء PiMedic" : "Join the PiMedic Doctor Network"}
            </h2>
            <p className="text-lg text-muted-foreground mb-10 max-w-xl mx-auto">
              {lang === "ar"
                ? "اكسب Pi بتقديم استشارات طبية عن بُعد. جدول مرن، مرضى عالميون، ودفع فوري."
                : "Earn Pi by offering remote medical consultations. Flexible schedule, global patients, and instant payouts."}
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mb-10 text-left">
              {[
                {
                  icon: "💰",
                  en: { title: "Earn Pi Instantly", body: "Get paid in Pi cryptocurrency for every completed session — no waiting, no bank." },
                  ar: { title: "اكسب Pi فورًا", body: "تُدفع لك في Pi مقابل كل جلسة مكتملة — بلا انتظار." },
                },
                {
                  icon: "🌍",
                  en: { title: "Global Reach", body: "Connect with patients from across the world, 24/7, in your own language." },
                  ar: { title: "انتشار عالمي", body: "تواصل مع مرضى من جميع أنحاء العالم، على مدار الساعة." },
                },
                {
                  icon: "🔒",
                  en: { title: "Verified & Trusted", body: "Upload your credentials for verification and earn the trusted doctor badge." },
                  ar: { title: "موثّق وموثوق", body: "ارفع وثائقك للتحقق واحصل على شارة الطبيب الموثّق." },
                },
              ].map(card => (
                <div key={card.en.title} className="bg-white border border-emerald-100 rounded-2xl p-5 shadow-sm">
                  <div className="text-2xl mb-3">{card.icon}</div>
                  <h3 className="font-bold mb-1">{lang === "ar" ? card.ar.title : card.en.title}</h3>
                  <p className="text-sm text-muted-foreground">{lang === "ar" ? card.ar.body : card.en.body}</p>
                </div>
              ))}
            </div>
            <Link href="/doctor-dashboard">
              <Button size="lg" className="h-12 px-10 text-base bg-emerald-600 hover:bg-emerald-700 gap-2">
                <Stethoscope className="h-5 w-5" />
                {lang === "ar" ? "انضم كطبيب الآن" : "Join as a Doctor"}
                <ArrowRight className={`h-5 w-5 ${lang === "ar" ? "rotate-180" : ""}`} />
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Testimonials Section */}
      {reviews.length > 0 && (
        <section className="py-20 bg-muted/20 border-t">
          <div className="container">
            <div className="text-center mb-12">
              <div className="inline-flex items-center gap-2 bg-amber-50 text-amber-700 border border-amber-200 rounded-full px-4 py-1.5 text-sm font-medium mb-4">
                <Star className="h-4 w-4 fill-amber-500 text-amber-500" />
                {lang === "ar" ? "آراء المرضى" : "Patient Testimonials"}
              </div>
              <h2 className="text-3xl font-bold tracking-tight">
                {lang === "ar" ? "ماذا يقول مرضانا" : "What Our Patients Say"}
              </h2>
              <p className="text-muted-foreground mt-3 max-w-xl mx-auto">
                {lang === "ar"
                  ? "آراء حقيقية من مرضى حصلوا على استشارات عبر المنصة"
                  : "Real feedback from patients who consulted through PiMedic"}
              </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {reviews.map(review => {
                const doc = doctors[review.doctorId];
                return (
                  <Card key={review.id} className="flex flex-col hover:shadow-md transition-shadow">
                    <CardContent className="p-6 flex flex-col gap-4">
                      <div className="flex items-center gap-1">
                        {Array.from({ length: 5 }).map((_, i) => (
                          <Star key={i} className={`h-4 w-4 ${i < review.rating ? "fill-amber-400 text-amber-400" : "text-muted-foreground/30"}`} />
                        ))}
                      </div>
                      <p className="text-sm text-foreground/80 italic leading-relaxed flex-1">
                        "{lang === "ar" && review.commentAr ? review.commentAr : review.comment}"
                      </p>
                      {doc && (
                        <div className="flex items-center gap-2 pt-2 border-t">
                          <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center text-primary text-sm font-bold">
                            {doc.name.charAt(0)}
                          </div>
                          <div className="text-xs">
                            <div className="text-muted-foreground">{lang === "ar" ? "مع الدكتور" : "Consulted with"}</div>
                            <div className="font-semibold">{lang === "ar" ? doc.nameAr : doc.name}</div>
                          </div>
                          {(doc as any).isVerified && (
                            <ShieldCheck className="h-4 w-4 text-blue-500 ml-auto" />
                          )}
                        </div>
                      )}
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </div>
        </section>
      )}
    </Layout>
  );
}
