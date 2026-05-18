import { Layout } from "@/components/layout/Layout";
import { useI18n } from "@/lib/i18n";
import { useParams, Link } from "wouter";
import { useGetPatient, useGetPatientBookings } from "@workspace/api-client-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { CalendarDays, Clock, Video, MessageSquare, Star, ArrowRight, RotateCcw, Heart, Save, FileText, ClipboardList } from "lucide-react";
import { format } from "date-fns";
import { useState, useEffect } from "react";
import { useToast } from "@/hooks/use-toast";

interface MedicalHistory {
  bloodType?: string; allergies?: string; chronicConditions?: string;
  currentMedications?: string; surgicalHistory?: string; familyHistory?: string;
  smokingStatus?: string; notes?: string;
}

const BLOOD_TYPES = ["A+","A-","B+","B-","AB+","AB-","O+","O-"];
const SMOKING_OPTIONS = [
  { en: "Never", ar: "لا يدخن" },
  { en: "Former smoker", ar: "مدخن سابق" },
  { en: "Current smoker", ar: "مدخن حالي" },
];

function HealthProfile({ patientId, lang }: { patientId: number; lang: string }) {
  const { toast } = useToast();
  const [form, setForm] = useState<MedicalHistory>({});
  const [saving, setSaving] = useState(false);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    fetch(`/api/patients/${patientId}/medical-history`)
      .then(r => r.json())
      .then(data => { if (data) setForm(data); setLoaded(true); })
      .catch(() => setLoaded(true));
  }, [patientId]);

  const save = async () => {
    setSaving(true);
    try {
      await fetch(`/api/patients/${patientId}/medical-history`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      toast({ title: lang === "ar" ? "تم الحفظ بنجاح" : "Health profile saved" });
    } catch {
      toast({ title: lang === "ar" ? "خطأ في الحفظ" : "Save failed", variant: "destructive" });
    } finally {
      setSaving(false);
    }
  };

  const f = (key: keyof MedicalHistory) => ({
    value: form[key] ?? "",
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
      setForm(p => ({ ...p, [key]: e.target.value })),
  });

  if (!loaded) return <div className="py-12 text-center text-muted-foreground">{lang === "ar" ? "جارٍ التحميل..." : "Loading..."}</div>;

  return (
    <div className="space-y-6">
      <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 flex gap-3 text-sm text-blue-800">
        <Heart className="h-4 w-4 shrink-0 mt-0.5 text-blue-500" />
        <span>
          {lang === "ar"
            ? "معلوماتك الطبية مشفرة ومشاركة فقط مع طبيبك المعالج."
            : "Your medical information is encrypted and shared only with your treating doctor."}
        </span>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        {/* Blood type */}
        <div className="space-y-1.5">
          <Label>{lang === "ar" ? "فصيلة الدم" : "Blood Type"}</Label>
          <Select value={form.bloodType ?? ""} onValueChange={v => setForm(p => ({ ...p, bloodType: v }))}>
            <SelectTrigger><SelectValue placeholder={lang === "ar" ? "اختر فصيلة الدم" : "Select blood type"} /></SelectTrigger>
            <SelectContent>{BLOOD_TYPES.map(t => <SelectItem key={t} value={t}>{t}</SelectItem>)}</SelectContent>
          </Select>
        </div>

        {/* Smoking */}
        <div className="space-y-1.5">
          <Label>{lang === "ar" ? "حالة التدخين" : "Smoking Status"}</Label>
          <Select value={form.smokingStatus ?? ""} onValueChange={v => setForm(p => ({ ...p, smokingStatus: v }))}>
            <SelectTrigger><SelectValue placeholder={lang === "ar" ? "اختر" : "Select"} /></SelectTrigger>
            <SelectContent>{SMOKING_OPTIONS.map(o => <SelectItem key={o.en} value={o.en}>{lang === "ar" ? o.ar : o.en}</SelectItem>)}</SelectContent>
          </Select>
        </div>

        {/* Allergies */}
        <div className="space-y-1.5">
          <Label>{lang === "ar" ? "الحساسية" : "Allergies"}</Label>
          <Input placeholder={lang === "ar" ? "مثال: البنسلين، الفول السوداني..." : "e.g. Penicillin, peanuts..."} {...f("allergies")} />
        </div>

        {/* Current medications */}
        <div className="space-y-1.5">
          <Label>{lang === "ar" ? "الأدوية الحالية" : "Current Medications"}</Label>
          <Input placeholder={lang === "ar" ? "اذكر الأدوية والجرعات..." : "List medications and dosages..."} {...f("currentMedications")} />
        </div>

        {/* Chronic conditions */}
        <div className="space-y-1.5 md:col-span-2">
          <Label>{lang === "ar" ? "الأمراض المزمنة" : "Chronic Conditions"}</Label>
          <Textarea className="resize-none h-20" placeholder={lang === "ar" ? "مثال: السكري، ارتفاع ضغط الدم..." : "e.g. Diabetes, hypertension..."} {...f("chronicConditions")} />
        </div>

        {/* Surgical history */}
        <div className="space-y-1.5">
          <Label>{lang === "ar" ? "التاريخ الجراحي" : "Surgical History"}</Label>
          <Textarea className="resize-none h-20" placeholder={lang === "ar" ? "العمليات السابقة وتواريخها..." : "Previous surgeries and dates..."} {...f("surgicalHistory")} />
        </div>

        {/* Family history */}
        <div className="space-y-1.5">
          <Label>{lang === "ar" ? "التاريخ العائلي" : "Family Medical History"}</Label>
          <Textarea className="resize-none h-20" placeholder={lang === "ar" ? "أمراض وراثية أو عائلية..." : "Hereditary or family conditions..."} {...f("familyHistory")} />
        </div>

        {/* Notes */}
        <div className="space-y-1.5 md:col-span-2">
          <Label>{lang === "ar" ? "ملاحظات إضافية" : "Additional Notes"}</Label>
          <Textarea className="resize-none h-20" placeholder={lang === "ar" ? "أي معلومات أخرى مهمة..." : "Any other important information..."} {...f("notes")} />
        </div>
      </div>

      <Button onClick={save} disabled={saving} className="gap-2">
        <Save className="h-4 w-4" />
        {saving ? (lang === "ar" ? "جارٍ الحفظ..." : "Saving...") : (lang === "ar" ? "حفظ السجل الطبي" : "Save Health Profile")}
      </Button>
    </div>
  );
}

