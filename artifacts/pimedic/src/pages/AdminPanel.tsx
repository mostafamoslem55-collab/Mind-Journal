import { Layout } from "@/components/layout/Layout";
import { useI18n } from "@/lib/i18n";
import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import {
  ShieldCheck, ShieldOff, Users, Stethoscope, CalendarDays,
  BarChart3, Lock, CheckCircle2, XCircle, Star, MessageSquarePlus, Bug, Lightbulb, Sparkles
} from "lucide-react";
import { format } from "date-fns";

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

export default function AdminPanel() {
  const { lang } = useI18n();
  const { toast } = useToast();
  const [authed, setAuthed] = useState(false);
  const [pw, setPw] = useState("");
  const [tab, setTab] = useState<"stats" | "doctors" | "bookings" | "feedback">("stats");
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [doctors, setDoctors] = useState<AdminDoctor[]>([]);
  const [bookings, setBookings] = useState<AdminBooking[]>([]);
  const [feedback, setFeedback] = useState<FeedbackItem[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!authed) return;
    setLoading(true);
    Promise.all([
      apiFetch("/admin/stats"),
      apiFetch("/admin/doctors"),
      apiFetch("/admin/bookings"),
      apiFetch("/feedback"),
    ]).then(([s, d, b, f]) => {
      setStats(s);
      setDoctors(d);
      setBookings(b);
      setFeedback(f);
    }).finally(() => setLoading(false));
  }, [authed]);

  const toggleVerify = async (doc: AdminDoctor) => {
    const updated = await apiFetch(`/admin/doctors/${doc.id}/verify`, {
      method: "PATCH",
      body: JSON.stringify({ isVerified: !doc.isVerified }),
    });
    setDoctors(prev => prev.map(d => d.id === doc.id ? { ...d, isVerified: updated.isVerified } : d));
    toast({ title: updated.isVerified ? "Doctor verified" : "Verification removed" });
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
    { key: "stats"    as const, icon: BarChart3,         en: "Overview",  ar: "نظرة عامة" },
    { key: "doctors"  as const, icon: Stethoscope,       en: "Doctors",   ar: "الأطباء" },
    { key: "bookings" as const, icon: CalendarDays,      en: "Bookings",  ar: "الحجوزات" },
    { key: "feedback" as const, icon: MessageSquarePlus, en: "Feedback",  ar: "الملاحظات", badge: feedback.length },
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
        <div className="flex gap-1 p-1 bg-muted rounded-xl mb-8 w-fit">
          {tabs.map(t => {
            const Icon = t.icon;
            const active = tab === t.key;
            return (
              <button key={t.key} onClick={() => setTab(t.key)}
                className={["flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-medium transition-all",
                  active ? "bg-background text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"].join(" ")}>
                <Icon className="h-4 w-4" />
                {lang === "ar" ? t.ar : t.en}
                {"badge" in t && t.badge > 0 && (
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
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              <Card className="border-dashed"><CardContent className="p-5 text-center"><div className="text-3xl font-bold text-emerald-600">{stats.verifiedDoctors}</div><div className="text-sm text-muted-foreground mt-1">{lang === "ar" ? "أطباء موثّقون" : "Verified Doctors"}</div></CardContent></Card>
              <Card className="border-dashed"><CardContent className="p-5 text-center"><div className="text-3xl font-bold text-blue-600">{stats.completedBookings}</div><div className="text-sm text-muted-foreground mt-1">{lang === "ar" ? "جلسات مكتملة" : "Completed Sessions"}</div></CardContent></Card>
              <Card className="border-dashed"><CardContent className="p-5 text-center"><div className="text-3xl font-bold text-violet-600">{stats.paidBookings}</div><div className="text-sm text-muted-foreground mt-1">{lang === "ar" ? "مدفوعات" : "Paid Bookings"}</div></CardContent></Card>
            </div>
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
                <p className="text-sm mt-1">{lang === "ar" ? "ستظهر هنا بمجرد إرسال المستخدمين ملاحظاتهم" : "Submissions will appear here once users send feedback"}</p>
              </div>
            )}
            {feedback.map(item => {
              const catMap: Record<string, { en: string; ar: string; Icon: React.ElementType; color: string }> = {
                suggestion:      { en: "Suggestion",      ar: "اقتراح",          Icon: Lightbulb,  color: "bg-amber-50 text-amber-700 border-amber-200" },
                bug:             { en: "Bug Report",      ar: "إبلاغ عن خطأ",    Icon: Bug,        color: "bg-rose-50 text-rose-700 border-rose-200" },
                feature_request: { en: "Feature Request", ar: "طلب ميزة",        Icon: Sparkles,   color: "bg-violet-50 text-violet-700 border-violet-200" },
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
