import { Layout } from "@/components/layout/Layout";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useCreateDoctor } from "@workspace/api-client-react";
import { useToast } from "@/hooks/use-toast";
import { Stethoscope } from "lucide-react";

const doctorSchema = z.object({
  name: z.string().min(2, "Required"),
  nameAr: z.string().min(2, "Required"),
  specialty: z.string().min(2, "Required"),
  specialtyAr: z.string().min(2, "Required"),
  piRatePerMinute: z.coerce.number().min(1, "Must be > 0"),
  yearsExperience: z.coerce.number().min(0),
  bio: z.string().min(10, "Required"),
  bioAr: z.string().min(10, "Required"),
});

type DoctorFormVals = z.infer<typeof doctorSchema>;

export default function DoctorDashboard() {
  const { toast } = useToast();
  const createDoctor = useCreateDoctor();

  const form = useForm<DoctorFormVals>({
    resolver: zodResolver(doctorSchema),
    defaultValues: {
      name: "",
      nameAr: "",
      specialty: "",
      specialtyAr: "",
      piRatePerMinute: 5,
      yearsExperience: 5,
      bio: "",
      bioAr: ""
    }
  });

  const onSubmit = (data: DoctorFormVals) => {
    createDoctor.mutate({ data }, {
      onSuccess: () => {
        toast({ title: "Profile Created", description: "You are now listed in the directory." });
        form.reset();
      },
      onError: () => {
        toast({ title: "Error", description: "Failed to create profile.", variant: "destructive" });
      }
    });
  };

  return (
    <Layout>
      <div className="container py-10 max-w-3xl">
        <div className="mb-8">
          <div className="inline-flex items-center justify-center p-3 bg-primary/10 text-primary rounded-xl mb-4">
            <Stethoscope className="h-6 w-6" />
          </div>
          <h1 className="text-3xl font-bold tracking-tight">Provider Registration</h1>
          <p className="text-muted-foreground mt-2">Join PiMedic and start consulting patients globally.</p>
        </div>

        <Card className="border-border/60 shadow-sm">
          <CardHeader className="bg-muted/20 border-b pb-4">
            <CardTitle>Professional Profile</CardTitle>
            <CardDescription>Bilingual information helps patients find you</CardDescription>
          </CardHeader>
          <CardContent className="pt-6">
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
                
                <div className="grid md:grid-cols-2 gap-6">
                  <div className="space-y-4">
                    <h3 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground border-b pb-2">English</h3>
                    <FormField
                      control={form.control}
                      name="name"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Full Name</FormLabel>
                          <FormControl><Input placeholder="Dr. John Doe" {...field} /></FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="specialty"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Specialty</FormLabel>
                          <FormControl><Input placeholder="Cardiology" {...field} /></FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="bio"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Biography</FormLabel>
                          <FormControl><Textarea className="h-24 resize-none" placeholder="Professional background..." {...field} /></FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  <div className="space-y-4" dir="rtl">
                    <h3 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground border-b pb-2 text-right">العربية (Arabic)</h3>
                    <FormField
                      control={form.control}
                      name="nameAr"
                      render={({ field }) => (
                        <FormItem className="text-right">
                          <FormLabel>الاسم الكامل</FormLabel>
                          <FormControl><Input placeholder="د. أحمد محمد" className="text-right" {...field} /></FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="specialtyAr"
                      render={({ field }) => (
                        <FormItem className="text-right">
                          <FormLabel>التخصص</FormLabel>
                          <FormControl><Input placeholder="أمراض القلب" className="text-right" {...field} /></FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="bioAr"
                      render={({ field }) => (
                        <FormItem className="text-right">
                          <FormLabel>النبذة الشخصية</FormLabel>
                          <FormControl><Textarea className="h-24 resize-none text-right" placeholder="الخلفية المهنية..." {...field} /></FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                </div>

                <div className="grid md:grid-cols-2 gap-6 pt-4 border-t">
                  <FormField
                    control={form.control}
                    name="yearsExperience"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Years of Experience</FormLabel>
                        <FormControl><Input type="number" {...field} /></FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="piRatePerMinute"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="flex items-center gap-1">
                          Rate per Minute <span className="text-primary font-bold font-serif italic ml-1">π</span>
                        </FormLabel>
                        <FormControl><Input type="number" step="0.1" {...field} /></FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <Button type="submit" className="w-full h-12 text-base font-medium" disabled={createDoctor.isPending}>
                  {createDoctor.isPending ? "Submitting..." : "Complete Registration"}
                </Button>

              </form>
            </Form>
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
}
