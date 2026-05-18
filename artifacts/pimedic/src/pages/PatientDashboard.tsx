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
import {
  CalendarDays, Clock, Video, MessageSquare, Star, ArrowRight, RotateCcw,
  Heart, Save, FileText, ClipboardList, Copy, Check, Share2, Gift, Pi,
} from "lucide-react";
import { format } from "date-fns";
import { useState, useEffect } from "react";
import { useToast } from "@/hooks/use-toast";
import { HipaaModal, useHipaaAccepted } from "@/components/HipaaModal";
import { PrintPrescription } from "@/components/PrintPrescription";
import { usePiAuth } from "@/lib/piAuth";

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

// ── Health Profile ──────────────────────────────────────────────────────────
function HealthProfile({ patientId, lang }: { patientId: number; lang: string }) {
  const { toast } = useToast();
  const [showModal, setShowModal] = useState(!useHipaaAccepted());
  const [form, setForm] = useState<MedicalHistory>({});
  const [saving, setSaving] = useState(false);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    if (showModal) return;
    fetch(`/api/patients/${patientId}/medical-history`)
      .then(r => r.json())
      .then(data => { if (data) setForm(data); setLoaded(true); })
      .catch(() => setLoaded(true));
  }, [patientId, showModal]);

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

  if (showModal) return <HipaaModal onAccept={() => setShowModal(false)} />;
  if (!loaded) return <div className="py-12 text-center text-muted-foreground">{lang === "ar" ? "جارٍ التحميل..." : "Loading..."}</div>;

  return (
    <div className="space-y-6">
      <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 flex gap-3 text-sm text-blue-800">
        <Heart className="h-4 w-4 shrink-0 mt-0.5 text-blue-500" />
        <span>{lang === "ar" ? "معلوماتك الطبية مشفرة ومشاركة فقط مع طبيبك المعالج." : "Your medical information is encrypted and shared only with your treating doctor."}</span>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        {/* Blood type */}
        <div className="space-y-2">
          <Label>{lang === "ar" ? "فصيلة الدم" : "Blood Type"}</Label>
          <Select value={form.bloodType ?? ""} onValueChange={v => setForm(p => ({ ...p, bloodType: v }))}>
            <SelectTrigger><SelectValue placeholder={lang === "ar" ? "اختر..." : "Select..."} /></SelectTrigger>
            <SelectContent>{BLOOD_TYPES.map(bt => <SelectItem key={bt} value={bt}>{bt}</SelectItem>)}</SelectContent>
          </Select>
        </div>
        {/* Smoking */}
        <div className="space-y-2">
          <Label>{lang === "ar" ? "حالة التدخين" : "Smoking Status"}</Label>
          <Select value={form.smokingStatus ?? ""} onValueChange={v => setForm(p => ({ ...p, smokingStatus: v }))}>
            <SelectTrigger><SelectValue placeholder={lang === "ar" ? "اختر..." : "Select..."} /></SelectTrigger>
            <SelectContent>{SMOKING_OPTIONS.map(o => <SelectItem key={o.en} value={o.en}>{lang === "ar" ? o.ar : o.en}</SelectItem>)}</SelectContent>
          </Select>
        </div>
        <div className="space-y-2 md:col-span-2">
          <Label>{lang === "ar" ? "الحساسية" : "Allergies"}</Label>
          <Input placeholder={lang === "ar" ? "مثل: البنسلين، المكسرات..." : "e.g. Penicillin, nuts..."} {...f("allergies")} />
        </div>
        <div className="space-y-2 md:col-span-2">
          <Label>{lang === "ar" ? "الأمراض المزمنة" : "Chronic Conditions"}</Label>
          <Input placeholder={lang === "ar" ? "مثل: السكري، ضغط الدم..." : "e.g. Diabetes, hypertension..."} {...f("chronicConditions")} />
        </div>
        <div className="space-y-2 md:col-span-2">
          <Label>{lang === "ar" ? "الأدوية الحالية" : "Current Medications"}</Label>
          <Textarea className="h-20 resize-none" placeholder={lang === "ar" ? "الأدوية التي تتناولها حاليًا..." : "Medications you are currently taking..."} {...f("currentMedications")} />
        </div>
        <div className="space-y-2">
          <Label>{lang === "ar" ? "التاريخ الجراحي" : "Surgical History"}</Label>
          <Textarea className="h-20 resize-none" placeholder={lang === "ar" ? "العمليات السابقة..." : "Previous surgeries..."} {...f("surgicalHistory")} />
        </div>
        <div className="space-y-2">
          <Label>{lang === "ar" ? "التاريخ العائلي" : "Family History"}</Label>
          <Textarea className="h-20 resize-none" placeholder={lang === "ar" ? "أمراض الأسرة..." : "Family medical conditions..."} {...f("familyHistory")} />
        </div>
        <div className="space-y-2 md:col-span-2">
          <Label>{lang === "ar" ? "ملاحظات إضافية" : "Additional Notes"}</Label>
          <Textarea className="h-24 resize-none" placeholder={lang === "ar" ? "أي معلومات إضافية مهمة للطبيب..." : "Any other information important for your doctor..."} {...f("notes")} />
        </div>
      </div>

      <Button onClick={save} disabled={saving} className="gap-2">
        <Save className="h-4 w-4" />
        {saving ? (lang === "ar" ? "جارٍ الحفظ..." : "Saving...") : (lang === "ar" ? "حفظ السجل الطبي" : "Save Health Profile")}
      </Button>
    </div>
  );
}

