import { Layout } from "@/components/layout/Layout";
import { useParams, useLocation } from "wouter";
import { useGetBooking, usePayBooking } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useState, useEffect } from "react";
import { ShieldCheck, ArrowRight, Wallet, CheckCircle2, AlertCircle, Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useI18n } from "@/lib/i18n";

type PaymentStep = "idle" | "authenticating" | "paying" | "approving" | "completing" | "done" | "error";

export default function Payment() {
  const { bookingId } = useParams<{ bookingId: string }>();
  const [_, setLocation] = useLocation();
  const id = parseInt(bookingId || "0", 10);
  const { toast } = useToast();
  const { lang } = useI18n();

  const { data: booking, isLoading } = useGetBooking(id);
  const payBooking = usePayBooking();

  const [step, setStep] = useState<PaymentStep>("idle");
  const [txId, setTxId] = useState("");
  const [piAvailable, setPiAvailable] = useState(false);
  const [piUser, setPiUser] = useState<string | null>(null);
  const [manualMode, setManualMode] = useState(false);

  useEffect(() => {
    if (typeof window !== "undefined" && window.Pi) {
      setPiAvailable(true);
      window.Pi.init({ version: "2.0", sandbox: true });
    }
  }, []);

  const confirmPayment = (piTxId: string) => {
    payBooking.mutate({ id, data: { piTxId } }, {
      onSuccess: () => {
        setStep("done");
        toast({ title: lang === "ar" ? "تم الدفع" : "Payment Confirmed", description: lang === "ar" ? "جلستك الآن نشطة" : "Your session is now active." });
        setTimeout(() => setLocation(`/consult/${id}`), 1500);
      },
      onError: () => {
        setStep("error");
        toast({ title: lang === "ar" ? "فشل الدفع" : "Payment Failed", variant: "destructive" });
      },
    });
  };

  const handlePiPayment = async () => {
    if (!window.Pi || !booking) return;
    setStep("authenticating");
    try {
      const auth = await window.Pi.authenticate(["payments", "username"], {
        onIncompletePaymentFound: (incompletePay) => {
          console.warn("Incomplete payment found:", incompletePay);
        },
      });
      setPiUser(auth.user.username);
      setStep("paying");

      window.Pi.createPayment(
        {
          amount: booking.totalPi,
          memo: `PiMedic consultation #${booking.id}`,
          metadata: { bookingId: booking.id },
        },
        {
          onReadyForServerApproval: (paymentId) => {
            setStep("approving");
            console.log("Ready for server approval:", paymentId);
          },
          onReadyForServerCompletion: (paymentId, txid) => {
            setStep("completing");
            confirmPayment(txid);
          },
          onCancel: () => {
            setStep("idle");
            toast({ title: lang === "ar" ? "تم الإلغاء" : "Payment Cancelled", variant: "destructive" });
          },
          onError: (err) => {
            setStep("error");
            toast({ title: "Pi Error", description: String(err), variant: "destructive" });
          },
        }
      );
    } catch (err) {
      setStep("error");
      toast({ title: "Authentication failed", description: String(err), variant: "destructive" });
    }
  };

  const handleManualConfirm = () => {
    if (!txId.trim()) {
      toast({ title: lang === "ar" ? "مطلوب" : "Required", description: lang === "ar" ? "أدخل معرّف المعاملة" : "Please enter the transaction ID.", variant: "destructive" });
      return;
    }
    setStep("completing");
    confirmPayment(txId.trim());
  };

  if (isLoading || !booking) return <Layout><div className="container py-12">Loading...</div></Layout>;

  const statusLabels: Record<PaymentStep, string> = {
    idle: "", authenticating: lang === "ar" ? "جاري المصادقة..." : "Authenticating with Pi...",
    paying: lang === "ar" ? "افتح محفظة Pi..." : "Opening Pi Wallet...",
    approving: lang === "ar" ? "جاري الموافقة..." : "Approving payment...",
    completing: lang === "ar" ? "جاري التأكيد..." : "Confirming payment...",
    done: lang === "ar" ? "تم الدفع!" : "Payment Complete!",
    error: lang === "ar" ? "فشل الدفع" : "Payment failed",
  };

  return (
    <Layout>
      <div className="container py-12 max-w-lg flex flex-col items-center">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold tracking-tight mb-2">{lang === "ar" ? "إتمام الدفع" : "Complete Payment"}</h1>
          <p className="text-muted-foreground">
            {lang === "ar" ? `أرسل Pi لتأكيد جلسة ${booking.durationMinutes} دقيقة` : `Send Pi to confirm your ${booking.durationMinutes}-minute consultation.`}
          </p>
        </div>

        <Card className="w-full border-primary/20 shadow-lg relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-primary to-emerald-400" />

          <CardHeader className="text-center pb-2 pt-8">
            <CardDescription className="text-base">{lang === "ar" ? "المبلغ المستحق" : "Amount Due"}</CardDescription>
            <CardTitle className="text-6xl font-bold text-primary flex items-center justify-center gap-2 mt-1">
              <span className="font-serif italic">π</span>{booking.totalPi}
            </CardTitle>
          </CardHeader>

          <CardContent className="space-y-6 p-6">
            {/* Pi SDK flow */}
            {piAvailable && !manualMode ? (
              <div className="space-y-4">
                {piUser && (
                  <div className="flex items-center gap-2 bg-emerald-50 border border-emerald-200 rounded-lg px-4 py-3 text-sm text-emerald-700">
                    <CheckCircle2 className="h-4 w-4 shrink-0" />
                    {lang === "ar" ? `مصادق بالاسم: @${piUser}` : `Authenticated as @${piUser}`}
                  </div>
                )}

                {step !== "idle" && step !== "done" && step !== "error" && (
                  <div className="flex items-center justify-center gap-3 py-4 text-primary">
                    <Loader2 className="h-5 w-5 animate-spin" />
                    <span className="text-sm font-medium">{statusLabels[step]}</span>
                  </div>
                )}

                {step === "done" && (
                  <div className="flex items-center justify-center gap-2 py-4 text-emerald-600">
                    <CheckCircle2 className="h-6 w-6" />
                    <span className="font-semibold">{statusLabels.done}</span>
                  </div>
                )}

                {step === "error" && (
                  <div className="flex items-center gap-2 bg-destructive/10 border border-destructive/20 rounded-lg px-4 py-3 text-sm text-destructive">
                    <AlertCircle className="h-4 w-4 shrink-0" />
                    {lang === "ar" ? "حدث خطأ. حاول مرة أخرى." : "Something went wrong. Try again."}
                  </div>
                )}

                <div className="bg-muted/40 rounded-xl p-5 text-center space-y-2 border border-dashed">
                  <Wallet className="h-10 w-10 text-primary mx-auto" />
                  <p className="text-sm font-medium">{lang === "ar" ? "ادفع بأمان مع تطبيق Pi Browser" : "Pay securely with Pi Browser app"}</p>
                  <p className="text-xs text-muted-foreground">{lang === "ar" ? "سيتم فتح محفظة Pi تلقائيًا" : "Your Pi Wallet will open automatically"}</p>
                </div>

                <button
                  onClick={() => setManualMode(true)}
                  className="text-xs text-muted-foreground underline w-full text-center"
                >
                  {lang === "ar" ? "أدخل معرّف المعاملة يدويًا" : "Enter transaction ID manually instead"}
                </button>
              </div>
            ) : (
              /* Manual fallback */
              <div className="space-y-4">
                {!piAvailable && (
                  <div className="flex items-start gap-3 bg-amber-50 border border-amber-200 rounded-lg px-4 py-3 text-sm text-amber-800">
                    <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                    <div>
                      <p className="font-medium">{lang === "ar" ? "Pi Browser غير مكتشف" : "Pi Browser not detected"}</p>
                      <p className="text-amber-700 mt-0.5">{lang === "ar" ? "افتح هذه الصفحة في تطبيق Pi Browser للدفع التلقائي" : "Open this page in the Pi Browser app for automatic payment"}</p>
                    </div>
                  </div>
                )}
                <div className="space-y-2">
                  <Label htmlFor="txId" className="font-semibold">{lang === "ar" ? "معرّف المعاملة" : "Transaction ID"}</Label>
                  <Input
                    id="txId"
                    placeholder={lang === "ar" ? "الصق معرّف معاملة Pi هنا..." : "Paste Pi Network Tx Hash here..."}
                    className="h-12 font-mono"
                    value={txId}
                    onChange={e => setTxId(e.target.value)}
                  />
                  <p className="text-xs text-muted-foreground">{lang === "ar" ? `أرسل π${booking.totalPi} إلى محفظة PiMedic ثم الصق المعرّف أعلاه` : `Send π${booking.totalPi} to the PiMedic wallet, then paste the Tx ID above`}</p>
                </div>
                {piAvailable && (
                  <button onClick={() => setManualMode(false)} className="text-xs text-primary underline">
                    {lang === "ar" ? "استخدم محفظة Pi بدلاً من ذلك" : "Use Pi Wallet instead"}
                  </button>
                )}
              </div>
            )}
          </CardContent>

          <CardFooter className="p-6 pt-0 flex flex-col gap-3">
            {piAvailable && !manualMode ? (
              <Button
                className="w-full h-14 text-base"
                onClick={handlePiPayment}
                disabled={step !== "idle" && step !== "error"}
              >
                {step === "idle" || step === "error" ? (
                  <><Wallet className="mr-2 h-5 w-5" />{lang === "ar" ? "ادفع بمحفظة Pi" : "Pay with Pi Wallet"}</>
                ) : (
                  <><Loader2 className="mr-2 h-5 w-5 animate-spin" />{statusLabels[step]}</>
                )}
              </Button>
            ) : (
              <Button
                className="w-full h-14 text-base"
                onClick={handleManualConfirm}
                disabled={payBooking.isPending || !txId.trim()}
              >
                {payBooking.isPending ? <><Loader2 className="mr-2 h-5 w-5 animate-spin" />{lang === "ar" ? "جاري التحقق..." : "Verifying..."}</> : <>{lang === "ar" ? "تأكيد الدفع" : "Verify Payment"}<ArrowRight className="ml-2 h-5 w-5" /></>}
              </Button>
            )}
            <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground">
              <ShieldCheck className="h-4 w-4 text-emerald-500" />
              {lang === "ar" ? "المعاملات محمية على شبكة Pi" : "Transactions secured on the Pi Network"}
            </div>
          </CardFooter>
        </Card>
      </div>
    </Layout>
  );
}
