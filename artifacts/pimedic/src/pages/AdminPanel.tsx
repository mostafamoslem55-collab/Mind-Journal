import { Layout } from "@/components/layout/Layout";
import { useI18n } from "@/lib/i18n";
import { useState, useEffect, useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import {
  ShieldCheck, ShieldOff, Users, Stethoscope, CalendarDays,
  BarChart3, Lock, CheckCircle2, XCircle, Star, MessageSquarePlus, Bug, Lightbulb, Sparkles,
  FileCheck, Download, TrendingUp,
} from "lucide-react";
import { format, subWeeks, startOfWeek } from "date-fns";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, LineChart, Line } from "recharts";

const ADMIN_PASSWORD = "pimedic-admin";

interface AdminStats {
  totalDoctors: number; verifiedDoctors: number; totalPatients: number;
  totalBookings: number; completedBookings: number; paidBookings: number; totalReviews: number;
}
interface AdminDoctor {
  id: number; name: string; nameAr: string; specialty: string; specialtyAr: string;
  isVerified: boolean; isAvailable: boolean; rating: number; reviewCount: number; yearsExperience: number;
}
interface AdminBooking {
  id: number; doctorName: string | null; patientName: string | null; sessionDate: string;
  durationMinutes: number; sessionType: string; status: string; totalPi: number; isPaid: boolean;
}
interface FeedbackItem {
  id: number; category: string; message: string; createdAt: string;
}
interface CredentialItem {
  id: number; doctorId: number; documentType: string; documentName: string;
  documentUrl: string; status: string; reviewNotes: string | null; submittedAt: string;
}

async function apiFetch(path: string, opts?: RequestInit) {
  const r = await fetch(`/api${path}`, {
    headers: { "Content-Type": "application/json" },
    ...opts,
  });
  return r.json();
}

function StatCard({ icon: Icon, label, value, sub, color }: { icon: React.ElementType; label: string; value: number | string; sub?: string; color: string }) {
  return (
    <Card>
      <CardContent className="p-5 flex items-center gap-4">
        <div className={`p-3 rounded-xl ${color}`}>
          <Icon className="h-5 w-5" />
        </div>
        <div>
          <div className="text-2xl font-bold">{value}</div>
          <div className="text-sm text-muted-foreground">{label}</div>
          {sub && <div className="text-xs text-primary mt-0.5">{sub}</div>}
        </div>
      </CardContent>
    </Card>
  );
}

const DOC_TYPE_LABELS: Record<string, string> = {
  medical_license: "Medical License", specialty_cert: "Specialty Cert",
  board_cert: "Board Cert", identity: "Gov. ID", other: "Other",
};

