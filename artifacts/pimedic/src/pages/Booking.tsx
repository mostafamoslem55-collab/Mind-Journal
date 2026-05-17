import { Layout } from "@/components/layout/Layout";
import { useI18n } from "@/lib/i18n";
import { useParams, useLocation } from "wouter";
import { useGetDoctor, useCreateBooking, useGetDoctorAvailability } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { useState, useMemo } from "react";
import { Stethoscope, Clock, ShieldCheck, Video, MessageSquare, ChevronLeft, ChevronRight, CalendarDays } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

// Convert JS getDay() (0=Sun) → DB dayOfWeek (0=Mon)
function jsToDbDay(jsDay: number) { return (jsDay + 6) % 7; }

function generateSlots(startTime: string, endTime: string): string[] {
  const slots: string[] = [];
  const [sh, sm] = startTime.split(":").map(Number);
  const [eh, em] = endTime.split(":").map(Number);
  let cur = sh * 60 + sm;
  const end = eh * 60 + em;
  while (cur + 30 <= end) {
    const h = Math.floor(cur / 60).toString().padStart(2, "0");
    const m = (cur % 60).toString().padStart(2, "0");
    slots.push(`${h}:${m}`);
    cur += 30;
  }
  return slots;
}

const DAY_NAMES = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const MONTH_NAMES = ["January","February","March","April","May","June","July","August","September","October","November","December"];

