import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { I18nProvider } from "@/lib/i18n";
import { PiAuthProvider } from "@/lib/piAuth";
import NotFound from "@/pages/not-found";

import Home from "@/pages/Home";
import Doctors from "@/pages/Doctors";
import DoctorProfile from "@/pages/DoctorProfile";
import Booking from "@/pages/Booking";
import Payment from "@/pages/Payment";
import Consultation from "@/pages/Consultation";
import PatientDashboard from "@/pages/PatientDashboard";
import DoctorDashboard from "@/pages/DoctorDashboard";
import ReviewForm from "@/pages/ReviewForm";
import PrivacyPolicy from "@/pages/PrivacyPolicy";
import TermsOfService from "@/pages/TermsOfService";
import AdminPanel from "@/pages/AdminPanel";
import Emergency from "@/pages/Emergency";

const queryClient = new QueryClient();

function Router() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/doctors" component={Doctors} />
      <Route path="/doctors/:id" component={DoctorProfile} />
      <Route path="/book/:doctorId" component={Booking} />
      <Route path="/payment/:bookingId" component={Payment} />
      <Route path="/consult/:bookingId" component={Consultation} />
      <Route path="/dashboard/patient/:id" component={PatientDashboard} />
      <Route path="/dashboard/doctor" component={DoctorDashboard} />
      <Route path="/reviews/:bookingId" component={ReviewForm} />
      <Route path="/privacy" component={PrivacyPolicy} />
      <Route path="/terms" component={TermsOfService} />
      <Route path="/admin" component={AdminPanel} />
      <Route path="/emergency" component={Emergency} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <I18nProvider>
          <PiAuthProvider>
            <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
              <Router />
            </WouterRouter>
            <Toaster />
          </PiAuthProvider>
        </I18nProvider>
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