export default function AdminPanel() {
  const { lang } = useI18n();
  const { toast } = useToast();
  const [authed, setAuthed] = useState(false);
  const [pw, setPw] = useState("");
  const [tab, setTab] = useState<"stats" | "doctors" | "bookings" | "credentials" | "feedback">("stats");
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [doctors, setDoctors] = useState<AdminDoctor[]>([]);
  const [bookings, setBookings] = useState<AdminBooking[]>([]);
  const [feedback, setFeedback] = useState<FeedbackItem[]>([]);
  const [credentials, setCredentials] = useState<CredentialItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [reviewingId, setReviewingId] = useState<number | null>(null);
  const [reviewNote, setReviewNote] = useState("");

  useEffect(() => {
    if (!authed) return;
    setLoading(true);
    Promise.all([
      apiFetch("/admin/stats"),
      apiFetch("/admin/doctors"),
      apiFetch("/admin/bookings"),
      apiFetch("/feedback"),
      apiFetch("/admin/credentials"),
    ]).then(([s, d, b, f, c]) => {
      setStats(s);
      setDoctors(d);
      setBookings(b);
      setFeedback(f);
      setCredentials(Array.isArray(c) ? c : []);
    }).finally(() => setLoading(false));
  }, [authed]);

  // Compute weekly booking data from bookings list
  const weeklyData = useMemo(() => {
    const weeks: { week: string; bookings: number; pi: number }[] = [];
    for (let i = 7; i >= 0; i--) {
      const weekStart = startOfWeek(subWeeks(new Date(), i));
      const weekEnd = subWeeks(new Date(), i - 1);
      const label = format(weekStart, "MMM d");
      const wkBookings = bookings.filter(b => {
        const d = new Date(b.sessionDate);
        return d >= weekStart && d < weekEnd;
      });
      weeks.push({
        week: label,
        bookings: wkBookings.length,
        pi: wkBookings.reduce((s, b) => s + b.totalPi, 0),
      });
    }
    return weeks;
  }, [bookings]);

  const pendingCredentials = credentials.filter(c => c.status === "pending");

  const toggleVerify = async (doc: AdminDoctor) => {
    const updated = await apiFetch(`/admin/doctors/${doc.id}/verify`, {
      method: "PATCH",
      body: JSON.stringify({ isVerified: !doc.isVerified }),
    });
    setDoctors(prev => prev.map(d => d.id === doc.id ? { ...d, isVerified: updated.isVerified } : d));
    toast({ title: updated.isVerified ? "Doctor verified" : "Verification removed" });
  };

  const reviewCredential = async (credId: number, status: "approved" | "rejected") => {
    const updated = await apiFetch(`/admin/credentials/${credId}`, {
      method: "PATCH",
      body: JSON.stringify({ status, reviewNotes: reviewNote || null }),
    });
    setCredentials(prev => prev.map(c => c.id === credId ? { ...c, ...updated } : c));
    setReviewingId(null);
    setReviewNote("");
    toast({ title: status === "approved" ? "Credential approved" : "Credential rejected" });
  };

  if (!authed) {
    return (
      <Layout>
        <div className="flex items-center justify-center min-h-[60vh]">
          <Card className="w-full max-w-sm">
            <CardHeader className="text-center pb-2">
              <div className="mx-auto p-3 bg-primary/10 rounded-xl w-fit mb-2">
                <Lock className="h-6 w-6 text-primary" />
              </div>
              <CardTitle>{lang === "ar" ? "لوحة الإدارة" : "Admin Panel"}</CardTitle>
              <p className="text-sm text-muted-foreground">
                {lang === "ar" ? "أدخل كلمة المرور للمتابعة" : "Enter the admin password to continue"}
              </p>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-1.5">
                <Label>{lang === "ar" ? "كلمة المرور" : "Password"}</Label>
                <Input
                  type="password"
                  value={pw}
                  onChange={e => setPw(e.target.value)}
                  onKeyDown={e => { if (e.key === "Enter") { if (pw === ADMIN_PASSWORD) setAuthed(true); else toast({ title: "Wrong password", variant: "destructive" }); } }}
                  placeholder="••••••••••••"
                />
              </div>
              <Button className="w-full" onClick={() => {
                if (pw === ADMIN_PASSWORD) setAuthed(true);
                else toast({ title: lang === "ar" ? "كلمة مرور خاطئة" : "Wrong password", variant: "destructive" });
              }}>
                {lang === "ar" ? "دخول" : "Sign In"}
              </Button>
            </CardContent>
          </Card>
        </div>
      </Layout>
    );
  }

  const tabs = [
    { key: "stats"       as const, icon: BarChart3,         en: "Overview",     ar: "نظرة عامة" },
    { key: "doctors"     as const, icon: Stethoscope,       en: "Doctors",      ar: "الأطباء" },
    { key: "bookings"    as const, icon: CalendarDays,      en: "Bookings",     ar: "الحجوزات" },
    { key: "credentials" as const, icon: FileCheck,         en: "Credentials",  ar: "الوثائق", badge: pendingCredentials.length },
    { key: "feedback"    as const, icon: MessageSquarePlus, en: "Feedback",     ar: "الملاحظات", badge: feedback.length },
  ];

  return (
    <Layout>
      <div className="container py-10 max-w-6xl">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold">{lang === "ar" ? "لوحة الإدارة" : "Admin Panel"}</h1>
            <p className="text-muted-foreground mt-1">{lang === "ar" ? "إدارة شاملة للمنصة" : "Platform management console"}</p>
          </div>
          <Badge variant="outline" className="text-emerald-700 border-emerald-300 bg-emerald-50 gap-1">
            <CheckCircle2 className="h-3.5 w-3.5" />
            {lang === "ar" ? "متصل" : "Connected"}
          </Badge>
        </div>

        {/* Tab bar */}
        <div className="flex gap-1 p-1 bg-muted rounded-xl mb-8 w-fit flex-wrap">
          {tabs.map(t => {
            const Icon = t.icon;
            const active = tab === t.key;
            return (
              <button key={t.key} onClick={() => setTab(t.key)}
                className={["flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium transition-all",
                  active ? "bg-background text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"].join(" ")}>
                <Icon className="h-4 w-4" />
                {lang === "ar" ? t.ar : t.en}
                {"badge" in t && (t.badge ?? 0) > 0 && (
                  <span className="ml-1 px-1.5 py-0.5 text-[10px] font-bold bg-primary text-primary-foreground rounded-full leading-none">
                    {t.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {loading && <div className="text-muted-foreground py-12 text-center">{lang === "ar" ? "جارٍ التحميل..." : "Loading..."}</div>}

        {/* ── Stats ── */}
        {tab === "stats" && stats && !loading && (
          <div className="space-y-6">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <StatCard icon={Stethoscope} label={lang === "ar" ? "إجمالي الأطباء" : "Total Doctors"} value={stats.totalDoctors} sub={`${stats.verifiedDoctors} verified`} color="bg-blue-50 text-blue-600" />
              <StatCard icon={Users} label={lang === "ar" ? "المرضى" : "Patients"} value={stats.totalPatients} color="bg-teal-50 text-teal-600" />
              <StatCard icon={CalendarDays} label={lang === "ar" ? "الحجوزات" : "Bookings"} value={stats.totalBookings} sub={`${stats.paidBookings} paid`} color="bg-violet-50 text-violet-600" />
              <StatCard icon={Star} label={lang === "ar" ? "التقييمات" : "Reviews"} value={stats.totalReviews} color="bg-amber-50 text-amber-600" />
            </div>

            {/* Conversion metrics */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {[
                {
                  label: lang === "ar" ? "معدل الإكمال" : "Completion Rate",
                  value: stats.totalBookings > 0 ? `${Math.round((stats.completedBookings / stats.totalBookings) * 100)}%` : "—",
                  color: "text-emerald-600",
                },
                {
                  label: lang === "ar" ? "معدل الدفع" : "Payment Rate",
                  value: stats.totalBookings > 0 ? `${Math.round((stats.paidBookings / stats.totalBookings) * 100)}%` : "—",
                  color: "text-blue-600",
                },
                {
                  label: lang === "ar" ? "أطباء موثّقون" : "Verified Doctors",
                  value: stats.verifiedDoctors,
                  color: "text-violet-600",
                },
                {
                  label: lang === "ar" ? "جلسات مكتملة" : "Completed Sessions",
                  value: stats.completedBookings,
                  color: "text-teal-600",
                },
              ].map(m => (
                <Card key={m.label} className="border-dashed">
                  <CardContent className="p-4 text-center">
                    <div className={`text-3xl font-bold ${m.color}`}>{m.value}</div>
                    <div className="text-xs text-muted-foreground mt-1">{m.label}</div>
                  </CardContent>
                </Card>
              ))}
            </div>

            {/* Weekly bookings chart */}
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-base flex items-center gap-2">
                  <TrendingUp className="h-4 w-4 text-primary" />
                  {lang === "ar" ? "الحجوزات الأسبوعية (آخر 8 أسابيع)" : "Weekly Bookings (last 8 weeks)"}
                </CardTitle>
              </CardHeader>
              <CardContent>
                {weeklyData.every(w => w.bookings === 0) ? (
                  <div className="py-12 text-center text-sm text-muted-foreground">
                    {lang === "ar" ? "لا توجد بيانات حجز بعد." : "No booking data yet."}
                  </div>
                ) : (
                  <ResponsiveContainer width="100%" height={220}>
                    <BarChart data={weeklyData} margin={{ top: 4, right: 4, left: 0, bottom: 4 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                      <XAxis dataKey="week" tick={{ fontSize: 11 }} />
                      <YAxis tick={{ fontSize: 11 }} width={32} allowDecimals={false} />
                      <Tooltip
                        formatter={(v: number, name: string) => [
                          name === "pi" ? `π${v.toFixed(1)}` : v,
                          name === "pi" ? (lang === "ar" ? "Pi المحصّل" : "Pi Collected") : (lang === "ar" ? "الحجوزات" : "Bookings"),
                        ]}
                      />
                      <Bar dataKey="bookings" fill="var(--primary)" radius={[4, 4, 0, 0]} name="bookings" />
                    </BarChart>
                  </ResponsiveContainer>
                )}
              </CardContent>
            </Card>

            {/* Pi revenue chart */}
            {weeklyData.some(w => w.pi > 0) && (
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-base flex items-center gap-2">
                    <BarChart3 className="h-4 w-4 text-violet-600" />
                    {lang === "ar" ? "إيرادات Pi الأسبوعية" : "Weekly Pi Revenue"}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={180}>
                    <LineChart data={weeklyData} margin={{ top: 4, right: 4, left: 0, bottom: 4 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                      <XAxis dataKey="week" tick={{ fontSize: 11 }} />
                      <YAxis tick={{ fontSize: 11 }} width={40} />
                      <Tooltip formatter={(v: number) => [`π${v.toFixed(1)}`, "Pi"]} />
                      <Line type="monotone" dataKey="pi" stroke="#7c3aed" strokeWidth={2} dot={{ r: 3 }} />
                    </LineChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            )}
          </div>
        )}

        {/* ── Doctors ── */}
        {tab === "doctors" && !loading && (
          <div className="space-y-3">
            <p className="text-sm text-muted-foreground mb-4">{lang === "ar" ? `${doctors.length} طبيب مسجل` : `${doctors.length} registered doctors`}</p>
            {doctors.map(doc => (
              <Card key={doc.id} className="hover:shadow-sm transition-shadow">
                <CardContent className="p-4 flex items-center gap-4">
                  <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold shrink-0">
                    {doc.name.charAt(0)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-semibold truncate">{lang === "ar" ? doc.nameAr : doc.name}</span>
                      {doc.isVerified && (
                        <Badge className="bg-emerald-100 text-emerald-800 border-emerald-200 gap-1 text-xs">
                          <ShieldCheck className="h-3 w-3" />
                          {lang === "ar" ? "موثّق" : "Verified"}
                        </Badge>
                      )}
                      {!doc.isAvailable && (
                        <Badge variant="secondary" className="text-xs">{lang === "ar" ? "غير متاح" : "Unavailable"}</Badge>
                      )}
                    </div>
                    <div className="text-sm text-muted-foreground flex gap-3 flex-wrap mt-0.5">
                      <span>{lang === "ar" ? doc.specialtyAr : doc.specialty}</span>
                      <span className="flex items-center gap-1"><Star className="h-3 w-3 text-amber-500 fill-amber-500" />{doc.rating.toFixed(1)} ({doc.reviewCount})</span>
                      <span>{doc.yearsExperience} yrs exp</span>
                    </div>
                  </div>
                  <Button
                    size="sm"
                    variant={doc.isVerified ? "outline" : "default"}
                    className={doc.isVerified ? "border-rose-300 text-rose-700 hover:bg-rose-50" : "bg-emerald-600 hover:bg-emerald-700"}
                    onClick={() => toggleVerify(doc)}
                  >
                    {doc.isVerified
                      ? <><ShieldOff className="h-3.5 w-3.5 mr-1" />{lang === "ar" ? "إلغاء التوثيق" : "Unverify"}</>
                      : <><ShieldCheck className="h-3.5 w-3.5 mr-1" />{lang === "ar" ? "توثيق" : "Verify"}</>}
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {/* ── Bookings ── */}
        {tab === "bookings" && !loading && (
          <div className="space-y-3">
            <p className="text-sm text-muted-foreground mb-4">{lang === "ar" ? `${bookings.length} حجز` : `${bookings.length} bookings (latest 100)`}</p>
            <div className="overflow-x-auto rounded-xl border">
              <table className="w-full text-sm">
                <thead className="bg-muted/50">
                  <tr>
                    {["#", lang === "ar" ? "الطبيب" : "Doctor", lang === "ar" ? "المريض" : "Patient", lang === "ar" ? "التاريخ" : "Date", lang === "ar" ? "المدة" : "Dur.", "Pi", lang === "ar" ? "الحالة" : "Status"].map(h => (
                      <th key={h} className="text-left px-4 py-3 font-medium text-muted-foreground">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {bookings.map((b, i) => (
                    <tr key={b.id} className={i % 2 === 0 ? "bg-background" : "bg-muted/20"}>
                      <td className="px-4 py-3 text-muted-foreground">#{b.id}</td>
                      <td className="px-4 py-3 font-medium">{b.doctorName ?? "—"}</td>
                      <td className="px-4 py-3">{b.patientName ?? "—"}</td>
                      <td className="px-4 py-3 text-muted-foreground">{format(new Date(b.sessionDate), "MMM d, yyyy")}</td>
                      <td className="px-4 py-3">{b.durationMinutes}m</td>
                      <td className="px-4 py-3 font-medium">π{b.totalPi}</td>
                      <td className="px-4 py-3">
                        <Badge variant={b.isPaid ? "default" : "secondary"} className={b.status === "completed" ? "bg-emerald-100 text-emerald-800 border-emerald-200" : ""}>
                          {b.status}
                        </Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ── Credentials ── */}
        {tab === "credentials" && !loading && (
          <div className="space-y-4">
            <div className="flex items-center justify-between mb-2">
              <p className="text-sm text-muted-foreground">
                {lang === "ar"
                  ? `${credentials.length} وثيقة · ${pendingCredentials.length} قيد المراجعة`
                  : `${credentials.length} documents · ${pendingCredentials.length} pending review`}
              </p>
            </div>
            {credentials.length === 0 && (
              <div className="flex flex-col items-center py-20 text-center text-muted-foreground bg-muted/20 rounded-2xl border border-dashed">
                <FileCheck className="h-12 w-12 mb-3 text-muted" />
                <p className="font-medium text-foreground">{lang === "ar" ? "لا وثائق بعد" : "No credentials submitted yet"}</p>
              </div>
            )}
            {credentials.map(cred => {
              const isReviewing = reviewingId === cred.id;
              const statusCls = { pending: "bg-amber-100 text-amber-800 border-amber-200", approved: "bg-emerald-100 text-emerald-800 border-emerald-200", rejected: "bg-rose-100 text-rose-800 border-rose-200" }[cred.status] ?? "";
              return (
                <Card key={cred.id} className={`hover:shadow-sm transition-shadow ${cred.status === "pending" ? "border-amber-200" : ""}`}>
                  <CardContent className="p-5">
                    <div className="flex items-start gap-4">
                      <div className="p-2.5 bg-muted rounded-xl shrink-0">
                        <FileCheck className="h-4 w-4 text-muted-foreground" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap mb-1">
                          <span className="font-semibold text-sm">{cred.documentName}</span>
                          <Badge variant="outline" className={`text-xs ${statusCls}`}>{cred.status}</Badge>
                        </div>
                        <div className="text-xs text-muted-foreground mb-1">
                          {DOC_TYPE_LABELS[cred.documentType] ?? cred.documentType} · Doctor #{cred.doctorId} · {format(new Date(cred.submittedAt), "MMM d, yyyy")}
                        </div>
                        {cred.reviewNotes && (
                          <div className="text-xs text-rose-700 bg-rose-50 border border-rose-200 rounded px-2 py-1 mt-1">
                            {cred.reviewNotes}
                          </div>
                        )}
                      </div>
                      <div className="flex gap-2 shrink-0">
                        <a href={cred.documentUrl} target="_blank" rel="noopener noreferrer">
                          <Button variant="ghost" size="sm" className="h-8 text-xs gap-1">
                            <Download className="h-3 w-3" /> View
                          </Button>
                        </a>
                        {cred.status === "pending" && !isReviewing && (
                          <Button size="sm" className="h-8 text-xs" onClick={() => setReviewingId(cred.id)}>
                            Review
                          </Button>
                        )}
                      </div>
                    </div>
                    {isReviewing && (
                      <div className="mt-4 pt-4 border-t space-y-3">
                        <div className="space-y-1.5">
                          <Label className="text-xs">Review Notes (optional)</Label>
                          <input
                            className="w-full text-sm border rounded-md px-3 py-2 bg-background"
                            placeholder="Reason for rejection or additional info..."
                            value={reviewNote}
                            onChange={e => setReviewNote(e.target.value)}
                          />
                        </div>
                        <div className="flex gap-2">
                          <Button size="sm" className="bg-emerald-600 hover:bg-emerald-700 gap-1.5" onClick={() => reviewCredential(cred.id, "approved")}>
                            <CheckCircle2 className="h-3.5 w-3.5" /> Approve
                          </Button>
                          <Button size="sm" variant="outline" className="border-rose-300 text-rose-700 hover:bg-rose-50 gap-1.5" onClick={() => reviewCredential(cred.id, "rejected")}>
                            <XCircle className="h-3.5 w-3.5" /> Reject
                          </Button>
                          <Button size="sm" variant="ghost" onClick={() => { setReviewingId(null); setReviewNote(""); }}>
                            Cancel
                          </Button>
                        </div>
                      </div>
                    )}
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}

        {/* ── Feedback ── */}
        {tab === "feedback" && !loading && (
          <div className="space-y-4">
            <div className="flex items-center justify-between mb-2">
              <p className="text-sm text-muted-foreground">
                {lang === "ar" ? `${feedback.length} ملاحظة` : `${feedback.length} submissions`}
              </p>
            </div>
            {feedback.length === 0 && (
              <div className="flex flex-col items-center py-20 text-center text-muted-foreground bg-muted/20 rounded-2xl border border-dashed">
                <MessageSquarePlus className="h-12 w-12 mb-3 text-muted" />
                <p className="font-medium text-foreground">{lang === "ar" ? "لا توجد ملاحظات بعد" : "No feedback yet"}</p>
              </div>
            )}
            {feedback.map(item => {
              const catMap: Record<string, { en: string; ar: string; Icon: React.ElementType; color: string }> = {
                suggestion:      { en: "Suggestion",      ar: "اقتراح",       Icon: Lightbulb,  color: "bg-amber-50 text-amber-700 border-amber-200" },
                bug:             { en: "Bug Report",      ar: "إبلاغ عن خطأ", Icon: Bug,        color: "bg-rose-50 text-rose-700 border-rose-200" },
                feature_request: { en: "Feature Request", ar: "طلب ميزة",     Icon: Sparkles,   color: "bg-violet-50 text-violet-700 border-violet-200" },
              };
              const cat = catMap[item.category] ?? { en: item.category, ar: item.category, Icon: MessageSquarePlus, color: "bg-muted text-muted-foreground border-border" };
              const CatIcon = cat.Icon;
              return (
                <Card key={item.id} className="hover:shadow-sm transition-shadow">
                  <CardContent className="p-4 flex gap-4">
                    <div className={`mt-0.5 p-2 rounded-xl border shrink-0 ${cat.color}`}>
                      <CatIcon className="h-4 w-4" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap mb-1">
                        <Badge variant="outline" className={`text-xs ${cat.color}`}>
                          {lang === "ar" ? cat.ar : cat.en}
                        </Badge>
                        <span className="text-xs text-muted-foreground">
                          {format(new Date(item.createdAt), "MMM d, yyyy · HH:mm")}
                        </span>
                        <span className="text-xs text-muted-foreground ml-auto">#{item.id}</span>
                      </div>
                      <p className="text-sm text-foreground leading-relaxed whitespace-pre-wrap">{item.message}</p>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </div>
    </Layout>
  );
}
