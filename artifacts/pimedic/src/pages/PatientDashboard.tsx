import { Layout } from "@/components/layout/Layout";
import { useI18n } from "@/lib/i18n";
import { useParams, Link } from "wouter";
import { useGetPatient, useGetPatientBookings } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { CalendarDays, Clock, Video, MessageSquare, Star, ArrowRight } from "lucide-react";
import { format } from "date-fns";

export default function PatientDashboard() {
  const { id } = useParams<{ id: string }>();
  const patientId = parseInt(id || "1", 10);
  const { lang, isRtl } = useI18n();

  const { data: patient } = useGetPatient(patientId);
  const { data: bookings } = useGetPatientBookings(patientId);

  const upcoming = bookings?.filter(b => ['pending', 'paid', 'active'].includes(b.status)) || [];
  const past = bookings?.filter(b => ['completed', 'cancelled'].includes(b.status)) || [];

  const StatusBadge = ({ status }: { status: string }) => {
    switch(status) {
      case 'paid': return <Badge className="bg-emerald-500 hover:bg-emerald-600">Confirmed</Badge>;
      case 'active': return <Badge className="bg-blue-500 hover:bg-blue-600 animate-pulse">In Session</Badge>;
      case 'pending': return <Badge variant="secondary" className="bg-amber-100 text-amber-800">Awaiting Payment</Badge>;
      case 'completed': return <Badge variant="outline">Completed</Badge>;
      default: return <Badge variant="outline">{status}</Badge>;
    }
  };

  return (
    <Layout>
      <div className="container py-10 max-w-5xl">
        
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Patient Portal</h1>
            <p className="text-muted-foreground mt-1">
              Welcome back, {lang === 'ar' ? patient?.nameAr : patient?.name}
            </p>
          </div>
          <Link href="/doctors">
            <Button>Find a Doctor</Button>
          </Link>
        </div>

        <Tabs defaultValue="upcoming" className="w-full">
          <TabsList className="mb-6 bg-muted/50 p-1">
            <TabsTrigger value="upcoming" className="rounded-md data-[state=active]:bg-background data-[state=active]:shadow-sm">
              Upcoming & Active ({upcoming.length})
            </TabsTrigger>
            <TabsTrigger value="past" className="rounded-md data-[state=active]:bg-background data-[state=active]:shadow-sm">
              Past Consultations ({past.length})
            </TabsTrigger>
          </TabsList>

          <TabsContent value="upcoming" className="space-y-4 mt-0">
            {upcoming.length === 0 ? (
              <Card className="border-dashed shadow-none bg-muted/20">
                <CardContent className="flex flex-col items-center justify-center p-12 text-center">
                  <CalendarDays className="h-12 w-12 text-muted mb-4" />
                  <p className="text-lg font-medium">No upcoming appointments</p>
                  <p className="text-sm text-muted-foreground mt-1 mb-6">Book a new session to get started.</p>
                  <Link href="/doctors"><Button variant="outline">Browse Doctors</Button></Link>
                </CardContent>
              </Card>
            ) : (
              upcoming.map((booking) => (
                <Card key={booking.id} className="overflow-hidden border-primary/20">
                  <div className="flex flex-col md:flex-row">
                    <div className="bg-primary/5 p-6 md:w-64 flex flex-col justify-center border-b md:border-b-0 md:border-r border-border">
                      <div className="text-sm font-semibold text-primary mb-1">
                        {format(new Date(booking.sessionDate), 'EEEE, MMMM d')}
                      </div>
                      <div className="text-3xl font-bold mb-2">
                        {format(new Date(booking.sessionDate), 'h:mm a')}
                      </div>
                      <StatusBadge status={booking.status} />
                    </div>
                    <div className="flex-1 p-6 flex flex-col justify-between">
                      <div className="flex justify-between items-start mb-4">
                        <div>
                          <h3 className="text-xl font-bold">Dr. {booking.doctor?.name}</h3>
                          <p className="text-sm text-muted-foreground">{booking.doctor?.specialty}</p>
                        </div>
                        <div className="flex items-center gap-1.5 text-sm font-medium bg-muted px-2.5 py-1 rounded-md">
                          {booking.sessionType === 'video' ? <Video className="h-4 w-4" /> : <MessageSquare className="h-4 w-4" />}
                          <span className="capitalize">{booking.sessionType}</span>
                        </div>
                      </div>
                      
                      <div className="flex flex-col sm:flex-row gap-4 sm:items-center justify-between mt-auto">
                        <div className="flex items-center gap-4 text-sm text-muted-foreground">
                          <span className="flex items-center gap-1.5">
                            <Clock className="h-4 w-4" />
                            {booking.durationMinutes} mins
                          </span>
                          <span className="flex items-center gap-1">
                            <span className="font-serif italic font-bold text-foreground">π</span>
                            <span className="font-medium text-foreground">{booking.totalPi}</span>
                          </span>
                        </div>
                        
                        <div className="flex gap-2">
                          {booking.status === 'pending' ? (
                            <Link href={`/payment/${booking.id}`}>
                              <Button variant="default">Pay to Confirm</Button>
                            </Link>
                          ) : (
                            <Link href={`/consult/${booking.id}`}>
                              <Button variant="default" className="bg-emerald-600 hover:bg-emerald-700">
                                Enter Room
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

          <TabsContent value="past" className="space-y-4 mt-0">
             {past.length === 0 ? (
              <div className="py-12 text-center text-muted-foreground">No past records.</div>
             ) : (
               <div className="grid gap-4 md:grid-cols-2">
                 {past.map(booking => (
                   <Card key={booking.id} className="bg-muted/10 shadow-sm border-transparent">
                     <CardContent className="p-5">
                       <div className="flex justify-between items-start mb-3">
                         <div>
                           <div className="text-xs text-muted-foreground mb-1">
                             {format(new Date(booking.sessionDate), 'MMM d, yyyy')}
                           </div>
                           <h4 className="font-bold">Dr. {booking.doctor?.name}</h4>
                         </div>
                         <StatusBadge status={booking.status} />
                       </div>
                       <div className="flex justify-between items-center mt-4 pt-4 border-t">
                         <Link href={`/doctors/${booking.doctorId}`}>
                           <Button variant="link" className="p-0 h-auto text-primary">Book Again</Button>
                         </Link>
                         <Link href={`/reviews/${booking.id}`}>
                           <Button variant="outline" size="sm" className="h-8 text-xs gap-1">
                             <Star className="h-3 w-3" /> Leave Review
                           </Button>
                         </Link>
                       </div>
                     </CardContent>
                   </Card>
                 ))}
               </div>
             )}
          </TabsContent>
        </Tabs>
      </div>
    </Layout>
  );
}
