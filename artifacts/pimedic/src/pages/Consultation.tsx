import { Layout } from "@/components/layout/Layout";
import { useParams } from "wouter";
import { useGetBooking, useListMessages, useSendMessage, useGetDoctor } from "@workspace/api-client-react";
import { useState, useEffect, useRef, useCallback } from "react";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Send, Clock, Globe2, ShieldAlert, Video, VideoOff, Mic, MicOff, Bot, X, Loader2, UserRound, Stethoscope, ChevronRight } from "lucide-react";
import { useI18n } from "@/lib/i18n";
import { format } from "date-fns";

// ── WebRTC hook ────────────────────────────────────────────────────────────────
function useWebRTC(bookingId: number, enabled: boolean) {
  const localVideoRef = useRef<HTMLVideoElement>(null);
  const remoteVideoRef = useRef<HTMLVideoElement>(null);
  const pcRef = useRef<RTCPeerConnection | null>(null);
  const wsRef = useRef<WebSocket | null>(null);
  const [connected, setConnected] = useState(false);
  const [videoOn, setVideoOn] = useState(true);
  const [audioOn, setAudioOn] = useState(true);
  const [localStream, setLocalStream] = useState<MediaStream | null>(null);

  const cleanup = useCallback(() => {
    localStream?.getTracks().forEach(t => t.stop());
    pcRef.current?.close();
    wsRef.current?.close();
    pcRef.current = null;
    wsRef.current = null;
  }, [localStream]);

  useEffect(() => {
    if (!enabled) return;
    let active = true;

    const start = async () => {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true }).catch(() => null);
      if (!active) return;
      if (stream && localVideoRef.current) {
        localVideoRef.current.srcObject = stream;
        setLocalStream(stream);
      }

      const pc = new RTCPeerConnection({
        iceServers: [{ urls: "stun:stun.l.google.com:19302" }, { urls: "stun:stun1.l.google.com:19302" }],
      });
      pcRef.current = pc;
      stream?.getTracks().forEach(t => pc.addTrack(t, stream));

      pc.ontrack = (e) => {
        if (remoteVideoRef.current) remoteVideoRef.current.srcObject = e.streams[0];
        setConnected(true);
      };

      const proto = window.location.protocol === "https:" ? "wss:" : "ws:";
      const ws = new WebSocket(`${proto}//${window.location.host}/api/ws?room=${bookingId}`);
      wsRef.current = ws;

      pc.onicecandidate = (e) => {
        if (e.candidate && ws.readyState === WebSocket.OPEN) {
          ws.send(JSON.stringify({ type: "ice", candidate: e.candidate }));
        }
      };

      ws.onmessage = async (ev) => {
        const msg = JSON.parse(ev.data);
        if (msg.type === "offer") {
          await pc.setRemoteDescription(new RTCSessionDescription(msg.sdp));
          const answer = await pc.createAnswer();
          await pc.setLocalDescription(answer);
          ws.send(JSON.stringify({ type: "answer", sdp: answer }));
        } else if (msg.type === "answer") {
          await pc.setRemoteDescription(new RTCSessionDescription(msg.sdp));
        } else if (msg.type === "ice") {
          await pc.addIceCandidate(new RTCIceCandidate(msg.candidate));
        }
      };

      ws.onopen = async () => {
        const offer = await pc.createOffer();
        await pc.setLocalDescription(offer);
        ws.send(JSON.stringify({ type: "offer", sdp: offer }));
      };
    };

    start();
    return () => { active = false; cleanup(); };
  }, [enabled, bookingId, cleanup]);

  const toggleVideo = () => {
    localStream?.getVideoTracks().forEach(t => { t.enabled = !videoOn; });
    setVideoOn(v => !v);
  };
  const toggleAudio = () => {
    localStream?.getAudioTracks().forEach(t => { t.enabled = !audioOn; });
    setAudioOn(a => !a);
  };

  return { localVideoRef, remoteVideoRef, connected, videoOn, audioOn, toggleVideo, toggleAudio };
}

