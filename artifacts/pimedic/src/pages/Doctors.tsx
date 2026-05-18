import { Layout } from "@/components/layout/Layout";
import { useI18n } from "@/lib/i18n";
import { useListDoctors, useListSpecialties } from "@workspace/api-client-react";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useState, useMemo } from "react";
import { Link } from "wouter";
import {
  Search,
  Star,
  Clock,
  Stethoscope,
  Award,
  X,
  SlidersHorizontal,
  Users,
  ShieldCheck,
  Globe,
} from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

type SortKey = "rating_desc" | "price_asc" | "price_desc" | "exp_desc";

const SORT_OPTIONS: { value: SortKey; en: string; ar: string }[] = [
  { value: "rating_desc", en: "Highest Rated",     ar: "الأعلى تقييمًا" },
  { value: "price_asc",   en: "Lowest Price",       ar: "الأقل سعرًا" },
  { value: "price_desc",  en: "Highest Price",      ar: "الأعلى سعرًا" },
  { value: "exp_desc",    en: "Most Experienced",   ar: "الأكثر خبرة" },
];

function sortDoctors<T extends { rating: number; piRatePerMinute: number; yearsExperience: number }>(
  doctors: T[],
  key: SortKey
): T[] {
  return [...doctors].sort((a, b) => {
    switch (key) {
      case "rating_desc": return b.rating - a.rating;
      case "price_asc":   return a.piRatePerMinute - b.piRatePerMinute;
      case "price_desc":  return b.piRatePerMinute - a.piRatePerMinute;
      case "exp_desc":    return b.yearsExperience - a.yearsExperience;
      default: return 0;
    }
  });
}

