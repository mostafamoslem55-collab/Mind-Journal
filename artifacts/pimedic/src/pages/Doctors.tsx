import { Layout } from "@/components/layout/Layout";
import { useI18n } from "@/lib/i18n";
import { useListDoctors, useListSpecialties } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useState } from "react";
import { Link } from "wouter";
import { Search, Star, Clock, Stethoscope } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

export default function Doctors() {
  const { t, lang, isRtl } = useI18n();
  const [search, setSearch] = useState("");
  const [selectedSpec, setSelectedSpec] = useState<string | undefined>();

  const { data: doctors, isLoading: docsLoading } = useListDoctors({
    search: search || undefined,
    specialty: selectedSpec,
    available: true
  });

  const { data: specialties, isLoading: specsLoading } = useListSpecialties();

  return (
    <Layout>
      <div className="container py-8 md:py-12">
        <div className="flex flex-col gap-6 md:gap-8">
          <div>
            <h1 className="text-3xl font-bold tracking-tight mb-2">{t("nav.doctors")}</h1>
            <p className="text-muted-foreground">Find and book the right medical professional for you.</p>
          </div>

          <div className="flex flex-col md:flex-row gap-4">
            <div className="relative flex-1 max-w-md">
              <Search className={`absolute ${isRtl ? 'right-3' : 'left-3'} top-3 h-4 w-4 text-muted-foreground`} />
              <Input
                placeholder={t("action.search")}
                className={isRtl ? "pr-9" : "pl-9"}
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            
            <div className="flex flex-wrap gap-2">
              <Button
                variant={!selectedSpec ? "default" : "outline"}
                onClick={() => setSelectedSpec(undefined)}
                className="rounded-full"
              >
                All
              </Button>
              {specialties?.map((spec) => (
                <Button
                  key={spec.specialty}
                  variant={selectedSpec === spec.specialty ? "default" : "outline"}
                  onClick={() => setSelectedSpec(spec.specialty)}
                  className="rounded-full"
                >
                  {lang === 'ar' ? spec.specialtyAr : spec.specialty}
                </Button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {docsLoading ? (
              Array.from({ length: 8 }).map((_, i) => (
                <Card key={i} className="overflow-hidden">
                  <CardContent className="p-6">
                    <Skeleton className="h-16 w-16 rounded-full mb-4" />
                    <Skeleton className="h-6 w-3/4 mb-2" />
                    <Skeleton className="h-4 w-1/2" />
                  </CardContent>
                </Card>
              ))
            ) : doctors?.length === 0 ? (
              <div className="col-span-full py-12 text-center text-muted-foreground">
                No doctors found matching your criteria.
              </div>
            ) : (
              doctors?.map((doc) => (
                <Card key={doc.id} className="overflow-hidden flex flex-col hover:shadow-md transition-shadow">
                  <CardHeader className="pb-4">
                    <div className="flex items-start justify-between">
                      <div className="h-14 w-14 rounded-full bg-primary/10 flex items-center justify-center text-primary text-xl font-bold shrink-0">
                        {doc.avatarUrl ? (
                          <img src={doc.avatarUrl} alt={doc.name} className="h-full w-full rounded-full object-cover" />
                        ) : (
                          doc.name.charAt(0)
                        )}
                      </div>
                      <div className="flex items-center gap-1 bg-amber-50 text-amber-600 px-2 py-1 rounded text-xs font-medium">
                        <Star className="h-3 w-3 fill-amber-500 text-amber-500" />
                        {doc.rating.toFixed(1)}
                      </div>
                    </div>
                    <CardTitle className="text-xl mt-4 line-clamp-1" title={lang === 'ar' ? doc.nameAr : doc.name}>
                      {lang === 'ar' ? doc.nameAr : doc.name}
                    </CardTitle>
                    <div className="text-sm text-primary font-medium flex items-center gap-1.5 mt-1">
                      <Stethoscope className="h-3.5 w-3.5" />
                      {lang === 'ar' ? doc.specialtyAr : doc.specialty}
                    </div>
                  </CardHeader>
                  <CardContent className="flex-1 pb-4">
                    <div className="flex flex-col gap-2 text-sm text-muted-foreground">
                      <div className="flex items-center justify-between">
                        <span className="flex items-center gap-1.5">
                          <Clock className="h-4 w-4" />
                          {t("term.experience")}
                        </span>
                        <span className="font-medium text-foreground">{doc.yearsExperience} yrs</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="flex items-center gap-1.5">
                          <span className="font-serif italic font-bold">π</span>
                          {t("term.rate")}
                        </span>
                        <span className="font-medium text-foreground">{doc.piRatePerMinute} / min</span>
                      </div>
                    </div>
                  </CardContent>
                  <CardFooter className="pt-0">
                    <Link href={`/doctors/${doc.id}`} className="w-full">
                      <Button className="w-full" variant="outline">
                        {t("action.view_profile")}
                      </Button>
                    </Link>
                  </CardFooter>
                </Card>
              ))
            )}
          </div>
        </div>
      </div>
    </Layout>
  );
}