export default function Booking() {
  const { doctorId } = useParams<{ doctorId: string }>();
  const [_, setLocation] = useLocation();
  const { lang, isRtl } = useI18n();
  const { toast } = useToast();
  const id = parseInt(doctorId || "0", 10);

  const { data: doctor, isLoading: docLoading } = useGetDoctor(id);
  const { data: availability } = useGetDoctorAvailability(id);
  const createBooking = useCreateBooking();

  const [duration, setDuration] = useState("30");
  const [sessionType, setSessionType] = useState("chat");
  const [notes, setNotes] = useState("");
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [selectedSlot, setSelectedSlot] = useState<string | null>(null);
  const [viewMonth, setViewMonth] = useState(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });
  const [bookedTimes, setBookedTimes] = useState<string[]>([]);

  const durationMins = parseInt(duration, 10);
  const totalCost = doctor ? doctor.piRatePerMinute * durationMins : 0;

  // Available days of week from doctor's schedule
  const availableDays = useMemo(
    () => new Set((availability ?? []).filter(s => s.isActive).map(s => s.dayOfWeek)),
    [availability]
  );

  // Build calendar grid for current view month
  const calendarDays = useMemo(() => {
    const year = viewMonth.getFullYear();
    const month = viewMonth.getMonth();
    const firstDay = new Date(year, month, 1);
    const startOffset = jsToDbDay(firstDay.getDay()); // 0=Mon offset
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const days: (Date | null)[] = Array(startOffset).fill(null);
    for (let d = 1; d <= daysInMonth; d++) days.push(new Date(year, month, d));
    return days;
  }, [viewMonth]);

  // Slots for selected date
  const slotsForDate = useMemo(() => {
    if (!selectedDate || !availability) return [];
    const dbDay = jsToDbDay(selectedDate.getDay());
    const daySlots = availability.filter(s => s.isActive && s.dayOfWeek === dbDay);
    const all = daySlots.flatMap(s => generateSlots(s.startTime, s.endTime));
    return [...new Set(all)].sort();
  }, [selectedDate, availability]);

  const handleDateClick = async (date: Date) => {
    setSelectedDate(date);
    setSelectedSlot(null);
    // Fetch booked slots for this date
    const dateStr = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
    try {
      const res = await fetch(`/api/doctors/${id}/booked-slots/${dateStr}`);
      const data = await res.json();
      setBookedTimes(Array.isArray(data) ? data : []);
    } catch {
      setBookedTimes([]);
    }
  };

  const handleBook = () => {
    if (!selectedDate || !selectedSlot) {
      toast({ title: "Select a date & time", description: "Please pick an appointment slot.", variant: "destructive" });
      return;
    }
    const [h, m] = selectedSlot.split(":").map(Number);
    const sessionDate = new Date(selectedDate);
    sessionDate.setHours(h, m, 0, 0);

    createBooking.mutate({
      data: { doctorId: id, patientId: 1, sessionDate: sessionDate.toISOString(), durationMinutes: durationMins, sessionType, notes }
    }, {
      onSuccess: (booking) => {
        toast({ title: "Booking Created", description: "Proceeding to payment." });
        setLocation(`/payment/${booking.id}`);
      },
      onError: () => toast({ title: "Error", description: "Failed to create booking.", variant: "destructive" }),
    });
  };

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const isDateAvailable = (d: Date) => {
    if (d < today) return false;
    return availableDays.has(jsToDbDay(d.getDay()));
  };

  if (docLoading || !doctor) return <Layout><div className="container py-12 text-muted-foreground">Loading...</div></Layout>;

  return (
    <Layout>
      <div className="container py-10 max-w-5xl">
        <h1 className="text-3xl font-bold tracking-tight mb-8">
          {lang === "ar" ? "تأكيد الموعد" : "Confirm Your Appointment"}
        </h1>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="md:col-span-2 space-y-6">

            {/* Duration */}
            <Card>
              <CardHeader>
                <CardTitle>{lang === "ar" ? "تفاصيل الجلسة" : "Session Details"}</CardTitle>
                <CardDescription>{lang === "ar" ? "خصص استشارتك" : "Customize your consultation"}</CardDescription>
              </CardHeader>
              <CardContent className="space-y-8">
                <div className="space-y-4">
                  <Label className="text-base font-semibold">{lang === "ar" ? "المدة" : "Duration"}</Label>
                  <RadioGroup value={duration} onValueChange={setDuration} className="grid grid-cols-3 gap-4">
                    {[{ val: "15", label: "15 Min" }, { val: "30", label: "30 Min", popular: true }, { val: "60", label: "60 Min" }].map(opt => (
                      <div key={opt.val}>
                        <RadioGroupItem value={opt.val} id={`dur-${opt.val}`} className="peer sr-only" />
                        <Label htmlFor={`dur-${opt.val}`} className="flex flex-col items-center justify-between rounded-xl border-2 border-muted bg-popover p-4 hover:bg-accent peer-data-[state=checked]:border-primary peer-data-[state=checked]:bg-primary/5 cursor-pointer relative">
                          {opt.popular && <span className="absolute -top-3 bg-primary text-primary-foreground text-[10px] font-bold px-2 py-0.5 rounded-full">Popular</span>}
                          <Clock className="mb-2 h-6 w-6 text-muted-foreground" />
                          <span className="font-semibold">{opt.label}</span>
                        </Label>
                      </div>
                    ))}
                  </RadioGroup>
                </div>

                {/* Session type */}
                <div className="space-y-4">
                  <Label className="text-base font-semibold">{lang === "ar" ? "نوع الاستشارة" : "Consultation Type"}</Label>
                  <RadioGroup value={sessionType} onValueChange={setSessionType} className="grid grid-cols-2 gap-4">
                    {[
                      { val: "chat", icon: <MessageSquare className="mb-2 h-6 w-6" />, label: lang === "ar" ? "دردشة نصية" : "Text Chat", sub: lang === "ar" ? "مع ترجمة تلقائية" : "With auto-translate" },
                      { val: "video", icon: <Video className="mb-2 h-6 w-6" />, label: lang === "ar" ? "مكالمة فيديو" : "Video Call", sub: lang === "ar" ? "فيديو عالي الجودة" : "HD Video + Audio" },
                    ].map(opt => (
                      <div key={opt.val}>
                        <RadioGroupItem value={opt.val} id={`type-${opt.val}`} className="peer sr-only" />
                        <Label htmlFor={`type-${opt.val}`} className="flex flex-col items-center justify-between rounded-xl border-2 border-muted bg-popover p-4 hover:bg-accent peer-data-[state=checked]:border-primary peer-data-[state=checked]:bg-primary/5 cursor-pointer">
                          {opt.icon}
                          <span className="font-semibold">{opt.label}</span>
                          <span className="text-xs text-muted-foreground mt-1">{opt.sub}</span>
                        </Label>
                      </div>
                    ))}
                  </RadioGroup>
                </div>
              </CardContent>
            </Card>

            {/* Calendar */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <CalendarDays className="h-5 w-5 text-primary" />
                  {lang === "ar" ? "اختر التاريخ والوقت" : "Pick a Date & Time"}
                </CardTitle>
                <CardDescription>{lang === "ar" ? "الأيام المتاحة مميزة أدناه" : "Days the doctor is available are highlighted"}</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Month navigation */}
                <div className="flex items-center justify-between">
                  <Button variant="ghost" size="icon" onClick={() => setViewMonth(d => new Date(d.getFullYear(), d.getMonth() - 1, 1))}>
                    <ChevronLeft className="h-4 w-4" />
                  </Button>
                  <span className="font-semibold">{MONTH_NAMES[viewMonth.getMonth()]} {viewMonth.getFullYear()}</span>
                  <Button variant="ghost" size="icon" onClick={() => setViewMonth(d => new Date(d.getFullYear(), d.getMonth() + 1, 1))}>
                    <ChevronRight className="h-4 w-4" />
                  </Button>
                </div>

                {/* Day headers */}
                <div className="grid grid-cols-7 gap-1 text-center">
                  {DAY_NAMES.map(d => <div key={d} className="text-xs font-medium text-muted-foreground py-1">{d}</div>)}
                  {calendarDays.map((day, i) => {
                    if (!day) return <div key={`e-${i}`} />;
                    const available = isDateAvailable(day);
                    const isSelected = selectedDate?.toDateString() === day.toDateString();
                    const isToday = day.toDateString() === today.toDateString();
                    return (
                      <button
                        key={day.toDateString()}
                        onClick={() => available && handleDateClick(day)}
                        disabled={!available}
                        className={[
                          "rounded-lg py-2 text-sm font-medium transition-colors",
                          available ? "hover:bg-primary/10 cursor-pointer" : "text-muted-foreground/40 cursor-not-allowed",
                          isSelected ? "bg-primary text-primary-foreground hover:bg-primary" : "",
                          isToday && !isSelected ? "border border-primary text-primary" : "",
                          available && !isSelected ? "text-foreground" : "",
                        ].join(" ")}
                      >
                        {day.getDate()}
                      </button>
                    );
                  })}
                </div>

                {/* Time slots */}
                {selectedDate && (
                  <div className="space-y-3">
                    <Label className="text-sm font-semibold">
                      {lang === "ar" ? "الأوقات المتاحة" : "Available Times"} — {selectedDate.toLocaleDateString(lang === "ar" ? "ar-EG" : "en-US", { weekday: "long", month: "long", day: "numeric" })}
                    </Label>
                    {slotsForDate.length === 0 ? (
                      <p className="text-sm text-muted-foreground">{lang === "ar" ? "لا توجد مواعيد متاحة" : "No slots available for this day"}</p>
                    ) : (
                      <div className="grid grid-cols-4 gap-2">
                        {slotsForDate.map(slot => {
                          const isBooked = bookedTimes.includes(slot);
                          const isChosen = selectedSlot === slot;
                          return (
                            <button
                              key={slot}
                              disabled={isBooked}
                              onClick={() => !isBooked && setSelectedSlot(slot)}
                              className={[
                                "rounded-lg border py-2 text-sm font-medium transition-colors",
                                isBooked ? "border-muted bg-muted/30 text-muted-foreground/40 cursor-not-allowed line-through" : "cursor-pointer hover:border-primary/50 hover:bg-primary/5",
                                isChosen ? "border-primary bg-primary text-primary-foreground" : "",
                              ].join(" ")}
                            >
                              {slot}
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                )}

                {/* Notes */}
                <div className="space-y-2 pt-2 border-t">
                  <Label className="text-sm font-semibold">{lang === "ar" ? "ملاحظات للطبيب (اختياري)" : "Notes for Doctor (Optional)"}</Label>
                  <Textarea
                    placeholder={lang === "ar" ? "اوصف أعراضك..." : "Briefly describe your symptoms..."}
                    className="resize-none min-h-[80px]"
                    value={notes}
                    onChange={e => setNotes(e.target.value)}
                  />
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Summary */}
          <div>
            <Card className="sticky top-24">
              <CardHeader className="bg-muted/30 pb-4">
                <CardTitle className="text-lg">{lang === "ar" ? "الملخص" : "Summary"}</CardTitle>
              </CardHeader>
              <CardContent className="p-6 space-y-6">
                <div className="flex items-center gap-4">
                  <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold shrink-0">
                    {doctor.name.charAt(0)}
                  </div>
                  <div>
                    <div className="font-bold leading-tight">{lang === "ar" ? doctor.nameAr : doctor.name}</div>
                    <div className="text-xs text-muted-foreground flex items-center mt-1">
                      <Stethoscope className="h-3 w-3 mr-1" />
                      {lang === "ar" ? doctor.specialtyAr : doctor.specialty}
                    </div>
                  </div>
                </div>

                <div className="space-y-3 pt-4 border-t text-sm">
                  {selectedDate && selectedSlot && (
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">{lang === "ar" ? "الموعد" : "Appointment"}</span>
                      <span className="font-medium">{selectedDate.toLocaleDateString()} {selectedSlot}</span>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">{lang === "ar" ? "المدة" : "Duration"}</span>
                    <span className="font-medium">{duration} {lang === "ar" ? "دقيقة" : "mins"}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">{lang === "ar" ? "السعر" : "Rate"}</span>
                    <span className="font-medium flex items-center">
                      <span className="font-serif italic text-primary mr-1">π</span>{doctor.piRatePerMinute}/min
                    </span>
                  </div>
                  <div className="flex justify-between items-center pt-3 border-t">
                    <span className="font-semibold">{lang === "ar" ? "المجموع" : "Total"}</span>
                    <span className="text-xl font-bold text-primary flex items-center">
                      <span className="font-serif italic mr-1">π</span>{totalCost}
                    </span>
                  </div>
                </div>
              </CardContent>
              <CardFooter className="p-6 pt-0 flex flex-col gap-4">
                <Button
                  className="w-full h-12 text-base font-semibold"
                  onClick={handleBook}
                  disabled={createBooking.isPending || !selectedDate || !selectedSlot}
                >
                  {createBooking.isPending ? (lang === "ar" ? "جاري المعالجة..." : "Processing...") : (lang === "ar" ? "المتابعة للدفع" : "Proceed to Payment")}
                </Button>
                {(!selectedDate || !selectedSlot) && (
                  <p className="text-xs text-center text-muted-foreground">{lang === "ar" ? "يرجى اختيار تاريخ ووقت" : "Please select a date and time slot"}</p>
                )}
                <div className="flex items-center justify-center gap-1.5 text-xs text-muted-foreground">
                  <ShieldCheck className="h-4 w-4 text-emerald-500" />
                  {lang === "ar" ? "معاملة آمنة عبر شبكة Pi" : "Secure Pi Network transaction"}
                </div>
              </CardFooter>
            </Card>
          </div>
        </div>
      </div>
    </Layout>
  );
}