// ── AI Doctor Panel ───────────────────────────────────────────────────────────
function AiPanel({ patientNotes, lang }: { patientNotes: string; lang: string }) {
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [streaming, setStreaming] = useState(false);
  const [country, setCountry] = useState("");

  const ask = async () => {
    if (!question.trim() || streaming) return;
    setAnswer("");
    setStreaming(true);
    try {
      const res = await fetch("/api/ai/assist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question, patientContext: patientNotes, patientCountry: country }),
      });
      const reader = res.body?.getReader();
      const decoder = new TextDecoder();
      if (!reader) return;
      let buf = "";
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buf += decoder.decode(value, { stream: true });
        const lines = buf.split("\n\n");
        buf = lines.pop() ?? "";
        for (const line of lines) {
          if (line.startsWith("data: ")) {
            try {
              const data = JSON.parse(line.slice(6));
              if (data.content) setAnswer(a => a + data.content);
              if (data.done || data.error) { setStreaming(false); }
            } catch { /* ignore */ }
          }
        }
      }
    } catch { /* ignore */ }
    setStreaming(false);
  };

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center gap-2 px-4 py-3 border-b bg-violet-50 shrink-0">
        <Bot className="h-5 w-5 text-violet-600" />
        <div>
          <p className="font-semibold text-violet-900 text-sm">{lang === "ar" ? "مساعد AI الطبي" : "Medical AI Assistant"}</p>
          <p className="text-[10px] text-violet-600">{lang === "ar" ? "مدعوم بـ Claude • للأطباء فقط" : "Powered by Claude • Doctors only"}</p>
        </div>
      </div>

      <div className="p-3 border-b space-y-2 shrink-0">
        <Input
          placeholder={lang === "ar" ? "بلد المريض (اختياري)" : "Patient's country (optional)"}
          className="h-8 text-sm"
          value={country}
          onChange={e => setCountry(e.target.value)}
        />
      </div>

      <ScrollArea className="flex-1 p-3">
        {answer ? (
          <div className="text-sm leading-relaxed whitespace-pre-wrap text-foreground">
            {answer}
            {streaming && <span className="inline-block w-1.5 h-4 bg-violet-500 animate-pulse ml-1 rounded-sm" />}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center h-32 text-center text-muted-foreground text-xs px-4">
            <Bot className="h-8 w-8 mb-2 opacity-30" />
            {lang === "ar"
              ? "اسأل عن خيارات العلاج، الأدوية، أو الإرشادات الطبية"
              : "Ask about treatment options, medications, or medical guidelines for this patient"}
          </div>
        )}
      </ScrollArea>

      <div className="p-3 border-t space-y-2 shrink-0">
        <Textarea
          placeholder={lang === "ar" ? "اسأل مساعد AI..." : "Ask the AI assistant..."}
          className="resize-none text-sm min-h-[70px]"
          value={question}
          onChange={e => setQuestion(e.target.value)}
          onKeyDown={e => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); ask(); } }}
        />
        <Button size="sm" className="w-full bg-violet-600 hover:bg-violet-700" onClick={ask} disabled={streaming || !question.trim()}>
          {streaming ? <><Loader2 className="h-3 w-3 animate-spin mr-2" />{lang === "ar" ? "جارٍ التفكير..." : "Thinking..."}</> : <>{lang === "ar" ? "اسأل Claude" : "Ask Claude"}</>}
        </Button>
      </div>
    </div>
  );
}