// ── Referral Section ─────────────────────────────────────────────────────────
function ReferralPanel({ patientId, lang }: { patientId: number; lang: string }) {
  const { toast } = useToast();
  const [referral, setReferral] = useState<{ code: string; timesUsed: number; piEarned: number } | null>(null);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    fetch(`/api/referrals/patient/${patientId}`)
      .then(r => r.json())
      .then(data => { setReferral(data); setLoading(false); })
      .catch(() => setLoading(false));
  }, [patientId]);

  const copyLink = () => {
    const link = `${window.location.origin}/pimedic/?ref=${referral?.code}`;
    navigator.clipboard.writeText(link).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
      toast({ title: lang === "ar" ? "تم نسخ الرابط!" : "Link copied!" });
    });
  };

  if (loading) return <div className="py-12 text-center text-muted-foreground">{lang === "ar" ? "جارٍ التحميل..." : "Loading..."}</div>;

  const referralLink = referral ? `${window.location.origin}/pimedic/?ref=${referral.code}` : "";

  return (
    <div className="space-y-6">
      <div className="bg-gradient-to-br from-violet-50 to-indigo-50 border border-violet-200 rounded-2xl p-6">
        <div className="flex items-center gap-3 mb-4">
          <div className="p-2.5 bg-violet-100 text-violet-700 rounded-xl">
            <Gift className="h-5 w-5" />
          </div>
          <div>
            <h3 className="font-bold text-lg">
              {lang === "ar" ? "برنامج الإحالة" : "Referral Program"}
            </h3>
            <p className="text-sm text-muted-foreground">
              {lang === "ar"
                ? "اكسب π 0.5 لكل صديق يحجز جلسته عبر رابطك"
                : "Earn π 0.5 for every friend who books via your link"}
            </p>
          </div>
        </div>

        {referral ? (
          <>
            {/* Stats row */}
            <div className="grid grid-cols-3 gap-4 mb-5">
              {[
                { label: lang === "ar" ? "كودك" : "Your Code", value: referral.code, mono: true },
                { label: lang === "ar" ? "الإحالات" : "Referrals", value: referral.timesUsed },
                { label: lang === "ar" ? "Pi المكتسب" : "Pi Earned", value: `π${referral.piEarned.toFixed(1)}` },
              ].map(stat => (
                <div key={stat.label} className="bg-white border border-violet-100 rounded-xl p-3 text-center shadow-sm">
                  <div className={`text-xl font-bold ${stat.mono ? "font-mono tracking-widest text-violet-700" : ""}`}>
                    {stat.value}
                  </div>
                  <div className="text-xs text-muted-foreground mt-0.5">{stat.label}</div>
                </div>
              ))}
            </div>

            {/* Share link */}
            <div className="flex gap-2">
              <Input value={referralLink} readOnly className="bg-white text-xs font-mono" />
              <Button onClick={copyLink} variant="outline" size="icon" className="shrink-0 border-violet-300 text-violet-700 hover:bg-violet-50">
                {copied ? <Check className="h-4 w-4 text-emerald-600" /> : <Copy className="h-4 w-4" />}
              </Button>
            </div>
            <p className="text-xs text-muted-foreground mt-2">
              {lang === "ar"
                ? "شارك هذا الرابط مع أصدقائك. ستحصل على مكافأة تلقائيًا بعد أول حجز لكل صديق."
                : "Share this link with friends. You earn automatically after their first booking."}
            </p>
          </>
        ) : (
          <p className="text-sm text-muted-foreground">{lang === "ar" ? "تعذّر تحميل بيانات الإحالة" : "Could not load referral data."}</p>
        )}
      </div>

      <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 text-sm text-amber-800 flex gap-3">
        <Pi className="h-4 w-4 shrink-0 mt-0.5 text-amber-600" />
        <span>
          {lang === "ar"
            ? "مكافآت Pi تُضاف تلقائيًا إلى محفظتك عند تأكيد الحجز."
            : "Pi rewards are added automatically to your wallet upon booking confirmation."}
        </span>
      </div>
    </div>
  );
}

