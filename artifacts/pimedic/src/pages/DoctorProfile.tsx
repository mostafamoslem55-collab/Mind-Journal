import { Layout } from "@/components/layout/Layout";
import { useI18n } from "@/lib/i18n";
import { useParams, Link } from "wouter";
import { useGetDoctor, useGetDoctorReviews, useFetchDoctorSlots } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Star, Clock, Stethoscope, ChevronRight, Award, MessageSquare } from "lucide-react";
import { format } from "date-fns";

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
        <div className="container py-12 text-center">
          Doctor not found.
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="container py-8 md:py-12">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Main Info */}
          <div className="lg:col-span-2 space-y-8">
            <div className="flex flex-col md:flex-row gap-6 items-start">
              <div className="h-32 w-32 md:h-40 md:w-40 rounded-2xl bg-primary/10 flex items-center justify-center text-primary text-5xl font-bold shrink-0 shadow-sm border border-primary/20">
                {doctor.avatarUrl ? (
                  <img src={doctor.avatarUrl} alt={doctor.name} className="h-full w-full rounded-2xl object-cover" />
                ) : (
                  doctor.name.charAt(0)
                )}
              </div>
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-2">
                  <h1 className="text-3xl font-bold tracking-tight">
                    {lang === 'ar' ? doctor.nameAr : doctor.name}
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
                  {lang === 'ar' ? doctor.specialtyAr : doctor.specialty}
                </div>
                
                <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
                  <div className="flex items-center gap-1.5">
                    <Star className="h-4 w-4 fill-amber-500 text-amber-500" />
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

            <div className="prose dark:prose-invert max-w-none">
              <h3 className="text-xl font-semibold mb-3">About</h3>
              <p className="text-muted-foreground leading-relaxed">
                {lang === 'ar' ? doctor.bioAr : doctor.bio}
              </p>
            </div>

            <div className="space-y-4">
              <h3 className="text-xl font-semibold flex items-center gap-2">
                <MessageSquare className="h-5 w-5 text-primary" />
                {t("term.reviews")}
              </h3>
              
              {reviewsLoading ? (
                <Skeleton className="h-32 w-full" />
              ) : reviews && reviews.length > 0 ? (
                <div className="grid gap-4">
                  {reviews.map((review) => (
                    <Card key={review.id} className="bg-muted/30 border-none shadow-none">
                      <CardContent className="p-4">
                        <div className="flex items-center gap-2 mb-2">
                          <div className="flex">
                            {Array.from({ length: 5 }).map((_, i) => (
                              <Star key={i} className={`h-3.5 w-3.5 ${i < review.rating ? 'fill-amber-500 text-amber-500' : 'fill-muted text-muted'}`} />
                            ))}
                          </div>
                          <span className="text-xs text-muted-foreground">
                            {format(new Date(review.createdAt), 'MMM d, yyyy')}
                          </span>
                        </div>
                        <p className="text-sm text-foreground/90">
                          {lang === 'ar' && review.commentAr ? review.commentAr : review.comment}
                        </p>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              ) : (
                <p className="text-muted-foreground text-sm">No reviews yet.</p>
              )}
            </div>
          </div>

          {/* Booking Sidebar */}
          <div>
            <Card className="sticky top-24 shadow-lg border-primary/10">
              <CardHeader className="bg-primary/5 pb-4 border-b border-primary/10">
                <CardTitle>{t("action.book")}</CardTitle>
                <p className="text-sm text-muted-foreground mt-1">Select an available time slot</p>
              </CardHeader>
              <CardContent className="p-6">
                <div className="space-y-6">
                  <div className="flex justify-between items-center bg-muted/50 p-3 rounded-lg">
                    <span className="text-sm font-medium">Session Rate</span>
                    <span className="font-bold text-primary flex items-center gap-1">
                      <span className="font-serif italic">π</span>
                      {doctor.piRatePerMinute} / min
                    </span>
                  </div>

                  <div>
                    <h4 className="text-sm font-semibold mb-3 flex items-center gap-2">
                      <Clock className="h-4 w-4" />
                      Available Slots
                    </h4>
                    {slotsLoading ? (
                      <div className="grid grid-cols-2 gap-2">
                        <Skeleton className="h-10 w-full" />
                        <Skeleton className="h-10 w-full" />
                      </div>
                    ) : slots && slots.length > 0 ? (
                      <div className="grid grid-cols-2 gap-2">
                        {slots.slice(0, 6).map((slot, i) => (
                          <Button key={i} variant={slot.available ? "outline" : "secondary"} disabled={!slot.available} className="w-full text-xs" size="sm">
                            {format(new Date(slot.time), 'HH:mm')}
                          </Button>
                        ))}
                      </div>
                    ) : (
                      <p className="text-sm text-muted-foreground bg-muted/30 p-3 rounded text-center">No slots available today.</p>
                    )}
                  </div>

                  <Link href={`/book/${doctor.id}`} className="block w-full">
                    <Button className="w-full h-12 text-base font-medium" size="lg">
                      {t("action.book")}
                      <ChevronRight className={`ml-2 h-5 w-5 ${isRtl ? 'rotate-180' : ''}`} />
                    </Button>
                  </Link>
                </div>
              </CardContent>
            </Card>
          </div>

        </div>
      </div>
    </Layout>
  );
}
