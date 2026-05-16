import { Layout } from "@/components/layout/Layout";
import { useI18n } from "@/lib/i18n";
import { useParams, useLocation } from "wouter";
import { useGetDoctor, useCreateBooking } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Textarea } from "@/components/ui/textarea";
import { useState } from "react";
import { Stethoscope, Clock, ShieldCheck, Video, MessageSquare } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function Booking() {
  const { doctorId } = useParams<{ doctorId: string }>();
  const [_, setLocation] = useLocation();
  const { t, lang, isRtl } = useI18n();
  const { toast } = useToast();
  const id = parseInt(doctorId || "0", 10);

  const { data: doctor, isLoading: docLoading } = useGetDoctor(id);
  const createBooking = useCreateBooking();

  const [duration, setDuration] = useState("30");
  const [sessionType, setSessionType] = useState("chat");
  const [notes, setNotes] = useState("");

  const durationMins = parseInt(duration, 10);
  const totalCost = doctor ? doctor.piRatePerMinute * durationMins : 0;

  const handleBook = () => {
    // In a real app, we'd ensure patient is logged in and use their ID.
    // Simulating patient ID 1 for now.
    createBooking.mutate({
      data: {
        doctorId: id,
        patientId: 1, 
        sessionDate: new Date().toISOString(), // In a real app, we'd pick a slot date
        durationMinutes: durationMins,
        sessionType,
        notes
      }
    }, {
      onSuccess: (booking) => {
        toast({
          title: "Booking Initiated",
          description: "Proceeding to payment.",
        });
        setLocation(`/payment/${booking.id}`);
      },
      onError: () => {
        toast({
          title: "Error",
          description: "Failed to create booking.",
          variant: "destructive"
        });
      }
    });
  };

  if (docLoading || !doctor) return <Layout><div className="container py-12">Loading...</div></Layout>;

  return (
    <Layout>
      <div className="container py-10 max-w-4xl">
        <h1 className="text-3xl font-bold tracking-tight mb-8">Confirm Your Appointment</h1>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="md:col-span-2 space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Session Details</CardTitle>
                <CardDescription>Customize your consultation</CardDescription>
              </CardHeader>
              <CardContent className="space-y-8">
                
                <div className="space-y-4">
                  <Label className="text-base font-semibold">Duration</Label>
                  <RadioGroup value={duration} onValueChange={setDuration} className="grid grid-cols-3 gap-4">
                    {[
                      { val: "15", label: "15 Min" },
                      { val: "30", label: "30 Min", recommended: true },
                      { val: "60", label: "60 Min" }
                    ].map((opt) => (
                      <div key={opt.val}>
                        <RadioGroupItem value={opt.val} id={`dur-${opt.val}`} className="peer sr-only" />
                        <Label
                          htmlFor={`dur-${opt.val}`}
                          className="flex flex-col items-center justify-between rounded-xl border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary peer-data-[state=checked]:bg-primary/5 cursor-pointer relative"
                        >
                          {opt.recommended && (
                            <span className="absolute -top-3 bg-primary text-primary-foreground text-[10px] font-bold px-2 py-0.5 rounded-full">
                              Popular
                            </span>
                          )}
                          <Clock className="mb-2 h-6 w-6 text-muted-foreground peer-data-[state=checked]:text-primary" />
                          <span className="font-semibold">{opt.label}</span>
                        </Label>
                      </div>
                    ))}
                  </RadioGroup>
                </div>

                <div className="space-y-4">
                  <Label className="text-base font-semibold">Consultation Type</Label>
                  <RadioGroup value={sessionType} onValueChange={setSessionType} className="grid grid-cols-2 gap-4">
                    <div>
                      <RadioGroupItem value="chat" id="type-chat" className="peer sr-only" />
                      <Label
                        htmlFor="type-chat"
                        className="flex flex-col items-center justify-between rounded-xl border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary peer-data-[state=checked]:bg-primary/5 cursor-pointer"
                      >
                        <MessageSquare className="mb-2 h-6 w-6 text-muted-foreground peer-data-[state=checked]:text-primary" />
                        <span className="font-semibold">Text Chat</span>
                        <span className="text-xs text-muted-foreground mt-1">With auto-translate</span>
                      </Label>
                    </div>
                    <div>
                      <RadioGroupItem value="video" id="type-video" className="peer sr-only" />
                      <Label
                        htmlFor="type-video"
                        className="flex flex-col items-center justify-between rounded-xl border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary peer-data-[state=checked]:bg-primary/5 cursor-pointer"
                      >
                        <Video className="mb-2 h-6 w-6 text-muted-foreground peer-data-[state=checked]:text-primary" />
                        <span className="font-semibold">Video Call</span>
                        <span className="text-xs text-muted-foreground mt-1">HD Video</span>
                      </Label>
                    </div>
                  </RadioGroup>
                </div>

                <div className="space-y-4">
                  <Label className="text-base font-semibold">Additional Notes for Doctor (Optional)</Label>
                  <Textarea 
                    placeholder="Briefly describe your symptoms or reason for visit..."
                    className="resize-none min-h-[100px]"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                  />
                </div>

              </CardContent>
            </Card>
          </div>

          <div>
            <Card className="sticky top-24">
              <CardHeader className="bg-muted/30 pb-4">
                <CardTitle className="text-lg">Summary</CardTitle>
              </CardHeader>
              <CardContent className="p-6 space-y-6">
                <div className="flex items-center gap-4">
                  <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold overflow-hidden shrink-0">
                    {doctor.avatarUrl ? <img src={doctor.avatarUrl} alt="" className="object-cover" /> : doctor.name.charAt(0)}
                  </div>
                  <div>
                    <div className="font-bold leading-tight">{lang === 'ar' ? doctor.nameAr : doctor.name}</div>
                    <div className="text-xs text-muted-foreground flex items-center mt-1">
                      <Stethoscope className="h-3 w-3 mr-1" />
                      {lang === 'ar' ? doctor.specialtyAr : doctor.specialty}
                    </div>
                  </div>
                </div>

                <div className="space-y-3 pt-4 border-t">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Duration</span>
                    <span className="font-medium">{duration} mins</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Rate</span>
                    <span className="font-medium flex items-center">
                      <span className="font-serif italic font-bold text-primary mr-1">π</span>
                      {doctor.piRatePerMinute} / min
                    </span>
                  </div>
                  <div className="flex justify-between items-center pt-3 border-t">
                    <span className="font-semibold">Total Cost</span>
                    <span className="text-xl font-bold text-primary flex items-center">
                      <span className="font-serif italic mr-1">π</span>
                      {totalCost}
                    </span>
                  </div>
                </div>
              </CardContent>
              <CardFooter className="p-6 pt-0 bg-muted/30 flex flex-col gap-4">
                <Button 
                  className="w-full h-12 text-base font-semibold" 
                  onClick={handleBook}
                  disabled={createBooking.isPending}
                >
                  {createBooking.isPending ? "Processing..." : "Proceed to Payment"}
                </Button>
                <div className="flex items-center justify-center gap-1.5 text-xs text-muted-foreground">
                  <ShieldCheck className="h-4 w-4 text-emerald-500" />
                  Secure Pi Network transaction
                </div>
              </CardFooter>
            </Card>
          </div>
        </div>
      </div>
    </Layout>
  );
}
