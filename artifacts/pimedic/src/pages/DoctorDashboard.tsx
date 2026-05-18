import { Layout } from "@/components/layout/Layout";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import {
  useCreateDoctor,
  useGetDoctorAvailability,
  useAddDoctorAvailability,
  useDeleteDoctorAvailability,
  useListDoctors,
} from "@workspace/api-client-react";
import { useToast } from "@/hooks/use-toast";
import { useI18n } from "@/lib/i18n";
import { useState, useEffect } from "react";
import {
  Stethoscope,
  CalendarDays,
  Plus,
  Trash2,
  Clock,
  UserCog,
  CheckCircle2,
  TrendingUp,
  Coins,
  BarChart3,
  Download,
  FileCheck,
  ShieldCheck,
  XCircle,
  Upload,
  Globe,
} from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";

// ── Day names (DB convention: 0=Monday … 6=Sunday) ───────────────────────────
const DAYS = [
  { value: 0, en: "Monday",    ar: "الاثنين" },
  { value: 1, en: "Tuesday",   ar: "الثلاثاء" },
  { value: 2, en: "Wednesday", ar: "الأربعاء" },
  { value: 3, en: "Thursday",  ar: "الخميس" },
  { value: 4, en: "Friday",    ar: "الجمعة" },
  { value: 5, en: "Saturday",  ar: "السبت" },
  { value: 6, en: "Sunday",    ar: "الأحد" },
];

// ── Earnings Dashboard ────────────────────────────────────────────────────────
interface EarningsData {
  totalEarned: number; totalSessions: number; totalMinutes: number;
  weekly: { week: string; earned: number }[];
}

