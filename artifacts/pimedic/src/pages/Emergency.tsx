import { Layout } from "@/components/layout/Layout";
import { useI18n } from "@/lib/i18n";
import { useListDoctors, useCreateBooking } from "@workspace/api-client-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { useLocation } from "wouter";
import { Zap, Star, Stethoscope, Clock, AlertTriangle, ShieldCheck } from "lucide-react";
import { useState } from "react";

const PATIENT_ID = 1;

export default function Emergency() {
  const { lang, isRtl } = useI18n();
  const { toast } = useToast();
  const [, setLocation] = useLocation();
  const [bookingId, setBookingId] = useState<number | null>(null);

  const { data: doctors, isLoading } = useListDoctors({ available: true });
  const createBooking = useCreateBooking();

  const availableDoctors = (doctors ?? [])
    .filter(d => d.isAvailable)
    .sort((a, b) => b.rating - a.rating) as (typeof doctors extends (infer T)[] | undefined ? T : never)[];

  const handleInstantBook = (doctorId: number) => {
    const sessionDate = new Date();
    sessionDate.setMinutes(sessionDate.getMinutes() + 5);

    createBooking.mutate(
      {
        data: {
          doctorId,
          patientId: PATIENT_ID,
          sessionDate: sessionDate.toISOString(),
          durationMinutes: 15,
          sessionType: "chat",
        },
      },
      {
        onSuccess: (booking) => {
          setBookingId(booking.id);
          toast({
            title: lang === "ar" ? "تم الحجز الفوري!" : "Instant booking created!",
            description: lang === "ar" ? "سيتم توجيهك لصفحة الدفع" : "Redirecting to payment...",
          });
          setTimeout(() => setLocation(`/payment/${booking.id}`), 1200);
        },
        onError: () => {
          toast({ title: lang === "ar" ? "خطأ" : "Error", variant: "destructive" });
        },
      }
    );
  };

  return (
    <Layout>
      <div className="container py-10 max-w-4xl">
        {/* Header */}
        <div className="mb-8">
          <div className="inline-flex items-center gap-2 bg-rose-100 text-rose-700 rounded-full px-4 py-1.5 text-sm font-semibold mb-4">
            <Zap className="h-4 w-4 fill-rose-500" />
            {lang === "ar" ? "استشارة فورية" : "Instant Consultation"}
          </div>
          <h1 className="text-3xl font-bold tracking-tight mb-2">
            {lang === "ar" ? "تحدث مع طبيب الآن" : "Talk to a Doctor Now"}
          </h1>
          <p className="text-muted-foreground max-w-xl">
            {lang === "ar"
              ? "جلسة 15 دقيقة فورية مع أول طبيب متاح. اختر طبيبًا وابدأ فورًا."
              : "A 15-minute instant session with an available doctor. Pick one and start immediately."}
          </p>
        </div>

        {/* Emergency warning */}
        <div className="border border-amber-300 bg-amber-50 rounded-xl p-4 flex gap-3 mb-8">
          <AlertTriangle className="h-5 w-5 text-amber-600 shrink-0 mt-0.5" />
          <div className="text-sm text-amber-800">
            <strong className="block mb-0.5">
              {lang === "ar" ? "تحذير هام" : "Important Warning"}
            </strong>
            {lang === "ar"
              ? "هذه الخدمة ليست بديلًا عن الطوارئ الطبية. في حالة خطر على الحياة، اتصل بالإسعاف فورًا."
              : "This service is not a substitute for emergency medical care. For life-threatening situations, call emergency services immediately."}
          </div>
        </div>

        {/* Doctors grid */}
        {isLoading ? (
          <div className="grid md:grid-cols-2 gap-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="h-40 bg-muted animate-pulse rounded-xl" />
            ))}
          </div>
        ) : availableDoctors.length === 0 ? (
          <div className="text-center py-16 text-muted-foreground">
            <Stethoscope className="h-12 w-12 mx-auto mb-4 text-muted" />
            <p className="font-medium">{lang === "ar" ? "لا يوجد أطباء متاحون الآن" : "No doctors available right now"}</p>
            <p className="text-sm mt-1">{lang === "ar" ? "يرجى المحاولة لاحقًا" : "Please try again shortly"}</p>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 gap-4">
            {availableDoctors.map(doc => (
              <Card key={doc.id} className="hover:shadow-md transition-shadow border-primary/10">
                <CardContent className="p-5">
                  <div className="flex items-start gap-4 mb-4">
                    <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center text-primary text-xl font-bold shrink-0">
                      {doc.name.charAt(0)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className="font-bold text-base">
                          {lang === "ar" ? doc.nameAr : doc.name}
                        </h3>
                        {(doc as any).isVerified && (
                          <ShieldCheck className="h-4 w-4 text-emerald-500" />
                        )}
                      </div>
                      <div className="text-sm text-primary flex items-center gap-1 mt-0.5">
                        <Stethoscope className="h-3.5 w-3.5" />
                        {lang === "ar" ? doc.specialtyAr : doc.specialty}
                      </div>
                      <div className="flex items-center gap-3 text-xs text-muted-foreground mt-1.5 flex-wrap">
                        <span className="flex items-center gap-1 text-amber-600 font-medium">
                          <Star className="h-3.5 w-3.5 fill-amber-500 text-amber-500" />
                          {doc.rating.toFixed(1)}
                          <span className="text-muted-foreground font-normal">({doc.reviewCount})</span>
                        </span>
                        <span>{doc.yearsExperience} {lang === "ar" ? "سنة خبرة" : "yrs exp"}</span>
                      </div>
                    </div>
                    <Badge className="bg-emerald-100 text-emerald-800 border-emerald-200 shrink-0 text-xs">
                      {lang === "ar" ? "متاح" : "Online"}
                    </Badge>
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
                      <Clock className="h-4 w-4" />
                      <span>15 {lang === "ar" ? "دقيقة" : "min"} ·</span>
                      <span className="font-semibold text-foreground flex items-center gap-0.5">
                        <span className="font-serif italic text-primary">π</span>
                        {(doc.piRatePerMinute * 15).toFixed(1)}
                      </span>
                    </div>
                    <Button
                      size="sm"
                      className="bg-rose-600 hover:bg-rose-700 gap-1.5"
                      disabled={createBooking.isPending}
                      onClick={() => handleInstantBook(doc.id)}
                    >
                      <Zap className="h-3.5 w-3.5" />
                      {createBooking.isPending
                        ? (lang === "ar" ? "جارٍ..." : "Booking...")
                        : (lang === "ar" ? "احجز فورًا" : "Book Now")}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </Layout>
  );
}
