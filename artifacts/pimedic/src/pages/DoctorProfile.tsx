import { Layout } from "@/components/layout/Layout";
import { useI18n } from "@/lib/i18n";
import { useParams, Link } from "wouter";
import { useGetDoctor, useGetDoctorReviews, useFetchDoctorSlots } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Star, Clock, Stethoscope, ChevronRight, Award, MessageSquare, ShieldCheck } from "lucide-react";
import { format } from "date-fns";

// Hue palette for reviewer avatars — deterministic from patientId
const AVATAR_COLORS = [
  "bg-blue-100 text-blue-700",
  "bg-violet-100 text-violet-700",
  "bg-emerald-100 text-emerald-700",
  "bg-amber-100 text-amber-700",
  "bg-rose-100 text-rose-700",
  "bg-cyan-100 text-cyan-700",
];

function avatarColor(id: number) {
  return AVATAR_COLORS[id % AVATAR_COLORS.length];
}

// ── Rating summary + distribution bars ────────────────────────────────────────
function RatingSummary({ reviews, lang }: { reviews: { rating: number }[]; lang: string }) {
  const total = reviews.length;
  if (total === 0) return null;

  const avg = reviews.reduce((s, r) => s + r.rating, 0) / total;
  const dist = [5, 4, 3, 2, 1].map(star => ({
    star,
    count: reviews.filter(r => r.rating === star).length,
    pct: total > 0 ? (reviews.filter(r => r.rating === star).length / total) * 100 : 0,
  }));

  return (
    <div className="flex flex-col sm:flex-row gap-6 bg-muted/30 rounded-2xl p-5 border mb-6">
      {/* Big score */}
      <div className="flex flex-col items-center justify-center sm:border-r sm:pr-6 shrink-0">
        <span className="text-5xl font-extrabold text-foreground leading-none">{avg.toFixed(1)}</span>
        <div className="flex gap-0.5 mt-2">
          {Array.from({ length: 5 }).map((_, i) => (
            <Star key={i} className={`h-4 w-4 ${i < Math.round(avg) ? "fill-amber-400 text-amber-400" : "fill-muted text-muted"}`} />
          ))}
        </div>
        <span className="text-xs text-muted-foreground mt-1.5">
          {total} {lang === "ar" ? (total === 1 ? "تقييم" : "تقييمات") : (total === 1 ? "review" : "reviews")}
        </span>
      </div>

      {/* Distribution bars */}
      <div className="flex-1 space-y-1.5 justify-center flex flex-col">
        {dist.map(({ star, count, pct }) => (
          <div key={star} className="flex items-center gap-2 text-xs">
            <span className="w-3 text-right font-medium text-muted-foreground">{star}</span>
            <Star className="h-3 w-3 fill-amber-400 text-amber-400 shrink-0" />
            <div className="flex-1 bg-muted rounded-full h-2 overflow-hidden">
              <div
                className="h-2 bg-amber-400 rounded-full transition-all duration-500"
                style={{ width: `${pct}%` }}
              />
            </div>
            <span className="w-6 text-muted-foreground">{count}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

// ── Single review card ────────────────────────────────────────────────────────
function ReviewCard({ review, lang }: { review: { id: number; patientId: number; rating: number; comment?: string | null; commentAr?: string | null; createdAt: string }; lang: string }) {
  const colorClass = avatarColor(review.patientId);
  const initials = `P${review.patientId}`;
  const displayComment = lang === "ar" && review.commentAr ? review.commentAr : review.comment;

  return (
    <div className="flex gap-4 py-5 border-b last:border-b-0">
      {/* Avatar */}
      <div className={`h-10 w-10 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${colorClass}`}>
        {initials}
      </div>

      <div className="flex-1 min-w-0">
        <div className="flex flex-wrap items-center gap-2 mb-1.5">
          <span className="font-semibold text-sm">
            {lang === "ar" ? `مريض #${review.patientId}` : `Patient #${review.patientId}`}
          </span>
          <Badge variant="secondary" className="text-[10px] px-2 py-0.5 gap-1 bg-emerald-50 text-emerald-700 border-emerald-200">
            <ShieldCheck className="h-2.5 w-2.5" />
            {lang === "ar" ? "مريض موثق" : "Verified Patient"}
          </Badge>
          <span className="text-xs text-muted-foreground ml-auto">
            {format(new Date(review.createdAt), "MMM d, yyyy")}
          </span>
        </div>

        {/* Stars */}
        <div className="flex gap-0.5 mb-2">
          {Array.from({ length: 5 }).map((_, i) => (
            <Star key={i} className={`h-3.5 w-3.5 ${i < review.rating ? "fill-amber-400 text-amber-400" : "fill-muted text-muted"}`} />
          ))}
        </div>

        {displayComment && (
          <p className="text-sm text-foreground/80 leading-relaxed">{displayComment}</p>
        )}
      </div>
    </div>
  );
}

// ── Main page ────────────────────────────────────────────────────────────────
export default function DoctorProfile() {
  const { id } = useParams<{ id: string }>();
  const { t, lang, isRtl } = useI18n();
  const doctorId = parseInt(id || "0", 10);

  const { data: doctor, isLoading: docLoading } = useGetDoctor(doctorId);
  const { data: reviews, isLoading: reviewsLoading } = useGetDoctorReviews(doctorId);
  const { data: slots, isLoading: slotsLoading } = useFetchDoctorSlots(doctorId);

  if (docLoading) {
    return (
      <Layout>
        <div className="container py-12">
          <Skeleton className="h-[400px] w-full rounded-xl" />
        </div>
      </Layout>
    );
  }

  if (!doctor) {
    return (
      <Layout>
        <div className="container py-12 text-center">Doctor not found.</div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="container py-8 md:py-12">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

          {/* ── Main column ─────────────────────────────────────────────── */}
          <div className="lg:col-span-2 space-y-8">

            {/* Hero */}
            <div className="flex flex-col md:flex-row gap-6 items-start">
              <div className="h-32 w-32 md:h-40 md:w-40 rounded-2xl bg-primary/10 flex items-center justify-center text-primary text-5xl font-bold shrink-0 shadow-sm border border-primary/20">
                {doctor.avatarUrl
                  ? <img src={doctor.avatarUrl} alt={doctor.name} className="h-full w-full rounded-2xl object-cover" />
                  : doctor.name.charAt(0)}
              </div>
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-2 flex-wrap">
                  <h1 className="text-3xl font-bold tracking-tight">
                    {lang === "ar" ? doctor.nameAr : doctor.name}
                  </h1>
                  {doctor.isAvailable && (
                    <span className="bg-emerald-100 text-emerald-700 text-xs font-bold px-2.5 py-1 rounded-full flex items-center gap-1.5">
                      <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse" />
                      {t("term.available")}
                    </span>
                  )}
                </div>
                <div className="text-lg text-primary font-medium flex items-center gap-2 mb-4">
                  <Stethoscope className="h-5 w-5" />
                  {lang === "ar" ? doctor.specialtyAr : doctor.specialty}
                </div>
                <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
                  <div className="flex items-center gap-1.5">
                    <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                    <span className="font-medium text-foreground">{doctor.rating.toFixed(1)}</span>
                    <span>({doctor.reviewCount} {t("term.reviews")})</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Award className="h-4 w-4 text-primary" />
                    <span className="font-medium text-foreground">{doctor.yearsExperience}</span>
                    <span>{t("term.experience")}</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="font-serif italic font-bold text-primary">π</span>
                    <span className="font-medium text-foreground">{doctor.piRatePerMinute}</span>
                    <span>{t("term.rate")}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Bio */}
            <div>
              <h3 className="text-xl font-semibold mb-3">
                {lang === "ar" ? "نبذة" : "About"}
              </h3>
              <p className="text-muted-foreground leading-relaxed">
                {lang === "ar" ? doctor.bioAr : doctor.bio}
              </p>
            </div>

            {/* Reviews */}
            <div className="space-y-4">
              <h3 className="text-xl font-semibold flex items-center gap-2">
                <MessageSquare className="h-5 w-5 text-primary" />
                {t("term.reviews")}
                {reviews && reviews.length > 0 && (
                  <span className="text-sm text-muted-foreground font-normal ml-1">
                    ({reviews.length})
                  </span>
                )}
              </h3>

              {reviewsLoading ? (
                <div className="space-y-4">
                  <Skeleton className="h-24 w-full rounded-xl" />
                  <Skeleton className="h-20 w-full rounded-xl" />
                </div>
              ) : reviews && reviews.length > 0 ? (
                <>
                  <RatingSummary reviews={reviews} lang={lang} />
                  <Card className="border-border/60">
                    <CardContent className="p-0 divide-y-0">
                      <div className="px-6">
                        {reviews.map(review => (
                          <ReviewCard key={review.id} review={review} lang={lang} />
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                </>
              ) : (
                <div className="flex flex-col items-center py-10 text-center text-muted-foreground bg-muted/20 rounded-2xl border border-dashed">
                  <Star className="h-10 w-10 mb-3 text-muted" />
                  <p className="font-medium">{lang === "ar" ? "لا توجد تقييمات بعد" : "No reviews yet"}</p>
                  <p className="text-sm mt-1">{lang === "ar" ? "كن أول من يقيّم هذا الطبيب" : "Be the first to leave a review after your consultation"}</p>
                </div>
              )}
            </div>
          </div>

          {/* ── Booking sidebar ──────────────────────────────────────────── */}
          <div>
            <Card className="sticky top-24 shadow-lg border-primary/10">
              <CardHeader className="bg-primary/5 pb-4 border-b border-primary/10">
                <CardTitle>{t("action.book")}</CardTitle>
                <p className="text-sm text-muted-foreground mt-1">
                  {lang === "ar" ? "اختر وقتًا متاحًا" : "Select an available time slot"}
                </p>
              </CardHeader>
              <CardContent className="p-6 space-y-6">
                <div className="flex justify-between items-center bg-muted/50 p-3 rounded-lg">
                  <span className="text-sm font-medium">
                    {lang === "ar" ? "سعر الجلسة" : "Session Rate"}
                  </span>
                  <span className="font-bold text-primary flex items-center gap-1">
                    <span className="font-serif italic">π</span>{doctor.piRatePerMinute} / min
                  </span>
                </div>

                <div>
                  <h4 className="text-sm font-semibold mb-3 flex items-center gap-2">
                    <Clock className="h-4 w-4" />
                    {lang === "ar" ? "الأوقات المتاحة اليوم" : "Available Slots Today"}
                  </h4>
                  {slotsLoading ? (
                    <div className="grid grid-cols-2 gap-2">
                      <Skeleton className="h-10 w-full" />
                      <Skeleton className="h-10 w-full" />
                    </div>
                  ) : slots && slots.length > 0 ? (
                    <div className="grid grid-cols-2 gap-2">
                      {slots.slice(0, 6).map((slot, i) => (
                        <Button
                          key={i}
                          variant={slot.available ? "outline" : "secondary"}
                          disabled={!slot.available}
                          className="w-full text-xs"
                          size="sm"
                        >
                          {slot.time}
                        </Button>
                      ))}
                    </div>
                  ) : (
                    <p className="text-sm text-muted-foreground bg-muted/30 p-3 rounded text-center">
                      {lang === "ar" ? "لا مواعيد اليوم" : "No slots available today."}
                    </p>
                  )}
                </div>

                <Link href={`/book/${doctor.id}`} className="block w-full">
                  <Button className="w-full h-12 text-base font-medium" size="lg">
                    {t("action.book")}
                    <ChevronRight className={`ml-2 h-5 w-5 ${isRtl ? "rotate-180" : ""}`} />
                  </Button>
                </Link>
              </CardContent>
            </Card>
          </div>

        </div>
      </div>
    </Layout>
  );
}
