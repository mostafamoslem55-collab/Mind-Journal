import { useState } from "react";
import { MessageSquarePlus, X, CheckCircle2, ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/lib/i18n";

const CATEGORIES = [
  { value: "suggestion",      en: "Suggestion",       ar: "اقتراح" },
  { value: "bug",             en: "Bug Report",       ar: "إبلاغ عن خطأ" },
  { value: "feature_request", en: "Feature Request",  ar: "طلب ميزة" },
];

export function FeedbackButton() {
  const { lang, isRtl } = useI18n();
  const [open, setOpen]         = useState(false);
  const [category, setCategory] = useState(CATEGORIES[0].value);
  const [message, setMessage]   = useState("");
  const [sending, setSending]   = useState(false);
  const [done, setDone]         = useState(false);

  const submit = async () => {
    if (!message.trim()) return;
    setSending(true);
    try {
      await fetch("/api/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ category, message: message.trim() }),
      });
      setDone(true);
      setMessage("");
      setTimeout(() => { setDone(false); setOpen(false); }, 2800);
    } finally {
      setSending(false);
    }
  };

  const catLabel = (v: string, l: string) => {
    const c = CATEGORIES.find(x => x.value === v);
    return l === "ar" ? c?.ar : c?.en;
  };

  return (
    <>
      {/* Floating trigger button */}
      <button
        onClick={() => { setOpen(true); setDone(false); }}
        className={[
          "fixed bottom-6 z-50 flex items-center gap-2 px-4 py-3 rounded-full shadow-lg",
          "bg-primary text-primary-foreground text-sm font-medium",
          "hover:scale-105 active:scale-95 transition-transform",
          isRtl ? "left-6" : "right-6",
        ].join(" ")}
        aria-label={lang === "ar" ? "اقتراحات وملاحظات" : "Feedback"}
      >
        <MessageSquarePlus className="h-4 w-4 shrink-0" />
        <span>{lang === "ar" ? "اقتراحات" : "Feedback"}</span>
      </button>

      {/* Backdrop */}
      {open && (
        <div
          className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-end sm:items-center justify-center p-4"
          onClick={e => { if (e.target === e.currentTarget) setOpen(false); }}
        >
          <div
            dir={isRtl ? "rtl" : "ltr"}
            className="w-full max-w-md bg-background rounded-2xl shadow-2xl overflow-hidden"
          >
            {/* Header */}
            <div className="flex items-center justify-between px-5 py-4 border-b bg-muted/30">
              <div className="flex items-center gap-2">
                <MessageSquarePlus className="h-5 w-5 text-primary" />
                <span className="font-semibold text-base">
                  {lang === "ar" ? "اقتراحات وملاحظات" : "Suggestions & Feedback"}
                </span>
              </div>
              <button onClick={() => setOpen(false)} className="text-muted-foreground hover:text-foreground transition-colors">
                <X className="h-5 w-5" />
              </button>
            </div>

            {done ? (
              /* Thank-you state */
              <div className="flex flex-col items-center justify-center py-14 px-6 text-center gap-4">
                <div className="p-4 bg-emerald-50 rounded-full">
                  <CheckCircle2 className="h-10 w-10 text-emerald-500" />
                </div>
                <div>
                  <p className="text-xl font-bold text-foreground">
                    {lang === "ar" ? "شكرًا جزيلًا!" : "Thank you!"}
                  </p>
                  <p className="text-muted-foreground mt-1 text-sm">
                    {lang === "ar"
                      ? "وصلنا تعليقك وسنراجعه قريبًا."
                      : "Your feedback has been received and we'll review it soon."}
                  </p>
                </div>
              </div>
            ) : (
              /* Form */
              <div className="p-5 space-y-4">
                <p className="text-sm text-muted-foreground">
                  {lang === "ar"
                    ? "ساعدنا في تحسين PiMedic — شاركنا اقتراحاتك أو أبلغنا عن مشكلة."
                    : "Help us improve PiMedic — share an idea, report a bug, or request a feature."}
                </p>

                {/* Category selector */}
                <div className="space-y-1.5">
                  <label className="text-sm font-medium">
                    {lang === "ar" ? "نوع التعليق" : "Category"}
                  </label>
                  <div className="relative">
                    <select
                      value={category}
                      onChange={e => setCategory(e.target.value)}
                      className="w-full appearance-none rounded-lg border border-border bg-background px-3 py-2.5 text-sm pr-9 focus:outline-none focus:ring-2 focus:ring-primary/40"
                    >
                      {CATEGORIES.map(c => (
                        <option key={c.value} value={c.value}>
                          {lang === "ar" ? c.ar : c.en}
                        </option>
                      ))}
                    </select>
                    <ChevronDown className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  </div>
                </div>

                {/* Message */}
                <div className="space-y-1.5">
                  <label className="text-sm font-medium">
                    {lang === "ar" ? "الرسالة" : "Message"}
                  </label>
                  <textarea
                    value={message}
                    onChange={e => setMessage(e.target.value)}
                    rows={4}
                    placeholder={
                      lang === "ar"
                        ? `اكتب ${catLabel(category, "ar")} هنا...`
                        : `Write your ${catLabel(category, "en")?.toLowerCase()} here...`
                    }
                    className="w-full resize-none rounded-lg border border-border bg-background px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/40 placeholder:text-muted-foreground/60"
                  />
                </div>

                {/* Actions */}
                <div className="flex gap-3 pt-1">
                  <Button variant="outline" className="flex-1" onClick={() => setOpen(false)}>
                    {lang === "ar" ? "إلغاء" : "Cancel"}
                  </Button>
                  <Button
                    className="flex-1"
                    disabled={!message.trim() || sending}
                    onClick={submit}
                  >
                    {sending
                      ? (lang === "ar" ? "جارٍ الإرسال..." : "Sending...")
                      : (lang === "ar" ? "إرسال" : "Send Feedback")}
                  </Button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
