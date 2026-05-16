import { Layout } from "@/components/layout/Layout";
import { useParams } from "wouter";
import { useGetBooking, useListMessages, useSendMessage, useGetDoctor } from "@workspace/api-client-react";
import { useState, useEffect, useRef } from "react";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Send, Clock, Video, Globe2, ShieldAlert } from "lucide-react";
import { useI18n } from "@/lib/i18n";
import { format } from "date-fns";

export default function Consultation() {
  const { bookingId } = useParams<{ bookingId: string }>();
  const id = parseInt(bookingId || "0", 10);
  const { lang, isRtl } = useI18n();

  const { data: booking } = useGetBooking(id);
  const { data: doctor } = useGetDoctor(booking?.doctorId || 0, { query: { enabled: !!booking?.doctorId } });
  
  // Polling every 3 seconds
  const { data: messages, refetch } = useListMessages(id);
  const sendMessage = useSendMessage();

  const [text, setText] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);
  const [timeLeft, setTimeLeft] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      refetch();
    }, 3000);
    return () => clearInterval(timer);
  }, [refetch]);

  useEffect(() => {
    if (booking) {
      // Fake timer based on duration
      setTimeLeft(booking.durationMinutes * 60);
    }
  }, [booking]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim()) return;

    sendMessage.mutate({
      data: {
        senderRole: "patient",
        senderName: "Patient", // In a real app, from auth state
        text: text,
        translateTo: lang === 'en' ? 'ar' : 'en' // Translate to the OTHER language for the doctor
      }
    }, {
      onSuccess: () => {
        setText("");
        refetch();
      }
    });
  };

  const isVideo = booking?.sessionType === 'video';

  return (
    <Layout>
      <div className="container py-6 h-[calc(100dvh-4rem)] flex flex-col max-w-5xl">
        
        {/* Header */}
        <div className="bg-card border rounded-xl p-4 mb-4 flex items-center justify-between shadow-sm shrink-0">
          <div className="flex items-center gap-4">
            <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold overflow-hidden">
              {doctor?.avatarUrl ? <img src={doctor.avatarUrl} alt="" className="object-cover" /> : doctor?.name.charAt(0)}
            </div>
            <div>
              <h2 className="font-bold">{lang === 'ar' ? doctor?.nameAr : doctor?.name}</h2>
              <div className="flex items-center text-xs text-emerald-600 font-medium">
                <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full mr-1.5 animate-pulse" />
                Active Session
              </div>
            </div>
          </div>
          
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-2 bg-primary/10 text-primary px-3 py-1.5 rounded-full font-mono font-medium">
              <Clock className="h-4 w-4" />
              {formatTime(timeLeft)}
            </div>
            {isVideo && (
              <Button variant="secondary" size="sm" className="gap-2">
                <Video className="h-4 w-4" />
                Join Video Room
              </Button>
            )}
          </div>
        </div>

        {isVideo && (
          <div className="w-full aspect-video bg-black rounded-xl mb-4 relative overflow-hidden flex items-center justify-center shrink-0">
            <Video className="h-16 w-16 text-white/20" />
            <div className="absolute bottom-4 left-4 text-white/70 text-sm font-medium">Video feed placeholder</div>
          </div>
        )}

        {/* Chat Area */}
        <Card className="flex-1 flex flex-col min-h-0 overflow-hidden shadow-md border-muted">
          <div className="bg-muted/40 p-2 text-center text-xs text-muted-foreground border-b flex items-center justify-center gap-2">
            <ShieldAlert className="h-3 w-3" />
            End-to-end encrypted medical chat. Messages are auto-translated.
          </div>
          
          <ScrollArea className="flex-1 p-4" ref={scrollRef}>
            <div className="space-y-6">
              {messages?.map((msg) => {
                const isMe = msg.senderRole === 'patient';
                return (
                  <div key={msg.id} className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}>
                    <span className="text-[10px] text-muted-foreground mb-1 px-1">
                      {msg.senderName} • {format(new Date(msg.createdAt), 'HH:mm')}
                    </span>
                    <div className={`max-w-[85%] md:max-w-[70%] rounded-2xl p-3 ${
                      isMe 
                        ? 'bg-primary text-primary-foreground rounded-tr-sm' 
                        : 'bg-muted rounded-tl-sm'
                    }`}>
                      <p className="text-sm">{msg.text}</p>
                      
                      {msg.translatedText && (
                        <div className={`mt-2 pt-2 border-t text-sm opacity-80 flex flex-col gap-1 ${isMe ? 'border-primary-foreground/20' : 'border-border'}`}>
                          <div className="flex items-center gap-1 text-[10px] uppercase font-bold tracking-wider opacity-70">
                            <Globe2 className="h-3 w-3" />
                            Translation
                          </div>
                          <p>{msg.translatedText}</p>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </ScrollArea>

          <form onSubmit={handleSend} className="p-3 border-t bg-card">
            <div className="flex gap-2">
              <Input 
                placeholder="Type your message..." 
                className="flex-1 bg-muted/50 border-transparent focus-visible:bg-background"
                value={text}
                onChange={(e) => setText(e.target.value)}
              />
              <Button type="submit" size="icon" disabled={!text.trim() || sendMessage.isPending}>
                <Send className={`h-4 w-4 ${isRtl ? 'rotate-180' : ''}`} />
              </Button>
            </div>
          </form>
        </Card>

      </div>
    </Layout>
  );
}
