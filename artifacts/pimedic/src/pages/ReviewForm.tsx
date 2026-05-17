import { Layout } from "@/components/layout/Layout";
import { useParams, useLocation } from "wouter";
import { useGetBooking, useCreateReview } from "@workspace/api-client-react";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useState } from "react";
import { Star, CheckCircle2, Stethoscope, Globe2, Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useI18n } from "@/lib/i18n";
import { format } from "date-fns";

const RATING_LABELS: Record<number, { en: string; ar: string }> = {
  1: { en: "Poor",      ar: "سيء" },
  2: { en: "Fair",      ar: "مقبول" },
  3: { en: "Good",      ar: "جيد" },
  4: { en: "Very Good", ar: "جيد جدًا" },
  5: { en: "Excellent", ar: "ممتاز" },
};

export default function ReviewForm() {
  const { bookingId } = useParams<{ bookingId: string }>();
  const id = parseInt(bookingId || "0", 10);
  const [_, setLocation] = useLocation();
  const { toast } = useToast();
  const { lang, isRtl } = useI18n();

  const { data: booking, isLoading } = useGetBooking(id);
  const createReview = useCreateReview();

  const [rating, setRating]     = useState(0);
  const [hover, setHover]       = useState(0);
  const [comment, setComment]   = useState("");
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = () => {
    if (rating === 0) {
      toast({ title: lang === "ar" ? "التقييم مطلوب" : "Rating required", variant: "destructive" });
      return;
    }
    if (!booking) return;
    createReview.mutate(
      { data: { doctorId: booking.doctorId, patientId: booking.patientId, bookingId: id, rating, comment } },
      {
        onSuccess: () => setSubmitted(true),
        onError:   () => toast({ title: lang === "ar" ? "خطأ" : "Error", description: lang === "ar" ? "فشل الإرسال" : "Submission failed.", variant: "destructive" }),
      }
    );
  };

  if (isLoading || !booking) return <Layout><div className="container py-12 text-muted-foreground">Loading...</div></Layout>;

  const doctor = booking.doctor;
  const activeRating = hover || rating;

  // Success screen
  if (submitted) {
    return (
      <Layout>
        <div className="container py-16 max-w-md flex flex-col items-center text-center">
          <div className="w-20 h-20 rounded-full bg-emerald-100 flex items-center justify-center mb-6">
            <CheckCircle2 className="h-10 w-10 text-emerald-600" />
          </div>
          <h1 className="text-2xl font-bold mb-2">
            {lang === "ar" ? "شكرًا على تقييمك!" : "Thank you for your review!"}
          </h1>
          <p className="text-muted-foreground mb-2">
            {lang === "ar"
              ? "ملاحظاتك تساعد المرضى الآخرين في اتخاذ قرارات مستنيرة."
              : "Your feedback helps other patients make informed decisions."}
          </p>
          <div className="flex gap-1 my-4">
            {Array.from({ length: 5 }).map((_, i) => (
              <Star key={i} className={`h-7 w-7 ${i < rating ? "fill-amber-400 text-amber-400" : "fill-muted text-muted"}`} />
            ))}
          </div>
          {comment && (
            <div className="bg-muted/40 rounded-xl px-5 py-4 text-sm text-muted-foreground italic mb-6 max-w-xs flex items-start gap-2">
              <Globe2 className="h-4 w-4 shrink-0 mt-0.5 text-primary" />
              <span>{lang === "ar" ? "جارٍ ترجمة تعليقك للطبيب..." : "Your comment is being translated for the doctor"}</span>
            </div>
          )}
          <Button className="w-full max-w-xs" onClick={() => setLocation(`/dashboard/patient/${booking.patientId}`)}>
            {lang === "ar" ? "العودة إلى لوحتي" : "Back to My Dashboard"}
          </Button>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="container py-12 max-w-lg" dir={isRtl ? "rtl" : "ltr"}>

        {/* Page heading */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold tracking-tight mb-1">
            {lang === "ar" ? "كيف كانت جلستك؟" : "How was your session?"}
          </h1>
          <p className="text-muted-foreground text-sm">
            {lang === "ar" ? "تقييماتك تساعد المرضى الآخرين" : "Your honest review helps the community"}
          </p>
        </div>

        <Card className="shadow-lg border-border/60 overflow-hidden">

          {/* Doctor info banner */}
          <div className="bg-gradient-to-r from-primary/5 to-primary/10 border-b px-6 py-5 flex items-center gap-4">
            <div className="h-14 w-14 rounded-xl bg-primary/20 flex items-center justify-center text-primary font-bold text-2xl shrink-0">
              {doctor?.avatarUrl
                ? <img src={doctor.avatarUrl} alt={doctor.name} className="h-full w-full rounded-xl object-cover" />
                : doctor?.name.charAt(0)}
            </div>
            <div>
              <p className="font-bold text-lg leading-tight">
                {lang === "ar" ? doctor?.nameAr : doctor?.name}
              </p>
              <p className="text-sm text-primary flex items-center gap-1 mt-0.5">
                <Stethoscope className="h-3.5 w-3.5" />
                {lang === "ar" ? doctor?.specialtyAr : doctor?.specialty}
              </p>
              <p className="text-xs text-muted-foreground mt-0.5">
                {format(new Date(booking.sessionDate), "EEEE, MMMM d yyyy")} · {booking.durationMinutes} {lang === "ar" ? "دقيقة" : "min"}
              </p>
            </div>
          </div>

          <CardContent className="px-6 pt-8 pb-4 space-y-8">

            {/* Star picker */}
            <div className="flex flex-col items-center gap-3">
              <div className="flex gap-2">
                {[1, 2, 3, 4, 5].map(star => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setRating(star)}
                    onMouseEnter={() => setHover(star)}
                    onMouseLeave={() => setHover(0)}
                    className="p-1 transition-transform hover:scale-110 active:scale-95 focus:outline-none"
                  >
                    <Star className={`h-11 w-11 transition-colors duration-100 ${activeRating >= star ? "fill-amber-400 text-amber-400" : "fill-muted text-muted/60 hover:text-muted-foreground"}`} />
                  </button>
                ))}
              </div>
              <div className="h-6 flex items-center">
                {activeRating > 0 && (
                  <span className="text-base font-semibold text-amber-600 animate-in fade-in slide-in-from-bottom-1 duration-150">
                    {lang === "ar" ? RATING_LABELS[activeRating]?.ar : RATING_LABELS[activeRating]?.en}
                  </span>
                )}
              </div>
            </div>

            {/* Comment */}
            <div className="space-y-2">
              <label className="text-sm font-semibold">
                {lang === "ar" ? "تعليقك (اختياري)" : "Your comments (optional)"}
              </label>
              <Textarea
                placeholder={lang === "ar"
                  ? "صف تجربتك مع الطبيب..."
                  : "How was the doctor's communication? Would you recommend them?"}
                className="resize-none h-28"
                value={comment}
                onChange={e => setComment(e.target.value)}
                dir={isRtl ? "rtl" : "ltr"}
              />
              <p className="text-xs text-muted-foreground flex items-center gap-1.5">
                <Globe2 className="h-3 w-3 text-primary" />
                {lang === "ar"
                  ? "تعليقك سيُترجم تلقائيًا إلى العربية بواسطة الذكاء الاصطناعي"
                  : "Your comment will be auto-translated to Arabic for the doctor using AI"}
              </p>
            </div>

          </CardContent>

          <CardFooter className="bg-muted/20 border-t px-6 py-4 flex gap-3">
            <Button
              variant="outline"
              className="flex-1"
              onClick={() => setLocation(`/dashboard/patient/${booking.patientId}`)}
            >
              {lang === "ar" ? "تخطي" : "Skip"}
            </Button>
            <Button
              className="flex-1"
              onClick={handleSubmit}
              disabled={createReview.isPending || rating === 0}
            >
              {createReview.isPending
                ? <><Loader2 className="h-4 w-4 animate-spin mr-2" />{lang === "ar" ? "جارٍ الإرسال..." : "Submitting..."}</>
                : (lang === "ar" ? "إرسال التقييم" : "Submit Review")}
            </Button>
          </CardFooter>
        </Card>

      </div>
    </Layout>
  );
}
