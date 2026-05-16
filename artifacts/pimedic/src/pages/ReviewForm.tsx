import { Layout } from "@/components/layout/Layout";
import { useParams, useLocation } from "wouter";
import { useGetBooking, useCreateReview } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useState } from "react";
import { Star } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function ReviewForm() {
  const { bookingId } = useParams<{ bookingId: string }>();
  const id = parseInt(bookingId || "0", 10);
  const [_, setLocation] = useLocation();
  const { toast } = useToast();

  const { data: booking, isLoading } = useGetBooking(id);
  const createReview = useCreateReview();

  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [comment, setComment] = useState("");

  const handleSubmit = () => {
    if (rating === 0) {
      toast({ title: "Rating required", description: "Please select a star rating.", variant: "destructive" });
      return;
    }

    if (!booking) return;

    createReview.mutate({
      data: {
        doctorId: booking.doctorId,
        patientId: booking.patientId,
        bookingId: id,
        rating,
        comment,
      }
    }, {
      onSuccess: () => {
        toast({ title: "Review Submitted", description: "Thank you for your feedback!" });
        setLocation(`/dashboard/patient/${booking.patientId}`);
      }
    });
  };

  if (isLoading || !booking) return <Layout><div className="container py-12">Loading...</div></Layout>;

  return (
    <Layout>
      <div className="container py-12 max-w-xl flex flex-col items-center">
        
        <Card className="w-full shadow-lg border-primary/10">
          <CardHeader className="text-center pb-2">
            <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4 text-primary text-xl font-bold">
              {booking.doctor?.avatarUrl ? <img src={booking.doctor.avatarUrl} alt="" className="rounded-full" /> : booking.doctor?.name.charAt(0)}
            </div>
            <CardTitle className="text-2xl">Rate your session</CardTitle>
            <CardDescription>How was your consultation with Dr. {booking.doctor?.name}?</CardDescription>
          </CardHeader>
          
          <CardContent className="space-y-8 p-6 md:p-8 flex flex-col items-center">
            
            <div className="flex gap-2 justify-center">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  className="p-1 focus:outline-none focus-visible:ring-2 rounded-full focus-visible:ring-ring transition-transform hover:scale-110 active:scale-95"
                  onClick={() => setRating(star)}
                  onMouseEnter={() => setHoverRating(star)}
                  onMouseLeave={() => setHoverRating(0)}
                >
                  <Star 
                    className={`h-12 w-12 transition-colors ${
                      (hoverRating || rating) >= star 
                        ? 'fill-amber-400 text-amber-400' 
                        : 'fill-muted text-muted hover:text-muted-foreground'
                    }`} 
                  />
                </button>
              ))}
            </div>
            <div className="text-sm font-medium text-muted-foreground h-5">
              {rating === 1 && "Poor"}
              {rating === 2 && "Fair"}
              {rating === 3 && "Good"}
              {rating === 4 && "Very Good"}
              {rating === 5 && "Excellent"}
            </div>

            <div className="w-full space-y-3">
              <label className="text-sm font-medium text-foreground">Tell us more about your experience (optional)</label>
              <Textarea 
                placeholder="Dr. Smith was very helpful and listened carefully..." 
                className="resize-none h-32"
                value={comment}
                onChange={(e) => setComment(e.target.value)}
              />
            </div>

          </CardContent>
          <CardFooter className="bg-muted/30 p-6">
            <div className="flex gap-3 w-full">
              <Button variant="outline" className="flex-1" onClick={() => setLocation(`/dashboard/patient/${booking.patientId}`)}>
                Skip
              </Button>
              <Button 
                className="flex-1" 
                onClick={handleSubmit}
                disabled={createReview.isPending || rating === 0}
              >
                Submit Feedback
              </Button>
            </div>
          </CardFooter>
        </Card>

      </div>
    </Layout>
  );
}
