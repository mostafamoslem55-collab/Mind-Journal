import { Layout } from "@/components/layout/Layout";
import { useParams, useLocation } from "wouter";
import { useGetBooking, usePayBooking } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useState } from "react";
import { ShieldCheck, Copy, CheckCircle2, ArrowRight } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function Payment() {
  const { bookingId } = useParams<{ bookingId: string }>();
  const [_, setLocation] = useLocation();
  const id = parseInt(bookingId || "0", 10);
  const { toast } = useToast();

  const { data: booking, isLoading } = useGetBooking(id);
  const payBooking = usePayBooking();

  const [txId, setTxId] = useState("");
  const [copied, setCopied] = useState(false);
  
  const walletAddress = "GDFG7...W3M8Q"; // Placeholder

  const handleCopy = () => {
    navigator.clipboard.writeText(walletAddress);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
    toast({ title: "Address Copied", description: "Pi wallet address copied to clipboard." });
  };

  const handleConfirm = () => {
    if (!txId) {
      toast({ title: "Required", description: "Please enter the transaction ID.", variant: "destructive" });
      return;
    }

    payBooking.mutate({
      id,
      data: { piTxId: txId }
    }, {
      onSuccess: () => {
        toast({
          title: "Payment Confirmed",
          description: "Your session is now active.",
        });
        setLocation(`/consult/${id}`);
      },
      onError: () => {
        toast({
          title: "Payment Failed",
          description: "Could not verify payment.",
          variant: "destructive"
        });
      }
    });
  };

  if (isLoading || !booking) return <Layout><div className="container py-12">Loading...</div></Layout>;

  return (
    <Layout>
      <div className="container py-12 max-w-2xl flex flex-col items-center">
        
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold tracking-tight mb-2">Complete Payment</h1>
          <p className="text-muted-foreground">Send Pi to confirm your {booking.durationMinutes}-minute consultation.</p>
        </div>

        <Card className="w-full border-primary/20 shadow-lg relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-primary to-emerald-400" />
          
          <CardHeader className="text-center pb-2">
            <CardDescription className="text-base">Amount Due</CardDescription>
            <CardTitle className="text-5xl font-bold text-primary flex items-center justify-center gap-2">
              <span className="font-serif italic">π</span>
              {booking.totalPi}
            </CardTitle>
          </CardHeader>
          
          <CardContent className="space-y-8 p-6 md:p-8">
            
            <div className="flex flex-col items-center justify-center bg-muted/30 rounded-xl p-6 border border-dashed">
              <div className="bg-white p-4 rounded-xl shadow-sm border mb-4">
                <div className="w-48 h-48 bg-slate-100 flex items-center justify-center relative overflow-hidden rounded-lg">
                  {/* Placeholder QR Code Pattern */}
                  <div className="absolute inset-2 grid grid-cols-4 grid-rows-4 gap-1 opacity-20">
                    {Array.from({length: 16}).map((_,i) => <div key={i} className={`bg-black ${i%2===0?'rounded-sm':''}`} />)}
                  </div>
                  <span className="relative z-10 font-bold text-slate-400">QR CODE</span>
                </div>
              </div>
              <p className="text-sm font-medium mb-2">Send payment to this Pi Wallet Address:</p>
              <div className="flex items-center gap-2 bg-background border px-4 py-2 rounded-lg w-full max-w-sm justify-between">
                <code className="text-sm font-mono text-primary font-bold">{walletAddress}</code>
                <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground" onClick={handleCopy}>
                  {copied ? <CheckCircle2 className="h-4 w-4 text-emerald-500" /> : <Copy className="h-4 w-4" />}
                </Button>
              </div>
            </div>

            <div className="space-y-3">
              <Label htmlFor="txId" className="text-base font-semibold flex items-center gap-2">
                Transaction ID
                <span className="text-xs font-normal text-muted-foreground ml-auto">Required after sending</span>
              </Label>
              <Input 
                id="txId" 
                placeholder="Paste Pi Network Tx Hash here..." 
                className="h-12 font-mono"
                value={txId}
                onChange={(e) => setTxId(e.target.value)}
              />
            </div>

          </CardContent>
          <CardFooter className="p-6 md:p-8 pt-0 flex flex-col gap-4">
            <Button 
              className="w-full h-14 text-lg" 
              onClick={handleConfirm}
              disabled={payBooking.isPending || !txId}
            >
              Verify Payment
              <ArrowRight className="ml-2 h-5 w-5" />
            </Button>
            <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground">
              <ShieldCheck className="h-4 w-4 text-emerald-500" />
              Transactions are verified on the Pi testnet
            </div>
          </CardFooter>
        </Card>

      </div>
    </Layout>
  );
}
