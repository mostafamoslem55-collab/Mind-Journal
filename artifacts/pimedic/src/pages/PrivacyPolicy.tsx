import { Layout } from "@/components/layout/Layout";
import { useI18n } from "@/lib/i18n";
import { Shield, Database, CreditCard, Share2, Lock } from "lucide-react";

const LAST_UPDATED = "May 18, 2026";
const OWNER = "Moustafa Mamdouh Mohamed";

export default function PrivacyPolicy() {
  const { lang, isRtl } = useI18n();

  if (lang === "ar") {
    return (
      <Layout>
        <div className="container py-12 max-w-3xl" dir="rtl">
          <div className="mb-10">
            <div className="inline-flex items-center gap-2 bg-primary/10 text-primary rounded-full px-4 py-1.5 text-sm font-medium mb-4">
              <Shield className="h-4 w-4" />
              سياسة الخصوصية
            </div>
            <h1 className="text-4xl font-bold tracking-tight mb-3">سياسة الخصوصية</h1>
            <p className="text-muted-foreground">آخر تحديث: {LAST_UPDATED} · المالك: {OWNER}</p>
          </div>

          <div className="prose prose-neutral dark:prose-invert max-w-none space-y-10">
            <p className="text-lg text-muted-foreground leading-relaxed">
              تُوضّح سياسة الخصوصية هذه كيفية جمع PiMedic للبيانات واستخدامها وحمايتها. باستخدامك للمنصة فإنك توافق على الممارسات الموضّحة أدناه.
            </p>

            <section>
              <div className="flex items-center gap-3 mb-4">
                <div className="p-2 bg-blue-50 rounded-lg"><Database className="h-5 w-5 text-blue-600" /></div>
                <h2 className="text-xl font-bold m-0">١. البيانات التي نجمعها</h2>
              </div>
              <div className="bg-muted/30 rounded-xl p-6 space-y-3 text-sm leading-relaxed">
                <p className="font-semibold text-foreground">عند التسجيل والاستخدام نجمع:</p>
                <ul className="space-y-2 text-muted-foreground list-none p-0">
                  <li className="flex gap-2"><span className="text-primary mt-1">•</span> الاسم الكامل وعنوان البريد الإلكتروني ورقم الهاتف</li>
                  <li className="flex gap-2"><span className="text-primary mt-1">•</span> ملف تعريف المريض أو الطبيب حسب نوع الحساب</li>
                  <li className="flex gap-2"><span className="text-primary mt-1">•</span> سجل الحجوزات والجلسات على المنصة</li>
                  <li className="flex gap-2"><span className="text-primary mt-1">•</span> بيانات الاستخدام وسجلات الجلسات لأغراض التحسين</li>
                  <li className="flex gap-2"><span className="text-primary mt-1">•</span> عنوان IP ونوع المتصفح لأغراض الأمان</li>
                </ul>
              </div>
            </section>

            <section>
              <div className="flex items-center gap-3 mb-4">
                <div className="p-2 bg-rose-50 rounded-lg"><Lock className="h-5 w-5 text-rose-600" /></div>
                <h2 className="text-xl font-bold m-0">٢. حماية البيانات الطبية</h2>
              </div>
              <div className="bg-muted/30 rounded-xl p-6 space-y-3 text-sm leading-relaxed text-muted-foreground">
                <p>نُدرك الطابع الحساس للغاية للمعلومات الطبية ونلتزم بما يلي:</p>
                <ul className="space-y-2 list-none p-0">
                  <li className="flex gap-2"><span className="text-rose-500 mt-1">•</span> تُشفَّر جميع المحادثات بين المريض والطبيب أثناء النقل وعند التخزين</li>
                  <li className="flex gap-2"><span className="text-rose-500 mt-1">•</span> لا يحق لأي موظف في PiMedic الاطلاع على محتوى الجلسات الطبية</li>
                  <li className="flex gap-2"><span className="text-rose-500 mt-1">•</span> تُحذف بيانات المحادثات تلقائيًا بعد ٩٠ يومًا من انتهاء الجلسة ما لم يطلب المستخدم الاحتفاظ بها</li>
                  <li className="flex gap-2"><span className="text-rose-500 mt-1">•</span> تخضع جميع الأطباء المسجلين لاتفاقية سرية صارمة</li>
                  <li className="flex gap-2"><span className="text-rose-500 mt-1">•</span> لا تُستخدم بياناتك الطبية في التدريب على الذكاء الاصطناعي دون موافقتك الصريحة</li>
                </ul>
              </div>
            </section>

            <section>
              <div className="flex items-center gap-3 mb-4">
                <div className="p-2 bg-violet-50 rounded-lg"><CreditCard className="h-5 w-5 text-violet-600" /></div>
                <h2 className="text-xl font-bold m-0">٣. بيانات مدفوعات Pi</h2>
              </div>
              <div className="bg-muted/30 rounded-xl p-6 space-y-3 text-sm leading-relaxed text-muted-foreground">
                <ul className="space-y-2 list-none p-0">
                  <li className="flex gap-2"><span className="text-violet-500 mt-1">•</span> تتم معالجة المدفوعات عبر شبكة Pi المشفّرة ولا نخزّن مفاتيح المحفظة الخاصة أبدًا</li>
                  <li className="flex gap-2"><span className="text-violet-500 mt-1">•</span> نحتفظ فقط بمعرّف المعاملة (Transaction ID) لأغراض إثبات الدفع وحل النزاعات</li>
                  <li className="flex gap-2"><span className="text-violet-500 mt-1">•</span> يمكنك مراجعة سجل مدفوعاتك في أي وقت من لوحة تحكم المريض</li>
                  <li className="flex gap-2"><span className="text-violet-500 mt-1">•</span> لا نُجري أي عمليات استرداد للرسوم عبر منصتنا — تتم عبر شبكة Pi مباشرةً وفق سياساتها</li>
                </ul>
              </div>
            </section>

            <section>
              <div className="flex items-center gap-3 mb-4">
                <div className="p-2 bg-amber-50 rounded-lg"><Share2 className="h-5 w-5 text-amber-600" /></div>
                <h2 className="text-xl font-bold m-0">٤. مشاركة البيانات</h2>
              </div>
              <div className="bg-muted/30 rounded-xl p-6 space-y-3 text-sm leading-relaxed text-muted-foreground">
                <p className="font-semibold text-foreground">لا نبيع بياناتك الشخصية لأي طرف ثالث. نشارك البيانات فقط في الحالات التالية:</p>
                <ul className="space-y-2 list-none p-0">
                  <li className="flex gap-2"><span className="text-amber-500 mt-1">•</span><span><strong className="text-foreground">الطبيب المعالج:</strong> يصل الطبيب فقط إلى البيانات المتعلقة بجلساته مع المريض</span></li>
                  <li className="flex gap-2"><span className="text-amber-500 mt-1">•</span><span><strong className="text-foreground">الجهات التقنية:</strong> نستخدم خدمات بنية تحتية موثوقة (استضافة، قواعد بيانات) ملتزمة باتفاقيات سرية صارمة</span></li>
                  <li className="flex gap-2"><span className="text-amber-500 mt-1">•</span><span><strong className="text-foreground">الالتزامات القانونية:</strong> قد نُفصح عن البيانات استجابةً لأوامر قضائية نافذة فقط</span></li>
                  <li className="flex gap-2"><span className="text-amber-500 mt-1">•</span><span><strong className="text-foreground">إحصاءات مجهولة الهوية:</strong> نشارك بيانات إجمالية مجهولة الهوية لأغراض البحث الطبي دون أي تعريف شخصي</span></li>
                </ul>
              </div>
            </section>

            <section className="bg-primary/5 border border-primary/20 rounded-xl p-6">
              <h2 className="text-xl font-bold mb-3">٥. حقوقك</h2>
              <p className="text-sm text-muted-foreground leading-relaxed">
                يحق لك طلب الاطلاع على بياناتك أو تصحيحها أو حذفها في أي وقت. للتواصل معنا بشأن أي طلب يتعلق بخصوصيتك، تواصل عبر: <strong className="text-foreground">privacy@pimedic.app</strong>
              </p>
            </section>
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="container py-12 max-w-3xl">
        <div className="mb-10">
          <div className="inline-flex items-center gap-2 bg-primary/10 text-primary rounded-full px-4 py-1.5 text-sm font-medium mb-4">
            <Shield className="h-4 w-4" />
            Legal
          </div>
          <h1 className="text-4xl font-bold tracking-tight mb-3">Privacy Policy</h1>
          <p className="text-muted-foreground">Last updated: {LAST_UPDATED} · Owner: {OWNER}</p>
        </div>

        <div className="space-y-10 text-sm leading-relaxed">
          <p className="text-lg text-muted-foreground leading-relaxed">
            This Privacy Policy explains how PiMedic collects, uses, and protects your information. By using the platform you agree to the practices described below.
          </p>

          <section>
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 bg-blue-50 rounded-lg"><Database className="h-5 w-5 text-blue-600" /></div>
              <h2 className="text-xl font-bold">1. Data We Collect</h2>
            </div>
            <div className="bg-muted/30 rounded-xl p-6 space-y-3">
              <p className="font-semibold text-foreground">When you register and use PiMedic we collect:</p>
              <ul className="space-y-2 text-muted-foreground list-none p-0">
                <li className="flex gap-2"><span className="text-primary mt-0.5">•</span> Full name, email address, and phone number</li>
                <li className="flex gap-2"><span className="text-primary mt-0.5">•</span> Patient or doctor profile information depending on your account type</li>
                <li className="flex gap-2"><span className="text-primary mt-0.5">•</span> Booking history and session records on the platform</li>
                <li className="flex gap-2"><span className="text-primary mt-0.5">•</span> Usage data and session logs for service improvement</li>
                <li className="flex gap-2"><span className="text-primary mt-0.5">•</span> IP address and browser type for security purposes</li>
              </ul>
            </div>
          </section>

          <section>
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 bg-rose-50 rounded-lg"><Lock className="h-5 w-5 text-rose-600" /></div>
              <h2 className="text-xl font-bold">2. Medical Data Protection</h2>
            </div>
            <div className="bg-muted/30 rounded-xl p-6 space-y-3 text-muted-foreground">
              <p>We treat medical information with the highest level of sensitivity and commit to the following:</p>
              <ul className="space-y-2 list-none p-0">
                <li className="flex gap-2"><span className="text-rose-500 mt-0.5">•</span> All patient–doctor communications are encrypted in transit and at rest</li>
                <li className="flex gap-2"><span className="text-rose-500 mt-0.5">•</span> No PiMedic employee may access the content of medical sessions</li>
                <li className="flex gap-2"><span className="text-rose-500 mt-0.5">•</span> Conversation data is automatically deleted 90 days after a session ends unless you request retention</li>
                <li className="flex gap-2"><span className="text-rose-500 mt-0.5">•</span> All registered doctors are bound by a strict confidentiality agreement</li>
                <li className="flex gap-2"><span className="text-rose-500 mt-0.5">•</span> Your medical data is never used to train AI models without your explicit consent</li>
              </ul>
            </div>
          </section>

          <section>
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 bg-violet-50 rounded-lg"><CreditCard className="h-5 w-5 text-violet-600" /></div>
              <h2 className="text-xl font-bold">3. Pi Payment Data</h2>
            </div>
            <div className="bg-muted/30 rounded-xl p-6 space-y-3 text-muted-foreground">
              <ul className="space-y-2 list-none p-0">
                <li className="flex gap-2"><span className="text-violet-500 mt-0.5">•</span> Payments are processed on the encrypted Pi Network — we never store private wallet keys</li>
                <li className="flex gap-2"><span className="text-violet-500 mt-0.5">•</span> We retain only the Transaction ID to confirm payment and resolve disputes</li>
                <li className="flex gap-2"><span className="text-violet-500 mt-0.5">•</span> Your full payment history is accessible at any time from the Patient Dashboard</li>
                <li className="flex gap-2"><span className="text-violet-500 mt-0.5">•</span> Refunds are not processed through our platform — they follow the Pi Network's own policies</li>
              </ul>
            </div>
          </section>

          <section>
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 bg-amber-50 rounded-lg"><Share2 className="h-5 w-5 text-amber-600" /></div>
              <h2 className="text-xl font-bold">4. Data Sharing</h2>
            </div>
            <div className="bg-muted/30 rounded-xl p-6 space-y-3 text-muted-foreground">
              <p className="font-semibold text-foreground">We do not sell your personal data. We share data only in the following cases:</p>
              <ul className="space-y-2 list-none p-0">
                <li className="flex gap-2"><span className="text-amber-500 mt-0.5">•</span><span><strong className="text-foreground">Your treating doctor:</strong> the doctor accesses only data from their own sessions with you</span></li>
                <li className="flex gap-2"><span className="text-amber-500 mt-0.5">•</span><span><strong className="text-foreground">Technical service providers:</strong> trusted infrastructure partners (hosting, database) operating under strict confidentiality agreements</span></li>
                <li className="flex gap-2"><span className="text-amber-500 mt-0.5">•</span><span><strong className="text-foreground">Legal obligations:</strong> we may disclose data only in response to valid court orders</span></li>
                <li className="flex gap-2"><span className="text-amber-500 mt-0.5">•</span><span><strong className="text-foreground">Anonymised statistics:</strong> aggregate anonymised data may be shared for medical research with no personal identifiers</span></li>
              </ul>
            </div>
          </section>

          <section className="bg-primary/5 border border-primary/20 rounded-xl p-6">
            <h2 className="text-xl font-bold mb-3">5. Your Rights</h2>
            <p className="text-muted-foreground leading-relaxed">
              You may request access to, correction of, or deletion of your data at any time. For any privacy-related request, contact us at{" "}
              <strong className="text-foreground">Mostafamoslem55@gmail.com</strong>.
            </p>
          </section>
        </div>
      </div>
    </Layout>
  );
}