// ── Main Consultation ─────────────────────────────────────────────────────────
export default function Consultation() {
  const { bookingId } = useParams<{ bookingId: string }>();
  const id = parseInt(bookingId || "0", 10);
  const { lang, isRtl } = useI18n();

  const { data: booking } = useGetBooking(id);
  const { data: doctor } = useGetDoctor(booking?.doctorId ?? 0, { query: { enabled: !!booking?.doctorId, queryKey: ["doctor", booking?.doctorId] } });
  const { data: messages, refetch } = useListMessages(id);
  const sendMessage = useSendMessage();

  const [text, setText] = useState("");
  const [role, setRole] = useState<"patient" | "doctor">("patient");
  const [showAi, setShowAi] = useState(false);
  const [doctorNote, setDoctorNote] = useState("");
  const [savingNote, setSavingNote] = useState(false);
  const [noteSaved, setNoteSaved] = useState(false);
  const [timeLeft, setTimeLeft] = useState(0);
  const scrollRef = useRef<HTMLDivElement>(null);

  const isVideo = booking?.sessionType === "video";
  const { localVideoRef, remoteVideoRef, connected, videoOn, audioOn, toggleVideo, toggleAudio } =
    useWebRTC(id, isVideo);

  useEffect(() => {
    const interval = setInterval(() => refetch(), 3000);
    return () => clearInterval(interval);
  }, [refetch]);

  useEffect(() => {
    if (booking) setTimeLeft(booking.durationMinutes * 60);
  }, [booking]);

  useEffect(() => {
    if (timeLeft <= 0) return;
    const t = setTimeout(() => setTimeLeft(s => s - 1), 1000);
    return () => clearTimeout(t);
  }, [timeLeft]);

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [messages]);

  const formatTime = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim()) return;
    sendMessage.mutate(
      { bookingId: id, data: { senderRole: role, senderName: role === "patient" ? "Patient" : (doctor?.name ?? "Doctor"), text, translateTo: role === "patient" ? "ar" : "en" } },
      { onSuccess: () => { setText(""); refetch(); } }
    );
  };

  return (
    <Layout>
      <div className={`container py-4 flex flex-col gap-3 max-w-6xl ${isVideo || showAi ? "h-[calc(100dvh-4rem)]" : ""}`}>

        {/* Header */}
        <div className="bg-card border rounded-xl p-3 flex items-center justify-between shadow-sm shrink-0">
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold text-sm shrink-0">
              {doctor?.name.charAt(0)}
            </div>
            <div>
              <h2 className="font-bold text-sm">{lang === "ar" ? doctor?.nameAr : doctor?.name}</h2>
              <div className="flex items-center text-xs text-emerald-600 font-medium gap-1">
                <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse" />
                {lang === "ar" ? "جلسة نشطة" : "Active Session"}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Role toggle */}
            <div className="flex items-center gap-1 bg-muted rounded-lg p-1">
              <button onClick={() => setRole("patient")} className={`flex items-center gap-1 px-2 py-1 rounded-md text-xs font-medium transition-colors ${role === "patient" ? "bg-background shadow text-foreground" : "text-muted-foreground"}`}>
                <UserRound className="h-3 w-3" />{lang === "ar" ? "مريض" : "Patient"}
              </button>
              <button onClick={() => setRole("doctor")} className={`flex items-center gap-1 px-2 py-1 rounded-md text-xs font-medium transition-colors ${role === "doctor" ? "bg-background shadow text-foreground" : "text-muted-foreground"}`}>
                <Stethoscope className="h-3 w-3" />{lang === "ar" ? "طبيب" : "Doctor"}
              </button>
            </div>

            <div className="flex items-center gap-1.5 bg-primary/10 text-primary px-3 py-1.5 rounded-full font-mono text-sm font-medium">
              <Clock className="h-3.5 w-3.5" />{formatTime(timeLeft)}
            </div>

            {role === "doctor" && (
              <Button variant={showAi ? "default" : "outline"} size="sm" className={`gap-1.5 ${showAi ? "bg-violet-600 hover:bg-violet-700 border-violet-600" : ""}`} onClick={() => setShowAi(v => !v)}>
                <Bot className="h-4 w-4" />{lang === "ar" ? "AI طبي" : "AI Assist"}
              </Button>
            )}
          </div>
        </div>

        <div className={`flex gap-3 min-h-0 ${isVideo || showAi ? "flex-1" : ""}`}>
          {/* Left: video + chat */}
          <div className={`flex flex-col gap-3 min-h-0 ${showAi && role === "doctor" ? "flex-1" : "w-full"}`}>
            {/* Video */}
            {isVideo && (
              <div className="relative bg-black rounded-xl overflow-hidden aspect-video shrink-0">
                <video ref={remoteVideoRef} autoPlay playsInline className="w-full h-full object-cover" />
                {!connected && (
                  <div className="absolute inset-0 flex flex-col items-center justify-center text-white/60 gap-2">
                    <Video className="h-12 w-12" />
                    <p className="text-sm">{lang === "ar" ? "في انتظار الطرف الآخر..." : "Waiting for the other participant..."}</p>
                  </div>
                )}
                {/* Local pip */}
                <div className="absolute bottom-3 right-3 w-28 aspect-video bg-black rounded-lg overflow-hidden border-2 border-white/20">
                  <video ref={localVideoRef} autoPlay playsInline muted className="w-full h-full object-cover" />
                </div>
                {/* Controls */}
                <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-2">
                  <Button size="icon" variant="secondary" className="h-9 w-9 bg-black/60 border-white/20 text-white hover:bg-black/80" onClick={toggleVideo}>
                    {videoOn ? <Video className="h-4 w-4" /> : <VideoOff className="h-4 w-4 text-red-400" />}
                  </Button>
                  <Button size="icon" variant="secondary" className="h-9 w-9 bg-black/60 border-white/20 text-white hover:bg-black/80" onClick={toggleAudio}>
                    {audioOn ? <Mic className="h-4 w-4" /> : <MicOff className="h-4 w-4 text-red-400" />}
                  </Button>
                </div>
              </div>
            )}

            {/* Chat */}
            <Card className="flex flex-col min-h-0 shadow-md overflow-hidden" style={{ flex: isVideo ? "1" : undefined, height: isVideo ? undefined : "calc(100vh - 12rem)" }}>
              <div className="bg-muted/40 px-3 py-2 text-center text-xs text-muted-foreground border-b flex items-center justify-center gap-1.5 shrink-0">
                <ShieldAlert className="h-3 w-3" />
                {lang === "ar" ? "دردشة طبية مشفرة • مع ترجمة تلقائية بالذكاء الاصطناعي" : "Encrypted medical chat • AI auto-translation enabled"}
              </div>

              <div className="flex-1 overflow-y-auto p-4" ref={scrollRef}>
                <div className="space-y-5">
                  {messages?.map((msg) => {
                    const isMe = msg.senderRole === role;
                    const isPatient = msg.senderRole === "patient";
                    return (
                      <div key={msg.id} className={`flex flex-col ${isMe ? "items-end" : "items-start"}`}>
                        <span className="text-[10px] text-muted-foreground mb-1 px-1">
                          {isPatient ? (lang === "ar" ? "مريض" : "Patient") : (lang === "ar" ? "طبيب" : "Doctor")} • {format(new Date(msg.createdAt), "HH:mm")}
                        </span>
                        <div className={`max-w-[80%] rounded-2xl p-3 ${isMe ? "bg-primary text-primary-foreground rounded-tr-sm" : "bg-muted rounded-tl-sm"}`}>
                          <p className="text-sm">{msg.text}</p>
                          {msg.translatedText && (
                            <div className={`mt-2 pt-2 border-t text-xs ${isMe ? "border-primary-foreground/20" : "border-border"}`}>
                              <div className="flex items-center gap-1 opacity-60 mb-1 font-medium uppercase tracking-wider">
                                <Globe2 className="h-3 w-3" />
                                {lang === "ar" ? "الترجمة" : "Translation"}
                              </div>
                              <p className="opacity-85">{msg.translatedText}</p>
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                  {!messages?.length && (
                    <div className="text-center text-muted-foreground text-sm py-10">
                      {lang === "ar" ? "لا رسائل بعد. ابدأ المحادثة." : "No messages yet. Start the conversation."}
                    </div>
                  )}
                </div>
              </div>

              <form onSubmit={handleSend} className="p-3 border-t bg-card shrink-0">
                <div className="flex gap-2">
                  <Input
                    placeholder={lang === "ar" ? "اكتب رسالتك..." : "Type your message..."}
                    className="flex-1 bg-muted/50 border-transparent focus-visible:bg-background"
                    value={text}
                    onChange={e => setText(e.target.value)}
                    dir={isRtl ? "rtl" : "ltr"}
                  />
                  <Button type="submit" size="icon" disabled={!text.trim() || sendMessage.isPending}>
                    <Send className={`h-4 w-4 ${isRtl ? "rotate-180" : ""}`} />
                  </Button>
                </div>
                <p className="text-[10px] text-muted-foreground mt-1.5 text-center">
                  {role === "patient"
                    ? (lang === "ar" ? "رسائلك ستُترجم تلقائيًا إلى العربية للطبيب" : "Your messages are auto-translated to Arabic for the doctor")
                    : (lang === "ar" ? "رسائلك ستُترجم تلقائيًا إلى الإنجليزية للمريض" : "Your messages are auto-translated to English for the patient")}
                </p>
              </form>
            </Card>
          </div>

          {/* Right: AI panel + Notes panel */}
          {role === "doctor" && (showAi || true) && (
            <div className="flex flex-col gap-3 w-80 shrink-0">
              {/* Doctor notes */}
              <div className="border rounded-xl bg-card shadow-sm overflow-hidden">
                <div className="flex items-center gap-2 px-3 py-2.5 border-b bg-teal-50">
                  <ChevronRight className="h-4 w-4 text-teal-600" />
                  <span className="font-semibold text-teal-900 text-sm">
                    {lang === "ar" ? "ملاحظات الطبيب" : "Consultation Notes"}
                  </span>
                  {noteSaved && <span className="text-xs text-teal-600 ml-auto">{lang === "ar" ? "تم الحفظ ✓" : "Saved ✓"}</span>}
                </div>
                <div className="p-3 space-y-2">
                  <textarea
                    className="w-full resize-none text-sm border rounded-lg p-2.5 min-h-[120px] bg-muted/30 focus:outline-none focus:ring-1 focus:ring-primary"
                    placeholder={lang === "ar" ? "أضف ملاحظاتك وتوصياتك للمريض..." : "Add your diagnosis, notes, and recommendations for the patient..."}
                    value={doctorNote}
                    onChange={e => { setDoctorNote(e.target.value); setNoteSaved(false); }}
                  />
                  <Button
                    size="sm"
                    className="w-full bg-teal-600 hover:bg-teal-700 gap-1.5"
                    disabled={savingNote || !doctorNote.trim()}
                    onClick={async () => {
                      setSavingNote(true);
                      await fetch(`/api/bookings/${id}/notes`, {
                        method: "PATCH",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({ consultationNotes: doctorNote }),
                      });
                      setSavingNote(false);
                      setNoteSaved(true);
                    }}
                  >
                    {savingNote ? (lang === "ar" ? "جارٍ الحفظ..." : "Saving...") : (lang === "ar" ? "حفظ الملاحظات" : "Save Notes")}
                  </Button>
                </div>
              </div>

              {/* AI panel */}
              {showAi && (
                <div className="flex-1 flex flex-col border rounded-xl bg-card shadow-md overflow-hidden min-h-0" style={{ maxHeight: "380px" }}>
                  <div className="flex items-center justify-between px-3 py-2 border-b bg-violet-50 shrink-0">
                    <div className="flex items-center gap-1.5 text-violet-800 font-semibold text-sm">
                      <Bot className="h-4 w-4" />
                      {lang === "ar" ? "مساعد AI" : "AI Assistant"}
                    </div>
                    <button onClick={() => setShowAi(false)} className="text-violet-400 hover:text-violet-700">
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                  <div className="flex-1 min-h-0">
                    <AiPanel patientNotes={booking?.notes ?? ""} lang={lang} />
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
}