function EarningsPanel({ lang }: { lang: string }) {
  const { data: doctors } = useListDoctors({});
  const [doctorId, setDoctorId] = useState<number | null>(null);
  const [data, setData] = useState<EarningsData | null>(null);
  const [loading, setLoading] = useState(false);

  const loadEarnings = (id: number) => {
    setDoctorId(id);
    setLoading(true);
    fetch(`/api/stats/doctor/${id}/earnings`)
      .then(r => r.json())
      .then(d => { setData(d); setLoading(false); })
      .catch(() => setLoading(false));
  };

  return (
    <div className="space-y-6">
      {/* Doctor selector */}
      <Card className="border-primary/20 bg-primary/5">
        <CardContent className="pt-5 pb-5">
          <Label className="text-sm font-semibold mb-2 block">
            {lang === "ar" ? "اختر الطبيب" : "Select Doctor"}
          </Label>
          <Select value={doctorId ? String(doctorId) : ""} onValueChange={v => loadEarnings(parseInt(v, 10))}>
            <SelectTrigger className="bg-background">
              <SelectValue placeholder={lang === "ar" ? "— اختر طبيبًا —" : "— Choose a doctor —"} />
            </SelectTrigger>
            <SelectContent>
              {(doctors ?? []).map(doc => (
                <SelectItem key={doc.id} value={String(doc.id)}>
                  <span className="font-medium">{lang === "ar" ? doc.nameAr : doc.name}</span>
                  <span className="text-muted-foreground text-xs ml-2">{lang === "ar" ? doc.specialtyAr : doc.specialty}</span>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </CardContent>
      </Card>

      {loading && <div className="text-center py-8 text-muted-foreground">{lang === "ar" ? "جارٍ التحميل..." : "Loading..."}</div>}

      {data && !loading && (
        <>
          {/* KPI cards */}
          <div className="grid grid-cols-3 gap-4">
            {[
              { icon: Coins, label: lang === "ar" ? "إجمالي الأرباح" : "Total Earned", value: `π${data.totalEarned.toFixed(2)}`, color: "bg-violet-50 text-violet-600" },
              { icon: BarChart3, label: lang === "ar" ? "الجلسات" : "Sessions", value: data.totalSessions, color: "bg-blue-50 text-blue-600" },
              { icon: TrendingUp, label: lang === "ar" ? "الدقائق الكلية" : "Total Minutes", value: data.totalMinutes, color: "bg-teal-50 text-teal-600" },
            ].map(kpi => (
              <Card key={kpi.label}>
                <CardContent className="p-4 flex items-center gap-3">
                  <div className={`p-2.5 rounded-xl ${kpi.color}`}><kpi.icon className="h-5 w-5" /></div>
                  <div>
                    <div className="text-xl font-bold">{kpi.value}</div>
                    <div className="text-xs text-muted-foreground">{kpi.label}</div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Weekly chart */}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-base flex items-center gap-2">
                <BarChart3 className="h-4 w-4 text-primary" />
                {lang === "ar" ? "الأرباح الأسبوعية (آخر 8 أسابيع)" : "Weekly Earnings (last 8 weeks)"}
              </CardTitle>
            </CardHeader>
            <CardContent>
              {data.weekly.every(w => w.earned === 0) ? (
                <div className="py-12 text-center text-muted-foreground text-sm">
                  {lang === "ar" ? "لا توجد بيانات بعد. ستظهر الأرباح هنا بعد إتمام الجلسات." : "No earnings yet. Data will appear here after sessions are completed."}
                </div>
              ) : (
                <ResponsiveContainer width="100%" height={220}>
                  <BarChart data={data.weekly} margin={{ top: 4, right: 4, left: 0, bottom: 4 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                    <XAxis dataKey="week" tick={{ fontSize: 11 }} />
                    <YAxis tick={{ fontSize: 11 }} width={40} />
                    <Tooltip formatter={(v: number) => [`π${v.toFixed(2)}`, lang === "ar" ? "الأرباح" : "Earned"]} />
                    <Bar dataKey="earned" fill="var(--primary)" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              )}
            </CardContent>
          </Card>

          <div className="text-xs text-muted-foreground bg-muted/30 rounded-lg px-4 py-3">
            {lang === "ar"
              ? "٪٨٠ من كل مدفوعة Pi تذهب للطبيب · ١٥٪ للمنصة · ٥٪ للجمعية الخيرية"
              : "80% of each Pi payment goes to the doctor · 15% to the platform · 5% to charity"}
          </div>
        </>
      )}

      {!doctorId && !loading && (
        <div className="flex flex-col items-center py-14 text-center text-muted-foreground bg-muted/20 rounded-2xl border border-dashed">
          <Coins className="h-12 w-12 mb-3 text-muted" />
          <p className="font-medium text-foreground">{lang === "ar" ? "اختر طبيبًا لعرض أرباحه" : "Select a doctor to view earnings"}</p>
        </div>
      )}
    </div>
  );
}

// ── Credentials Panel ──────────────────────────────────────────────────────────
const DOC_TYPES = [
  { value: "medical_license", en: "Medical License", ar: "رخصة طبية" },
  { value: "specialty_cert",  en: "Specialty Certificate", ar: "شهادة تخصص" },
  { value: "board_cert",      en: "Board Certification", ar: "شهادة مجلس طبي" },
  { value: "identity",        en: "Government ID", ar: "هوية حكومية" },
  { value: "other",           en: "Other Document", ar: "وثيقة أخرى" },
];

interface Credential {
  id: number; documentType: string; documentName: string; documentUrl: string;
  status: string; reviewNotes: string | null; submittedAt: string;
}

function CredentialsPanel({ lang }: { lang: string }) {
  const { toast } = useToast();
  const { data: doctors } = useListDoctors({});
  const [doctorId, setDoctorId] = useState<number | null>(null);
  const [creds, setCreds] = useState<Credential[]>([]);
  const [loading, setLoading] = useState(false);
  const [docType, setDocType] = useState("medical_license");
  const [docName, setDocName] = useState("");
  const [docUrl, setDocUrl] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const loadCreds = (id: number) => {
    setDoctorId(id);
    setLoading(true);
    fetch(`/api/doctors/${id}/credentials`)
      .then(r => r.json())
      .then(d => { setCreds(Array.isArray(d) ? d : []); setLoading(false); })
      .catch(() => setLoading(false));
  };

  const submit = async () => {
    if (!doctorId || !docName.trim() || !docUrl.trim()) {
      toast({ title: lang === "ar" ? "أكمل جميع الحقول" : "Fill all fields", variant: "destructive" });
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch(`/api/doctors/${doctorId}/credentials`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ documentType: docType, documentName: docName.trim(), documentUrl: docUrl.trim() }),
      });
      if (res.ok) {
        toast({ title: lang === "ar" ? "تم الإرسال للمراجعة" : "Submitted for review" });
        setDocName(""); setDocUrl("");
        loadCreds(doctorId);
      }
    } finally { setSubmitting(false); }
  };

  const statusBadge = (status: string) => {
    const map: Record<string, { cls: string; en: string; ar: string }> = {
      pending:  { cls: "bg-amber-100 text-amber-800 border-amber-200",   en: "Pending",  ar: "قيد المراجعة" },
      approved: { cls: "bg-emerald-100 text-emerald-800 border-emerald-200", en: "Approved", ar: "موافق عليه" },
      rejected: { cls: "bg-rose-100 text-rose-800 border-rose-200",      en: "Rejected", ar: "مرفوض" },
    };
    const cfg = map[status] ?? map["pending"]!;
    return <span className={`text-xs px-2 py-0.5 rounded-full border font-medium ${cfg.cls}`}>{lang === "ar" ? cfg.ar : cfg.en}</span>;
  };

  return (
    <div className="space-y-6">
      {/* Doctor selector */}
      <Card className="border-primary/20 bg-primary/5">
        <CardContent className="pt-5 pb-5">
          <Label className="text-sm font-semibold mb-2 block">{lang === "ar" ? "اختر الطبيب" : "Select Doctor"}</Label>
          <Select value={doctorId ? String(doctorId) : ""} onValueChange={v => loadCreds(parseInt(v, 10))}>
            <SelectTrigger className="bg-background">
              <SelectValue placeholder={lang === "ar" ? "— اختر طبيبًا —" : "— Choose a doctor —"} />
            </SelectTrigger>
            <SelectContent>
              {(doctors ?? []).map(doc => (
                <SelectItem key={doc.id} value={String(doc.id)}>
                  <span className="font-medium">{lang === "ar" ? doc.nameAr : doc.name}</span>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </CardContent>
      </Card>

      {doctorId && (
        <>
          {/* Submit form */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base flex items-center gap-2">
                <Upload className="h-4 w-4 text-primary" />
                {lang === "ar" ? "رفع وثيقة جديدة" : "Upload New Document"}
              </CardTitle>
              <CardDescription className="text-xs">
                {lang === "ar" ? "أرسل رابط الوثيقة للمراجعة من فريق PiMedic" : "Submit a document URL for PiMedic team review"}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>{lang === "ar" ? "نوع الوثيقة" : "Document Type"}</Label>
                <Select value={docType} onValueChange={setDocType}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {DOC_TYPES.map(t => (
                      <SelectItem key={t.value} value={t.value}>
                        {lang === "ar" ? t.ar : t.en}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>{lang === "ar" ? "اسم الوثيقة" : "Document Name"}</Label>
                <Input
                  placeholder={lang === "ar" ? "مثل: رخصة طبية 2024" : "e.g. Medical License 2024"}
                  value={docName} onChange={e => setDocName(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label>{lang === "ar" ? "رابط الوثيقة" : "Document URL"}</Label>
                <Input
                  placeholder="https://drive.google.com/..."
                  value={docUrl} onChange={e => setDocUrl(e.target.value)}
                />
                <p className="text-xs text-muted-foreground">
                  {lang === "ar"
                    ? "يمكن استخدام Google Drive أو Dropbox أو أي رابط مشاركة آمن"
                    : "Use Google Drive, Dropbox, or any secure sharing link"}
                </p>
              </div>
              <Button onClick={submit} disabled={submitting} className="w-full gap-2">
                <FileCheck className="h-4 w-4" />
                {submitting
                  ? (lang === "ar" ? "جارٍ الإرسال..." : "Submitting...")
                  : (lang === "ar" ? "إرسال للمراجعة" : "Submit for Review")}
              </Button>
            </CardContent>
          </Card>

          {/* Submitted credentials */}
          {loading && <div className="py-8 text-center text-muted-foreground">{lang === "ar" ? "جارٍ التحميل..." : "Loading..."}</div>}
          {!loading && creds.length === 0 && (
            <div className="py-12 text-center text-muted-foreground bg-muted/20 rounded-2xl border border-dashed">
              <ShieldCheck className="h-10 w-10 mx-auto mb-3 text-muted" />
              <p className="font-medium text-foreground">{lang === "ar" ? "لم يتم رفع أي وثائق بعد" : "No documents uploaded yet"}</p>
              <p className="text-sm mt-1">{lang === "ar" ? "أرسل وثيقتك أعلاه للحصول على علامة الطبيب الموثق" : "Submit above to earn the verified doctor badge"}</p>
            </div>
          )}
          {!loading && creds.length > 0 && (
            <div className="space-y-3">
              <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">
                {lang === "ar" ? "الوثائق المُرسلة" : "Submitted Documents"}
              </h3>
              {creds.map(c => {
                const docTypeLabel = DOC_TYPES.find(t => t.value === c.documentType);
                return (
                  <Card key={c.id} className="hover:shadow-sm transition-shadow">
                    <CardContent className="p-4 flex items-center gap-4">
                      <div className="p-2.5 bg-muted rounded-xl shrink-0">
                        <FileCheck className="h-4 w-4 text-muted-foreground" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap mb-0.5">
                          <span className="font-medium text-sm truncate">{c.documentName}</span>
                          {statusBadge(c.status)}
                        </div>
                        <div className="text-xs text-muted-foreground">
                          {lang === "ar" ? (docTypeLabel?.ar ?? c.documentType) : (docTypeLabel?.en ?? c.documentType)}
                        </div>
                        {c.reviewNotes && (
                          <div className="mt-1 text-xs text-rose-700 bg-rose-50 border border-rose-200 rounded px-2 py-1">
                            {c.reviewNotes}
                          </div>
                        )}
                      </div>
                      <a href={c.documentUrl} target="_blank" rel="noopener noreferrer">
                        <Button variant="ghost" size="sm" className="h-8 text-xs gap-1 shrink-0">
                          <Download className="h-3 w-3" />
                          {lang === "ar" ? "عرض" : "View"}
                        </Button>
                      </a>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          )}
        </>
      )}

      {!doctorId && (
        <div className="flex flex-col items-center py-14 text-center text-muted-foreground bg-muted/20 rounded-2xl border border-dashed">
          <ShieldCheck className="h-12 w-12 mb-3 text-muted" />
          <p className="font-medium text-foreground">{lang === "ar" ? "اختر طبيبًا لإدارة وثائقه" : "Select a doctor to manage credentials"}</p>
        </div>
      )}
    </div>
  );
}

// ── Registration schema ────────────────────────────────────────────────────────
const doctorSchema = z.object({
  name:            z.string().min(2, "Required"),
  nameAr:          z.string().min(2, "Required"),
  specialty:       z.string().min(2, "Required"),
  specialtyAr:     z.string().min(2, "Required"),
  piRatePerMinute: z.coerce.number().min(1, "Must be > 0"),
  yearsExperience: z.coerce.number().min(0),
  bio:             z.string().min(10, "Required"),
  bioAr:           z.string().min(10, "Required"),
  languages:       z.string().default(""),
  avatarUrl:       z.string().optional(),
  videoIntroUrl:   z.string().optional(),
});
type DoctorFormVals = z.infer<typeof doctorSchema>;

// ── Availability Manager ───────────────────────────────────────────────────────
function AvailabilityManager({ lang }: { lang: string }) {
  const { toast } = useToast();
  const [doctorId, setDoctorId] = useState<number | null>(null);

  const [newDay, setNewDay]     = useState("0");
  const [newStart, setNewStart] = useState("09:00");
  const [newEnd, setNewEnd]     = useState("17:00");

  const { data: doctors } = useListDoctors({});
  const { data: slots, refetch } = useGetDoctorAvailability(doctorId ?? 0);
  const addSlot    = useAddDoctorAvailability();
  const deleteSlot = useDeleteDoctorAvailability();

  const selectedDoctor = doctors?.find(d => d.id === doctorId);

  const handleAdd = () => {
    if (!doctorId) {
      toast({ title: lang === "ar" ? "اختر طبيبًا أولًا" : "Select a doctor first", variant: "destructive" });
      return;
    }
    if (newStart >= newEnd) {
      toast({
        title: lang === "ar" ? "وقت غير صالح" : "Invalid time",
        description: lang === "ar" ? "يجب أن يكون وقت البداية قبل النهاية" : "Start must be before end.",
        variant: "destructive",
      });
      return;
    }
    addSlot.mutate(
      { id: doctorId, data: { dayOfWeek: parseInt(newDay, 10), startTime: newStart, endTime: newEnd, isActive: true } },
      {
        onSuccess: () => { toast({ title: lang === "ar" ? "تمت الإضافة" : "Slot Added" }); refetch(); },
        onError:   () => toast({ title: lang === "ar" ? "خطأ" : "Error", variant: "destructive" }),
      }
    );
  };

  const handleDelete = (slotId: number) => {
    if (!doctorId) return;
    deleteSlot.mutate(
      { id: doctorId, slotId },
      {
        onSuccess: () => { toast({ title: lang === "ar" ? "تم الحذف" : "Slot Removed" }); refetch(); },
        onError:   () => toast({ title: lang === "ar" ? "خطأ" : "Error", variant: "destructive" }),
      }
    );
  };

  // Group slots by day
  const byDay: Record<number, typeof slots> = {};
  (slots ?? []).forEach(s => {
    if (!byDay[s.dayOfWeek]) byDay[s.dayOfWeek] = [];
    byDay[s.dayOfWeek]!.push(s);
  });

  return (
    <div className="space-y-6">

      {/* Doctor selector */}
      <Card className="border-primary/20 bg-primary/5">
        <CardContent className="pt-5 pb-5">
          <Label className="text-sm font-semibold mb-2 block">
            {lang === "ar" ? "اختر الطبيب" : "Select Doctor"}
          </Label>
          <Select
            value={doctorId ? String(doctorId) : ""}
            onValueChange={v => setDoctorId(parseInt(v, 10))}
          >
            <SelectTrigger className="bg-background">
              <SelectValue placeholder={lang === "ar" ? "— اختر طبيبًا —" : "— Choose a doctor —"} />
            </SelectTrigger>
            <SelectContent>
              {(doctors ?? []).map(doc => (
                <SelectItem key={doc.id} value={String(doc.id)}>
                  <span className="font-medium">{lang === "ar" ? doc.nameAr : doc.name}</span>
                  <span className="text-muted-foreground text-xs ml-2">
                    {lang === "ar" ? doc.specialtyAr : doc.specialty}
                  </span>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          {selectedDoctor && (
            <div className="mt-3 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-sm text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-lg px-3 py-2 flex-1">
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                <span>
                  {lang === "ar"
                    ? `إدارة جدول: ${selectedDoctor.nameAr}`
                    : `Managing schedule for: ${selectedDoctor.name}`}
                </span>
              </div>
              <a href={`/api/doctors/${selectedDoctor.id}/ical`} download>
                <Button variant="outline" size="sm" className="gap-1.5 shrink-0 border-teal-300 text-teal-700 hover:bg-teal-50">
                  <Download className="h-3.5 w-3.5" />
                  {lang === "ar" ? "تصدير iCal" : "Export iCal"}
                </Button>
              </a>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Add slot form */}
      <Card className={!doctorId ? "opacity-60 pointer-events-none" : ""}>
        <CardHeader className="pb-3">
          <CardTitle className="text-base flex items-center gap-2">
            <Plus className="h-4 w-4 text-primary" />
            {lang === "ar" ? "إضافة فترة توفر" : "Add Availability Window"}
          </CardTitle>
          <CardDescription className="text-xs">
            {lang === "ar"
              ? "تُولَّد مواعيد 30 دقيقة تلقائيًا داخل كل فترة"
              : "30-minute appointment slots are auto-generated within each window"}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 items-end">
            <div className="space-y-1.5">
              <Label className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                {lang === "ar" ? "اليوم" : "Day"}
              </Label>
              <Select value={newDay} onValueChange={setNewDay}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {DAYS.map(d => (
                    <SelectItem key={d.value} value={String(d.value)}>
                      {lang === "ar" ? d.ar : d.en}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                {lang === "ar" ? "من" : "From"}
              </Label>
              <Input type="time" value={newStart} onChange={e => setNewStart(e.target.value)} />
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                {lang === "ar" ? "إلى" : "To"}
              </Label>
              <Input type="time" value={newEnd} onChange={e => setNewEnd(e.target.value)} />
            </div>

            <Button onClick={handleAdd} disabled={addSlot.isPending || !doctorId} className="gap-2">
              <Plus className="h-4 w-4" />
              {addSlot.isPending
                ? (lang === "ar" ? "جارٍ..." : "Adding...")
                : (lang === "ar" ? "إضافة" : "Add")}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Weekly grid */}
      {doctorId ? (
        <div className="space-y-3">
          <h3 className="text-sm font-semibold flex items-center gap-2 text-muted-foreground uppercase tracking-wide">
            <CalendarDays className="h-4 w-4" />
            {lang === "ar" ? "جدول الأسبوع الحالي" : "Current Weekly Schedule"}
          </h3>

          {DAYS.map(day => {
            const daySlots = (byDay[day.value] ?? []).sort((a, b) =>
              a.startTime.localeCompare(b.startTime)
            );
            return (
              <div
                key={day.value}
                className={`rounded-xl border p-4 flex items-start gap-4 transition-colors ${daySlots.length > 0 ? "bg-card border-border" : "bg-muted/20 border-dashed"}`}
              >
                <div className="w-24 shrink-0 pt-0.5">
                  <span className={`text-sm font-semibold ${daySlots.length > 0 ? "text-foreground" : "text-muted-foreground"}`}>
                    {lang === "ar" ? day.ar : day.en}
                  </span>
                  {daySlots.length > 0 && (
                    <p className="text-[10px] text-primary mt-0.5 font-medium">
                      {daySlots.length}{" "}
                      {lang === "ar"
                        ? daySlots.length === 1 ? "فترة" : "فترات"
                        : daySlots.length === 1 ? "window" : "windows"}
                    </p>
                  )}
                </div>

                <div className="flex-1 flex flex-wrap gap-2 min-h-[2rem] items-center">
                  {daySlots.length === 0 ? (
                    <span className="text-xs text-muted-foreground/60 italic">
                      {lang === "ar" ? "لا فترات — أضف أعلاه" : "No windows — add one above"}
                    </span>
                  ) : (
                    daySlots.map(slot => (
                      <div
                        key={slot.id}
                        className="group flex items-center gap-2 bg-primary/8 border border-primary/20 text-primary rounded-lg px-3 py-1.5 text-sm font-medium hover:bg-primary/15 transition-colors"
                      >
                        <Clock className="h-3 w-3 shrink-0 opacity-70" />
                        <span>{slot.startTime} – {slot.endTime}</span>
                        <button
                          onClick={() => handleDelete(slot.id)}
                          disabled={deleteSlot.isPending}
                          className="ml-1 text-primary/50 hover:text-destructive transition-colors opacity-0 group-hover:opacity-100 focus:opacity-100"
                          aria-label="Remove slot"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    ))
                  )}
                </div>
              </div>
            );
          })}

          {slots?.length === 0 && (
            <div className="text-center py-6 text-muted-foreground text-sm bg-muted/20 rounded-xl border border-dashed">
              {lang === "ar"
                ? "لا فترات توفر حالية. أضف أولى فتراتك أعلاه."
                : "No availability set yet. Add your first window above."}
            </div>
          )}
        </div>
      ) : (
        <div className="flex flex-col items-center py-14 text-center text-muted-foreground bg-muted/20 rounded-2xl border border-dashed">
          <CalendarDays className="h-12 w-12 mb-3 text-muted" />
          <p className="font-medium text-foreground">
            {lang === "ar" ? "اختر طبيبًا لإدارة جدوله" : "Select a doctor to manage their schedule"}
          </p>
          <p className="text-sm mt-1">
            {lang === "ar"
              ? "استخدم القائمة أعلاه لتحديد الطبيب"
              : "Use the dropdown above to pick a doctor"}
          </p>
        </div>
      )}
    </div>
  );
}

// ── Registration form ─────────────────────────────────────────────────────────
function RegistrationForm() {
  const { toast } = useToast();
  const createDoctor = useCreateDoctor();
  const [done, setDone] = useState(false);

  const form = useForm<DoctorFormVals>({
    resolver: zodResolver(doctorSchema),
    defaultValues: {
      name: "", nameAr: "", specialty: "", specialtyAr: "",
      piRatePerMinute: 5, yearsExperience: 5, bio: "", bioAr: "",
      languages: "", avatarUrl: "", videoIntroUrl: "",
    },
  });

  const onSubmit = (data: DoctorFormVals) => {
    createDoctor.mutate({ data }, {
      onSuccess: () => { setDone(true); form.reset(); },
      onError:   () => toast({ title: "Error", description: "Failed to create profile.", variant: "destructive" }),
    });
  };

  if (done) {
    return (
      <div className="flex flex-col items-center py-16 text-center gap-4">
        <div className="w-16 h-16 rounded-full bg-emerald-100 flex items-center justify-center">
          <CheckCircle2 className="h-8 w-8 text-emerald-600" />
        </div>
        <h2 className="text-xl font-bold">Profile Created!</h2>
        <p className="text-muted-foreground text-sm max-w-xs">
          Your profile is now live in the directory. Use the Availability tab to set your schedule.
        </p>
        <Button variant="outline" onClick={() => setDone(false)}>Register Another</Button>
      </div>
    );
  }

  return (
    <Card className="border-border/60 shadow-sm">
      <CardHeader className="bg-muted/20 border-b pb-4">
        <CardTitle>Professional Profile</CardTitle>
        <CardDescription>Bilingual information helps patients find you in both English and Arabic</CardDescription>
      </CardHeader>
      <CardContent className="pt-6">
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
            <div className="grid md:grid-cols-2 gap-6">
              {/* English */}
              <div className="space-y-4">
                <h3 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground border-b pb-2">English</h3>
                <FormField control={form.control} name="name" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Full Name</FormLabel>
                    <FormControl><Input placeholder="Dr. Jane Smith" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
                <FormField control={form.control} name="specialty" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Specialty</FormLabel>
                    <FormControl><Input placeholder="Cardiology" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
                <FormField control={form.control} name="bio" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Biography</FormLabel>
                    <FormControl>
                      <Textarea className="h-24 resize-none" placeholder="Professional background..." {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
              </div>

              {/* Arabic */}
              <div className="space-y-4" dir="rtl">
                <h3 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground border-b pb-2 text-right">العربية</h3>
                <FormField control={form.control} name="nameAr" render={({ field }) => (
                  <FormItem className="text-right">
                    <FormLabel>الاسم الكامل</FormLabel>
                    <FormControl><Input placeholder="د. سارة علي" className="text-right" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
                <FormField control={form.control} name="specialtyAr" render={({ field }) => (
                  <FormItem className="text-right">
                    <FormLabel>التخصص</FormLabel>
                    <FormControl><Input placeholder="أمراض القلب" className="text-right" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
                <FormField control={form.control} name="bioAr" render={({ field }) => (
                  <FormItem className="text-right">
                    <FormLabel>النبذة الشخصية</FormLabel>
                    <FormControl>
                      <Textarea className="h-24 resize-none text-right" placeholder="الخلفية المهنية..." {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-6 pt-4 border-t">
              <FormField control={form.control} name="yearsExperience" render={({ field }) => (
                <FormItem>
                  <FormLabel>Years of Experience</FormLabel>
                  <FormControl><Input type="number" min={0} {...field} /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />
              <FormField control={form.control} name="piRatePerMinute" render={({ field }) => (
                <FormItem>
                  <FormLabel className="flex items-center gap-1">
                    Rate per Minute <span className="text-primary font-bold font-serif italic ml-1">π</span>
                  </FormLabel>
                  <FormControl><Input type="number" step="0.1" min={0.1} {...field} /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />
            </div>

            <div className="space-y-4 pt-4 border-t">
              <h3 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-2">
                <Globe className="h-4 w-4" /> Media & Languages
              </h3>
              <FormField control={form.control} name="languages" render={({ field }) => (
                <FormItem>
                  <FormLabel>Languages Spoken</FormLabel>
                  <FormControl>
                    <Input placeholder="English, Arabic, French" {...field} />
                  </FormControl>
                  <p className="text-xs text-muted-foreground">Comma-separated — helps patients find you by language</p>
                  <FormMessage />
                </FormItem>
              )} />
              <FormField control={form.control} name="avatarUrl" render={({ field }) => (
                <FormItem>
                  <FormLabel>Profile Photo URL</FormLabel>
                  <FormControl>
                    <Input placeholder="https://..." {...field} />
                  </FormControl>
                  <p className="text-xs text-muted-foreground">Link to your professional headshot</p>
                  <FormMessage />
                </FormItem>
              )} />
              <FormField control={form.control} name="videoIntroUrl" render={({ field }) => (
                <FormItem>
                  <FormLabel>Video Introduction URL</FormLabel>
                  <FormControl>
                    <Input placeholder="https://youtube.com/... or https://vimeo.com/..." {...field} />
                  </FormControl>
                  <p className="text-xs text-muted-foreground">30-second intro clip visible on your profile</p>
                  <FormMessage />
                </FormItem>
              )} />
            </div>

            <Button type="submit" className="w-full h-12 text-base font-medium" disabled={createDoctor.isPending}>
              {createDoctor.isPending ? "Submitting..." : "Complete Registration"}
            </Button>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}

// ── Main page ─────────────────────────────────────────────────────────────────
export default function DoctorDashboard() {
  const { lang } = useI18n();
  const [tab, setTab] = useState<"availability" | "register" | "earnings" | "credentials">("availability");

  const tabs = [
    { key: "availability"  as const, icon: CalendarDays, en: "Availability",      ar: "جدول التوفر" },
    { key: "earnings"      as const, icon: TrendingUp,   en: "Earnings",           ar: "الأرباح" },
    { key: "credentials"   as const, icon: ShieldCheck,  en: "Credentials",        ar: "الوثائق" },
    { key: "register"      as const, icon: UserCog,      en: "Register / Profile", ar: "التسجيل" },
  ];

  return (
    <Layout>
      <div className="container py-10 max-w-3xl">
        {/* Page header */}
        <div className="mb-8">
          <div className="inline-flex items-center justify-center p-3 bg-primary/10 text-primary rounded-xl mb-4">
            <Stethoscope className="h-6 w-6" />
          </div>
          <h1 className="text-3xl font-bold tracking-tight">
            {lang === "ar" ? "لوحة تحكم الطبيب" : "Doctor Dashboard"}
          </h1>
          <p className="text-muted-foreground mt-2">
            {lang === "ar"
              ? "أدر جدول مواعيدك الأسبوعي وملفك الشخصي"
              : "Manage your weekly schedule and professional profile"}
          </p>
        </div>

        {/* Tab bar */}
        <div className="flex gap-1 p-1 bg-muted rounded-xl mb-6 w-fit">
          {tabs.map(t => {
            const Icon = t.icon;
            const active = tab === t.key;
            return (
              <button
                key={t.key}
                onClick={() => setTab(t.key)}
                className={[
                  "flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-medium transition-all",
                  active
                    ? "bg-background text-foreground shadow-sm"
                    : "text-muted-foreground hover:text-foreground",
                ].join(" ")}
              >
                <Icon className="h-4 w-4" />
                {lang === "ar" ? t.ar : t.en}
              </button>
            );
          })}
        </div>

        {tab === "availability"  && <AvailabilityManager lang={lang} />}
        {tab === "earnings"      && <EarningsPanel lang={lang} />}
        {tab === "credentials"   && <CredentialsPanel lang={lang} />}
        {tab === "register"      && <RegistrationForm />}
      </div>
    </Layout>
  );
}