// ── Status badge ─────────────────────────────────────────────────────────────
function StatusBadge({ status, sessionDate }: { status: string; sessionDate: string }) {
  const isPast = new Date(sessionDate) < new Date();
  const s = isPast && status === "confirmed" ? "completed" : status;
  const map: Record<string, { label: string; className: string }> = {
    pending:   { label: "Pending",   className: "bg-amber-100 text-amber-800 border-amber-200" },
    confirmed: { label: "Confirmed", className: "bg-blue-100 text-blue-800 border-blue-200" },
    completed: { label: "Done",      className: "bg-emerald-100 text-emerald-800 border-emerald-200" },
    cancelled: { label: "Cancelled", className: "bg-rose-100 text-rose-800 border-rose-200" },
  };
  const cfg = map[s] ?? map["pending"]!;
  return <Badge variant="outline" className={`text-xs font-medium ${cfg.className}`}>{cfg.label}</Badge>;
}

const isReviewable = (b: { status: string; sessionDate: string }) =>
  (b.status === "completed" || (b.status === "confirmed" && new Date(b.sessionDate) < new Date()));

// ── Main page ─────────────────────────────────────────────────────────────────
export default function PatientDashboard() {
  const { t, lang } = useI18n();
  const { patientId: authPatientId } = usePiAuth();
  const params = useParams<{ id?: string }>();
  const urlId = params.id ? parseInt(params.id, 10) : NaN;
  const patientId = isNaN(urlId) ? authPatientId : urlId;

  const { data: patient } = useGetPatient(patientId);
  const { data: bookings, isLoading } = useGetPatientBookings(patientId);

  const now = new Date();
  const upcoming = (bookings ?? []).filter(b => new Date(b.sessionDate) >= now && b.status !== "cancelled");
  const past     = (bookings ?? []).filter(b => new Date(b.sessionDate) <  now || b.status === "cancelled");

  return (
    <Layout>
      <div className="container py-10 max-w-4xl">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">
              {lang === "ar" ? "لوحة تحكم المريض" : "Patient Dashboard"}
            </h1>
            {patient && (
              <p className="text-muted-foreground mt-1">
                {lang === "ar" ? patient.nameAr || patient.name : patient.name}
              </p>
            )}
          </div>
          <Link href="/doctors">
            <Button className="gap-2">
              {lang === "ar" ? "احجز جلسة" : "Book Session"}
              <ArrowRight className="h-4 w-4" />
            </Button>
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
            <TabsTrigger value="referral" className="rounded-md data-[state=active]:bg-background data-[state=active]:shadow-sm">
              <Gift className="h-3.5 w-3.5 mr-1.5" />
              {lang === "ar" ? "الإحالة" : "Referral"}
            </TabsTrigger>
          </TabsList>

          {/* ── Upcoming ─────────────────────────────────────────────────────────── */}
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

          {/* ── Past ─────────────────────────────────────────────────────────────── */}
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

                      {/* Consultation notes preview */}
                      {(booking as any).consultationNotes && (
                        <div className="bg-teal-50 border border-teal-200 rounded-lg p-3 mb-3 text-xs text-teal-800">
                          <div className="flex items-center gap-1.5 mb-1 font-semibold">
                            <FileText className="h-3 w-3" />
                            {lang === "ar" ? "ملاحظات الطبيب" : "Doctor's Notes"}
                          </div>
                          <p className="line-clamp-2 leading-relaxed">{(booking as any).consultationNotes}</p>
                        </div>
                      )}

                      <div className="flex justify-between items-center pt-3 border-t gap-2 flex-wrap">
                        <Link href={`/doctors/${booking.doctorId}`}>
                          <Button variant="ghost" size="sm" className="h-8 text-xs gap-1.5 text-primary hover:text-primary">
                            <RotateCcw className="h-3 w-3" />
                            {lang === "ar" ? "احجز مجددًا" : "Book Again"}
                          </Button>
                        </Link>
                        <div className="flex gap-2 flex-wrap">
                          {/* Second opinion */}
                          {(booking as any).consultationNotes && (
                            <Link href={`/doctors?secondOpinion=${booking.id}`}>
                              <Button variant="ghost" size="sm" className="h-8 text-xs gap-1.5 text-violet-700 hover:text-violet-700 hover:bg-violet-50">
                                <Share2 className="h-3 w-3" />
                                {lang === "ar" ? "رأي ثانٍ" : "2nd Opinion"}
                              </Button>
                            </Link>
                          )}
                          {/* Print prescription */}
                          <PrintPrescription booking={booking} patientName={patient?.name ?? "Patient"} />
                          {isReviewable(booking) && (
                            <Link href={`/reviews/${booking.id}`}>
                              <Button variant="outline" size="sm" className="h-8 text-xs gap-1.5 border-amber-300 text-amber-700 hover:bg-amber-50">
                                <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                                {lang === "ar" ? "تقييم" : "Review"}
                              </Button>
                            </Link>
                          )}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>

          {/* ── Health Profile ──────────────────────────────────────────────────── */}
          <TabsContent value="health" className="mt-0">
            <HealthProfile patientId={patientId} lang={lang} />
          </TabsContent>

          {/* ── Referral ────────────────────────────────────────────────────────── */}
          <TabsContent value="referral" className="mt-0">
            <ReferralPanel patientId={patientId} lang={lang} />
          </TabsContent>
        </Tabs>
      </div>
    </Layout>
  );
}
