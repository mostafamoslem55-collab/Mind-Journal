import { useState } from "react";
import { Shield, Heart, Lock, FileCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/lib/i18n";

const STORAGE_KEY = "pimedic_hipaa_ack";

interface HipaaModalProps {
  onAccept: () => void;
}

export function useHipaaAccepted() {
  return localStorage.getItem(STORAGE_KEY) === "1";
}

export function HipaaModal({ onAccept }: HipaaModalProps) {
  const { lang } = useI18n();
  const [checked, setChecked] = useState(false);

  const accept = () => {
    localStorage.setItem(STORAGE_KEY, "1");
    onAccept();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-background w-full max-w-lg rounded-2xl shadow-2xl overflow-hidden" dir={lang === "ar" ? "rtl" : "ltr"}>
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-600 to-teal-600 px-6 py-5 text-white">
          <div className="flex items-center gap-3 mb-1">
            <Shield className="h-6 w-6" />
            <span className="text-lg font-bold">
              {lang === "ar" ? "إشعار الخصوصية الطبية (HIPAA)" : "Medical Privacy Notice (HIPAA)"}
            </span>
          </div>
          <p className="text-blue-100 text-sm">
            {lang === "ar" ? "يُرجى قراءة هذا الإشعار بعناية قبل المتابعة" : "Please read this notice carefully before continuing"}
          </p>
        </div>

        <div className="p-6 space-y-4">
          {/* Points */}
          {[
            {
              icon: Lock,
              en: "Your medical information is encrypted and stored securely. Only you and your treating doctor can access it.",
              ar: "معلوماتك الطبية مشفرة ومخزنة بأمان. لا يمكن الوصول إليها إلا لك وللطبيب المعالج.",
            },
            {
              icon: Heart,
              en: "We collect your health information solely to improve the quality of medical consultations you receive.",
              ar: "نجمع معلوماتك الصحية فقط لتحسين جودة الاستشارات الطبية التي تتلقاها.",
            },
            {
              icon: FileCheck,
              en: "You have the right to access, update, or delete your health profile at any time from your dashboard.",
              ar: "يحق لك الاطلاع على ملفك الصحي أو تحديثه أو حذفه في أي وقت من لوحة التحكم.",
            },
          ].map(({ icon: Icon, en, ar }) => (
            <div key={en} className="flex gap-3 text-sm">
              <div className="mt-0.5 p-1.5 bg-blue-50 text-blue-600 rounded-lg shrink-0">
                <Icon className="h-4 w-4" />
              </div>
              <p className="text-muted-foreground leading-relaxed">{lang === "ar" ? ar : en}</p>
            </div>
          ))}

          {/* Checkbox */}
          <label className="flex items-start gap-3 cursor-pointer mt-2 p-3 rounded-xl border border-dashed hover:border-primary/50 transition-colors">
            <input
              type="checkbox"
              checked={checked}
              onChange={e => setChecked(e.target.checked)}
              className="mt-0.5 h-4 w-4 accent-primary"
            />
            <span className="text-sm font-medium">
              {lang === "ar"
                ? "أفهم وأوافق على كيفية استخدام معلوماتي الطبية على منصة PiMedic"
                : "I understand and agree to how my medical information is used on PiMedic"}
            </span>
          </label>

          <div className="flex gap-3 pt-1">
            <Button
              className="flex-1 bg-gradient-to-r from-blue-600 to-teal-600 hover:from-blue-700 hover:to-teal-700"
              disabled={!checked}
              onClick={accept}
            >
              {lang === "ar" ? "قبول والمتابعة" : "Accept & Continue"}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