export default function Doctors() {
  const { t, lang, isRtl } = useI18n();
  const [search, setSearch]           = useState("");
  const [selectedSpec, setSelectedSpec] = useState<string | undefined>();
  const [sortKey, setSortKey]         = useState<SortKey>("rating_desc");
  const [availableOnly, setAvailableOnly] = useState(true);
  const [verifiedOnly, setVerifiedOnly] = useState(false);
  const [selectedLang, setSelectedLang] = useState<string | undefined>();

  const { data: allDoctors, isLoading: docsLoading } = useListDoctors({
    search: search || undefined,
    specialty: selectedSpec,
    available: availableOnly || undefined,
  });

  const { data: specialties } = useListSpecialties();

  const doctors = useMemo(() => {
    let filtered = allDoctors ?? [];
    if (verifiedOnly) filtered = filtered.filter(d => (d as any).isVerified);
    if (selectedLang) {
      filtered = filtered.filter(d => {
        const langs = ((d as any).languages ?? "") as string;
        return langs.toLowerCase().includes(selectedLang.toLowerCase());
      });
    }
    return sortDoctors(filtered, sortKey);
  }, [allDoctors, sortKey, verifiedOnly, selectedLang]);

  const clearSpec = () => setSelectedSpec(undefined);
  const clearSearch = () => setSearch("");
  const activeFilterCount = (selectedSpec ? 1 : 0) + (search ? 1 : 0) + (selectedLang ? 1 : 0);

  return (
    <Layout>
      <div className="container py-8 md:py-12">

        {/* Page header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold tracking-tight mb-1">
            {lang === "ar" ? "تصفح الأطباء" : t("nav.doctors")}
          </h1>
          <p className="text-muted-foreground">
            {lang === "ar"
              ? "ابحث عن الطبيب المناسب لك وابدأ الاستشارة فورًا"
              : "Find and book the right medical professional for you."}
          </p>
        </div>

        {/* ── Filter bar ────────────────────────────────────────────────── */}
        <div className="flex flex-col gap-4 mb-8">
          {/* Row 1: search + sort */}
          <div className="flex flex-col sm:flex-row gap-3">
            {/* Search */}
            <div className="relative flex-1 max-w-sm">
              <Search className={`absolute ${isRtl ? "right-3" : "left-3"} top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none`} />
              <Input
                placeholder={lang === "ar" ? "ابحث باسم الطبيب أو التخصص..." : "Search by name or specialty..."}
                className={`${isRtl ? "pr-9 pl-9" : "pl-9 pr-9"} h-10`}
                value={search}
                onChange={e => setSearch(e.target.value)}
                dir={isRtl ? "rtl" : "ltr"}
              />
              {search && (
                <button
                  onClick={clearSearch}
                  className={`absolute ${isRtl ? "left-3" : "right-3"} top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground`}
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>

            {/* Sort */}
            <div className="flex items-center gap-2">
              <SlidersHorizontal className="h-4 w-4 text-muted-foreground shrink-0" />
              <Select value={sortKey} onValueChange={v => setSortKey(v as SortKey)}>
                <SelectTrigger className="w-48 h-10">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {SORT_OPTIONS.map(o => (
                    <SelectItem key={o.value} value={o.value}>
                      {lang === "ar" ? o.ar : o.en}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Available-only toggle */}
            <button
              onClick={() => setAvailableOnly(p => !p)}
              className={[
                "flex items-center gap-2 h-10 px-4 rounded-lg border text-sm font-medium transition-all",
                availableOnly
                  ? "bg-emerald-50 border-emerald-300 text-emerald-700"
                  : "bg-background border-border text-muted-foreground hover:text-foreground",
              ].join(" ")}
            >
              <span className={`w-2 h-2 rounded-full ${availableOnly ? "bg-emerald-500 animate-pulse" : "bg-muted-foreground/40"}`} />
              {lang === "ar" ? "المتاح فقط" : "Available Only"}
            </button>

            {/* Verified-only toggle */}
            <button
              onClick={() => setVerifiedOnly(p => !p)}
              className={[
                "flex items-center gap-2 h-10 px-4 rounded-lg border text-sm font-medium transition-all",
                verifiedOnly
                  ? "bg-blue-50 border-blue-300 text-blue-700"
                  : "bg-background border-border text-muted-foreground hover:text-foreground",
              ].join(" ")}
            >
              <ShieldCheck className={`h-4 w-4 ${verifiedOnly ? "text-blue-500" : "text-muted-foreground/50"}`} />
              {lang === "ar" ? "الموثّقون فقط" : "Verified Only"}
            </button>

            {/* Language filter */}
            <div className="flex items-center gap-2">
              <Globe className="h-4 w-4 text-muted-foreground shrink-0" />
              <Select value={selectedLang ?? "__all__"} onValueChange={v => setSelectedLang(v === "__all__" ? undefined : v)}>
                <SelectTrigger className="w-40 h-10">
                  <SelectValue placeholder={lang === "ar" ? "اللغة" : "Language"} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="__all__">{lang === "ar" ? "جميع اللغات" : "All Languages"}</SelectItem>
                  {["Arabic", "English", "French", "Spanish", "German", "Turkish", "Urdu", "Hindi"].map(l => (
                    <SelectItem key={l} value={l}>{l}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Row 2: specialty chips */}
          <div className="flex flex-wrap gap-2 items-center">
            <Button
              size="sm"
              variant={!selectedSpec ? "default" : "outline"}
              onClick={clearSpec}
              className="rounded-full h-8 text-xs"
            >
              {lang === "ar" ? "الكل" : "All"}
            </Button>
            {specialties?.map(spec => (
              <Button
                key={spec.specialty}
                size="sm"
                variant={selectedSpec === spec.specialty ? "default" : "outline"}
                onClick={() => setSelectedSpec(spec.specialty)}
                className="rounded-full h-8 text-xs"
              >
                {lang === "ar" ? spec.specialtyAr : spec.specialty}
                <span className={`ml-1.5 text-[10px] rounded-full px-1.5 py-0.5 font-semibold ${selectedSpec === spec.specialty ? "bg-white/20 text-white" : "bg-muted text-muted-foreground"}`}>
                  {spec.count}
                </span>
              </Button>
            ))}
          </div>

          {/* Results count + active filters */}
          {!docsLoading && (
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Users className="h-4 w-4" />
                <span>
                  {doctors.length} {lang === "ar" ? "طبيب" : doctors.length === 1 ? "doctor" : "doctors"}
                </span>
              </div>
              {activeFilterCount > 0 && (
                <div className="flex items-center gap-2">
                  {search && (
                    <Badge variant="secondary" className="gap-1.5 cursor-pointer hover:bg-destructive/10 hover:text-destructive" onClick={clearSearch}>
                      <X className="h-3 w-3" />
                      {lang === "ar" ? `"${search}"` : `"${search}"`}
                    </Badge>
                  )}
                  {selectedSpec && (
                    <Badge variant="secondary" className="gap-1.5 cursor-pointer hover:bg-destructive/10 hover:text-destructive" onClick={clearSpec}>
                      <X className="h-3 w-3" />
                      {lang === "ar"
                        ? specialties?.find(s => s.specialty === selectedSpec)?.specialtyAr ?? selectedSpec
                        : selectedSpec}
                    </Badge>
                  )}
                  <button
                    onClick={() => { clearSearch(); clearSpec(); setAvailableOnly(true); setSortKey("rating_desc"); }}
                    className="text-xs text-muted-foreground hover:text-destructive underline"
                  >
                    {lang === "ar" ? "مسح الكل" : "Clear all"}
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        {/* ── Doctor grid ───────────────────────────────────────────────── */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {docsLoading
            ? Array.from({ length: 8 }).map((_, i) => (
                <Card key={i} className="overflow-hidden">
                  <CardContent className="p-6">
                    <Skeleton className="h-16 w-16 rounded-full mb-4" />
                    <Skeleton className="h-5 w-3/4 mb-2" />
                    <Skeleton className="h-4 w-1/2 mb-4" />
                    <Skeleton className="h-4 w-full" />
                  </CardContent>
                </Card>
              ))
            : doctors.length === 0
              ? (
                <div className="col-span-full flex flex-col items-center py-20 text-center text-muted-foreground gap-4">
                  <Search className="h-12 w-12 text-muted" />
                  <div>
                    <p className="text-lg font-medium text-foreground mb-1">
                      {lang === "ar" ? "لم يُعثر على أطباء" : "No doctors found"}
                    </p>
                    <p className="text-sm">
                      {lang === "ar"
                        ? "حاول تعديل معايير البحث أو إزالة الفلاتر"
                        : "Try adjusting your search or removing some filters."}
                    </p>
                  </div>
                  <Button variant="outline" onClick={() => { clearSearch(); clearSpec(); setAvailableOnly(false); }}>
                    {lang === "ar" ? "مسح الفلاتر" : "Clear Filters"}
                  </Button>
                </div>
              )
              : doctors.map(doc => (
                <Card key={doc.id} className="overflow-hidden flex flex-col hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 border-border/60 group">
                  <CardHeader className="pb-3">
                    <div className="flex items-start justify-between">
                      <div className="h-14 w-14 rounded-xl bg-primary/10 flex items-center justify-center text-primary text-xl font-bold shrink-0 border border-primary/20 group-hover:bg-primary/15 transition-colors">
                        {doc.avatarUrl
                          ? <img src={doc.avatarUrl} alt={doc.name} className="h-full w-full rounded-xl object-cover" />
                          : doc.name.charAt(0)}
                      </div>
                      <div className="flex flex-col items-end gap-1">
                        <div className="flex items-center gap-1 bg-amber-50 text-amber-600 border border-amber-200 px-2 py-0.5 rounded text-xs font-semibold">
                          <Star className="h-3 w-3 fill-amber-500 text-amber-500" />
                          {doc.rating.toFixed(1)}
                        </div>
                        {(doc as any).isVerified && (
                          <span className="flex items-center gap-1 text-[10px] text-blue-600 font-medium">
                            <ShieldCheck className="h-3 w-3" />
                            {lang === "ar" ? "موثّق" : "Verified"}
                          </span>
                        )}
                        {doc.isAvailable && (
                          <span className="flex items-center gap-1 text-[10px] text-emerald-600 font-medium">
                            <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse" />
                            {lang === "ar" ? "متاح" : "Available"}
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="mt-3">
                      <CardTitle className="text-base leading-tight line-clamp-1" title={lang === "ar" ? doc.nameAr : doc.name}>
                        {lang === "ar" ? doc.nameAr : doc.name}
                      </CardTitle>
                      <div className="text-sm text-primary font-medium flex items-center gap-1.5 mt-1">
                        <Stethoscope className="h-3.5 w-3.5 shrink-0" />
                        <span className="line-clamp-1">
                          {lang === "ar" ? doc.specialtyAr : doc.specialty}
                        </span>
                      </div>
                    </div>
                  </CardHeader>

                  <CardContent className="flex-1 pb-3 pt-0">
                    <div className="space-y-1.5 text-sm text-muted-foreground">
                      <div className="flex items-center justify-between">
                        <span className="flex items-center gap-1.5">
                          <Award className="h-3.5 w-3.5" />
                          {lang === "ar" ? "الخبرة" : "Experience"}
                        </span>
                        <span className="font-medium text-foreground">
                          {doc.yearsExperience} {lang === "ar" ? "سنة" : "yrs"}
                        </span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="flex items-center gap-1.5">
                          <span className="font-serif italic font-bold text-foreground">π</span>
                          {lang === "ar" ? "السعر" : "Rate"}
                        </span>
                        <span className="font-medium text-foreground">
                          {doc.piRatePerMinute} / {lang === "ar" ? "د" : "min"}
                        </span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="flex items-center gap-1.5">
                          <Star className="h-3.5 w-3.5" />
                          {lang === "ar" ? "التقييمات" : "Reviews"}
                        </span>
                        <span className="font-medium text-foreground">{doc.reviewCount}</span>
                      </div>
                    </div>
                  </CardContent>

                  <CardFooter className="pt-0 pb-4 px-6">
                    <Link href={`/doctors/${doc.id}`} className="w-full">
                      <Button className="w-full h-9 text-sm" variant="outline">
                        {t("action.view_profile")}
                      </Button>
                    </Link>
                  </CardFooter>
                </Card>
              ))
          }
        </div>
      </div>
    </Layout>
  );
}