const now = new Date();

export default function PatientDashboard() {
  const { id } = useParams<{ id: string }>();
  const patientId = parseInt(id || "1", 10);
  const { lang } = useI18n();

  const { data: patient } = useGetPatient(patientId);
  const { data: bookings } = useGetPatientBookings(patientId);

  // Upcoming: not yet started (session in future OR recently paid/active)
  const upcoming = bookings?.filter(b => {
    const inFuture = new Date(b.sessionDate) > now;
    return inFuture && ["pending", "paid", "active"].includes(b.status);
  }) ?? [];

  // Past: session date has passed OR explicitly completed/cancelled
  const past = bookings?.filter(b => {
    const sessionPassed = new Date(b.sessionDate) <= now;
    return sessionPassed || ["completed", "cancelled"].includes(b.status);
  }) ?? [];

  // A booking is reviewable if it's a real past session (not cancelled)
  const isReviewable = (b: typeof bookings extends (infer T)[] | undefined ? T : never) => {
    return !["pending", "cancelled"].includes(b.status ?? "") &&
      new Date((b as { sessionDate: string }).sessionDate) <= now;
  };

  const StatusBadge = ({ status, sessionDate }: { status: string; sessionDate: string }) => {
    const inPast = new Date(sessionDate) <= now;
    if (status === "active") return <Badge className="bg-blue-500 hover:bg-blue-600 animate-pulse">In Session</Badge>;
    if (status === "paid" && !inPast) return <Badge className="bg-emerald-500 hover:bg-emerald-600">{lang === "ar" ? "مؤكد" : "Confirmed"}</Badge>;
    if (status === "paid" && inPast) return <Badge variant="outline" className="text-emerald-700 border-emerald-300 bg-emerald-50">{lang === "ar" ? "مكتمل" : "Completed"}</Badge>;
    if (status === "pending") return <Badge variant="secondary" className="bg-amber-100 text-amber-800 border-amber-200">{lang === "ar" ? "بانتظار الدفع" : "Awaiting Payment"}</Badge>;
    if (status === "completed") return <Badge variant="outline">{lang === "ar" ? "مكتمل" : "Completed"}</Badge>;
    if (status === "cancelled") return <Badge variant="destructive">{lang === "ar" ? "ملغى" : "Cancelled"}</Badge>;
    return <Badge variant="outline">{status}</Badge>;
  };

  return (
    <Layout>
      <div className="container py-10 max-w-5xl">

        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">
              {lang === "ar" ? "بوابة المريض" : "Patient Portal"}
            </h1>
            <p className="text-muted-foreground mt-1">
              {lang === "ar" ? `أهلًا، ${patient?.nameAr ?? patient?.name}` : `Welcome back, ${patient?.name}`}
            </p>
          </div>
          <Link href="/doctors">
            <Button>{lang === "ar" ? "ابحث عن طبيب" : "Find a Doctor"}</Button>
          </Link>
        </div>

        {/* Stats row */}
        {bookings && bookings.length > 0 && (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-8">
            {[
              { label: lang === "ar" ? "المجموع" : "Total",   value: bookings.length },
              { label: lang === "ar" ? "القادمة" : "Upcoming", value: upcoming.length },
              { label: lang === "ar" ? "المكتملة" : "Past",    value: past.length },
              { label: lang === "ar" ? "Pi أُنفق" : "Pi Spent", value: `π${bookings.filter(b => b.status !== "pending" && b.status !== "cancelled").reduce((s, b) => s + b.totalPi, 0)}` },
            ].map(stat => (
              <div key={stat.label} className="bg-muted/30 border rounded-xl px-4 py-3 text-center">
                <div className="text-2xl font-bold">{stat.value}</div>
                <div className="text-xs text-muted-foreground mt-0.5">{stat.label}</div>
              </div>
            ))}
          </div>
        )}

        <Tabs defaultValue="upcoming" className="w-full">
          <TabsList className="mb-6 bg-muted/50 p-1 flex-wrap h-auto gap-1">
            <TabsTrigger value="upcoming" className="rounded-md data-[state=active]:bg-background data-[state=active]:shadow-sm">
              <CalendarDays className="h-3.5 w-3.5 mr-1.5" />
              {lang === "ar" ? `القادمة (${upcoming.length})` : `Upcoming (${upcoming.length})`}
            </TabsTrigger>
            <TabsTrigger value="past" className="rounded-md data-[state=active]:bg-background data-[state=active]:shadow-sm">
              <ClipboardList className="h-3.5 w-3.5 mr-1.5" />
              {lang === "ar" ? `السابقة (${past.length})` : `Past (${past.length})`}
            </TabsTrigger>
            <TabsTrigger value="health" className="rounded-md data-[state=active]:bg-background data-[state=active]:shadow-sm">
              <Heart className="h-3.5 w-3.5 mr-1.5" />
              {lang === "ar" ? "السجل الطبي" : "Health Profile"}
            </TabsTrigger>
          </TabsList>

          {/* ── Upcoming ─────────────────────────────────────────────────── */}
          <TabsContent value="upcoming" className="space-y-4 mt-0">
            {upcoming.length === 0 ? (
              <Card className="border-dashed shadow-none bg-muted/20">
                <CardContent className="flex flex-col items-center justify-center p-12 text-center">
                  <CalendarDays className="h-12 w-12 text-muted mb-4" />
                  <p className="text-lg font-medium">{lang === "ar" ? "لا مواعيد قادمة" : "No upcoming appointments"}</p>
                  <p className="text-sm text-muted-foreground mt-1 mb-6">{lang === "ar" ? "احجز جلسة جديدة للبدء" : "Book a new session to get started."}</p>
                  <Link href="/doctors"><Button variant="outline">{lang === "ar" ? "تصفح الأطباء" : "Browse Doctors"}</Button></Link>
                </CardContent>
              </Card>
            ) : (
              upcoming.map(booking => (
                <Card key={booking.id} className="overflow-hidden border-primary/20 hover:shadow-md transition-shadow">
                  <div className="flex flex-col md:flex-row">
                    <div className="bg-primary/5 p-6 md:w-56 flex flex-col justify-center border-b md:border-b-0 md:border-r shrink-0">
                      <div className="text-sm font-semibold text-primary mb-1">
                        {format(new Date(booking.sessionDate), "EEEE, MMMM d")}
                      </div>
                      <div className="text-3xl font-bold mb-2">
                        {format(new Date(booking.sessionDate), "h:mm a")}
                      </div>
                      <StatusBadge status={booking.status} sessionDate={booking.sessionDate} />
                    </div>
                    <div className="flex-1 p-6 flex flex-col justify-between">
                      <div className="flex justify-between items-start mb-4">
                        <div>
                          <h3 className="text-xl font-bold">
                            {lang === "ar" ? booking.doctor?.nameAr : booking.doctor?.name}
                          </h3>
                          <p className="text-sm text-muted-foreground">
                            {lang === "ar" ? booking.doctor?.specialtyAr : booking.doctor?.specialty}
                          </p>
                        </div>
                        <div className="flex items-center gap-1.5 text-sm font-medium bg-muted px-2.5 py-1 rounded-md">
                          {booking.sessionType === "video" ? <Video className="h-4 w-4" /> : <MessageSquare className="h-4 w-4" />}
                          <span className="capitalize">{booking.sessionType}</span>
                        </div>
                      </div>
                      <div className="flex flex-col sm:flex-row gap-4 sm:items-center justify-between">
                        <div className="flex items-center gap-4 text-sm text-muted-foreground">
                          <span className="flex items-center gap-1.5">
                            <Clock className="h-4 w-4" />{booking.durationMinutes} {lang === "ar" ? "د" : "min"}
                          </span>
                          <span className="flex items-center gap-1">
                            <span className="font-serif italic font-bold text-foreground">π</span>
                            <span className="font-medium text-foreground">{booking.totalPi}</span>
                          </span>
                        </div>
                        <div className="flex gap-2">
                          {booking.status === "pending" ? (
                            <Link href={`/payment/${booking.id}`}>
                              <Button variant="default">{lang === "ar" ? "ادفع للتأكيد" : "Pay to Confirm"}</Button>
                            </Link>
                          ) : (
                            <Link href={`/consult/${booking.id}`}>
                              <Button className="bg-emerald-600 hover:bg-emerald-700">
                                {lang === "ar" ? "دخول الغرفة" : "Enter Room"}
                                <ArrowRight className="ml-2 h-4 w-4" />
                              </Button>
                            </Link>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                </Card>
              ))
            )}
          </TabsContent>

          {/* ── Past ─────────────────────────────────────────────────────── */}
          <TabsContent value="past" className="mt-0">
            {past.length === 0 ? (
              <div className="py-12 text-center text-muted-foreground">
                {lang === "ar" ? "لا سجلات سابقة" : "No past records."}
              </div>
            ) : (
              <div className="grid gap-4 md:grid-cols-2">
                {past.map(booking => (
                  <Card key={booking.id} className="shadow-sm hover:shadow-md transition-shadow">
                    <CardContent className="p-5">
                      <div className="flex justify-between items-start mb-3">
                        <div>
                          <div className="text-xs text-muted-foreground mb-1">
                            {format(new Date(booking.sessionDate), "MMM d, yyyy · h:mm a")}
                          </div>
                          <h4 className="font-bold">
                            {lang === "ar" ? booking.doctor?.nameAr : booking.doctor?.name}
                          </h4>
                          <p className="text-xs text-muted-foreground mt-0.5">
                            {lang === "ar" ? booking.doctor?.specialtyAr : booking.doctor?.specialty}
                          </p>
                        </div>
                        <StatusBadge status={booking.status} sessionDate={booking.sessionDate} />
                      </div>

                      <div className="flex items-center gap-3 text-xs text-muted-foreground mb-4">
                        <span className="flex items-center gap-1">
                          {booking.sessionType === "video" ? <Video className="h-3 w-3" /> : <MessageSquare className="h-3 w-3" />}
                          <span className="capitalize">{booking.sessionType}</span>
                        </span>
                        <span className="flex items-center gap-1">
                          <Clock className="h-3 w-3" />{booking.durationMinutes} {lang === "ar" ? "د" : "min"}
                        </span>
                        <span className="flex items-center gap-1">
                          <span className="font-serif italic font-bold text-foreground">π</span>
                          <span className="font-medium text-foreground">{booking.totalPi}</span>
                        </span>
                      </div>

                      <div className="flex justify-between items-center pt-3 border-t gap-2">
                        <Link href={`/doctors/${booking.doctorId}`}>
                          <Button variant="ghost" size="sm" className="h-8 text-xs gap-1.5 text-primary hover:text-primary">
                            <RotateCcw className="h-3 w-3" />
                            {lang === "ar" ? "احجز مجددًا" : "Book Again"}
                          </Button>
                        </Link>
                        {isReviewable(booking) && (
                          <Link href={`/reviews/${booking.id}`}>
                            <Button variant="outline" size="sm" className="h-8 text-xs gap-1.5 border-amber-300 text-amber-700 hover:bg-amber-50">
                              <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                              {lang === "ar" ? "اترك تقييمًا" : "Leave Review"}
                            </Button>
                          </Link>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>
          {/* ── Health Profile ────────────────────────────────────────────── */}
          <TabsContent value="health" className="mt-0">
            <HealthProfile patientId={patientId} lang={lang} />
          </TabsContent>
        </Tabs>
      </div>
    </Layout>
  );
}
