import { Layout } from "@/components/layout/Layout";
import { useI18n } from "@/lib/i18n";
import { FileText, UserCheck, Stethoscope, Coins, AlertTriangle, Ban } from "lucide-react";

const LAST_UPDATED = "May 18, 2026";
const OWNER = "Moustafa Mamdouh Mohamed";

export default function TermsOfService() {
  const { lang } = useI18n();

  if (lang === "ar") {
    return (
      <Layout>
        <div className="container py-12 max-w-3xl" dir="rtl">
          <div className="mb-10">
            <div className="inline-flex items-center gap-2 bg-primary/10 text-primary rounded-full px-4 py-1.5 text-sm font-medium mb-4">
              <FileText className="h-4 w-4" />
              قانوني
            </div>
            <h1 className="text-4xl font-bold tracking-tight mb-3">شروط الخدمة</h1>
            <p className="text-muted-foreground">آخر تحديث: {LAST_UPDATED} · المالك: {OWNER}</p>
          </div>

          <div className="space-y-10 text-sm leading-relaxed">
            <p className="text-lg text-muted-foreground leading-relaxed">
              باستخدامك منصة PiMedic فإنك توافق على الشروط والأحكام التالية بالكامل. يُرجى قراءتها بعناية قبل استخدام الخدمة.
            </p>

            <section>
              <div className="flex items-center gap-3 mb-4">
                <div className="p-2 bg-blue-50 rounded-lg"><UserCheck className="h-5 w-5 text-blue-600" /></div>
                <h2 className="text-xl font-bold">١. قواعد المرضى</h2>
              </div>
              <div className="bg-muted/30 rounded-xl p-6 space-y-3 text-muted-foreground">
                <ul className="space-y-2 list-none p-0">
                  <li className="flex gap-2"><span className="text-blue-500 mt-0.5">•</span> يجب أن يكون عمرك ١٨ عامًا على الأقل لاستخدام المنصة</li>
                  <li className="flex gap-2"><span className="text-blue-500 mt-0.5">•</span> يجب تقديم معلومات صحية دقيقة وصادقة للطبيب</li>
                  <li className="flex gap-2"><span className="text-blue-500 mt-0.5">•</span> الاستشارة عبر PiMedic لا تُغني عن زيارة الطوارئ أو الطبيب شخصيًا عند الحاجة</li>
                  <li className="flex gap-2"><span className="text-blue-500 mt-0.5">•</span> يُحظر تسجيل الجلسات أو مشاركتها دون الحصول على موافقة صريحة من الطبيب</li>
                  <li className="flex gap-2"><span className="text-blue-500 mt-0.5">•</span> المريض مسؤول عن تسديد الرسوم المحددة قبل بدء الجلسة</li>
                  <li className="flex gap-2"><span className="text-blue-500 mt-0.5">•</span> في حالة الإلغاء يجب إخطار الطبيب قبل ٢٤ ساعة على الأقل</li>
                </ul>
              </div>
            </section>

            <section>
              <div className="flex items-center gap-3 mb-4">
                <div className="p-2 bg-teal-50 rounded-lg"><Stethoscope className="h-5 w-5 text-teal-600" /></div>
                <h2 className="text-xl font-bold">٢. قواعد الأطباء</h2>
              </div>
              <div className="bg-muted/30 rounded-xl p-6 space-y-3 text-muted-foreground">
                <ul className="space-y-2 list-none p-0">
                  <li className="flex gap-2"><span className="text-teal-500 mt-0.5">•</span> يجب أن يكون الطبيب حاملًا لترخيص طبي ساري المفعول وفق قوانين بلده</li>
                  <li className="flex gap-2"><span className="text-teal-500 mt-0.5">•</span> يُحظر على الطبيب ممارسة الطب خارج نطاق تخصصه المعتمد</li>
                  <li className="flex gap-2"><span className="text-teal-500 mt-0.5">•</span> يتحمل الطبيب المسؤولية الكاملة عن دقة التشخيصات والتوصيات الطبية الصادرة منه</li>
                  <li className="flex gap-2"><span className="text-teal-500 mt-0.5">•</span> يُلزَم الطبيب بالمحافظة على سرية المعلومات الصحية للمرضى</li>
                  <li className="flex gap-2"><span className="text-teal-500 mt-0.5">•</span> يجب الحفاظ على جودة الاتصال ومستوى الجلسة المهني في جميع الأوقات</li>
                  <li className="flex gap-2"><span className="text-teal-500 mt-0.5">•</span> يُحظر طلب معلومات اتصال خارج المنصة أو استخدام بيانات المريض لأغراض تجارية</li>
                </ul>
              </div>
            </section>

            <section>
              <div className="flex items-center gap-3 mb-4">
                <div className="p-2 bg-violet-50 rounded-lg"><Coins className="h-5 w-5 text-violet-600" /></div>
                <h2 className="text-xl font-bold">٣. رسوم المدفوعات وتوزيع العائد</h2>
              </div>
              <div className="bg-muted/30 rounded-xl p-6 space-y-4 text-muted-foreground">
                <p>تُوزَّع كل مدفوعة Pi على النحو التالي:</p>
                <div className="grid grid-cols-3 gap-3 my-2">
                  {[
                    { label: "الطبيب", pct: "٨٠٪", color: "bg-teal-100 text-teal-800 border-teal-200" },
                    { label: "المنصة", pct: "١٥٪", color: "bg-violet-100 text-violet-800 border-violet-200" },
                    { label: "الخيرية", pct: "٥٪",  color: "bg-amber-100 text-amber-800 border-amber-200" },
                  ].map(item => (
                    <div key={item.label} className={`rounded-xl border p-4 text-center ${item.color}`}>
                      <div className="text-2xl font-extrabold">{item.pct}</div>
                      <div className="text-xs font-medium mt-1">{item.label}</div>
                    </div>
                  ))}
                </div>
                <ul className="space-y-2 list-none p-0 mt-3">
                  <li className="flex gap-2"><span className="text-violet-500 mt-0.5">•</span> تُحسب الرسوم على أساس سعر الطبيب لكل دقيقة مضروبًا في مدة الجلسة</li>
                  <li className="flex gap-2"><span className="text-violet-500 mt-0.5">•</span> تُحوَّل حصة الطبيب تلقائيًا فور انتهاء الجلسة وتأكيد الدفع</li>
                  <li className="flex gap-2"><span className="text-violet-500 mt-0.5">•</span> تذهب حصة الجمعية الخيرية (٥٪) تلقائيًا لمنظمات رعاية صحية معتمدة</li>
                  <li className="flex gap-2"><span className="text-violet-500 mt-0.5">•</span> جميع الأسعار بعملة Pi وقد تتغير تبعًا لتقلبات السوق</li>
                </ul>
              </div>
            </section>

            <section>
              <div className="flex items-center gap-3 mb-4">
                <div className="p-2 bg-amber-50 rounded-lg"><AlertTriangle className="h-5 w-5 text-amber-600" /></div>
                <h2 className="text-xl font-bold">٤. إخلاء المسؤولية الطبية</h2>
              </div>
              <div className="border border-amber-200 bg-amber-50/50 rounded-xl p-6 space-y-3 text-muted-foreground">
                <p className="font-semibold text-amber-900">يُرجى قراءة هذا البند بعناية:</p>
                <ul className="space-y-2 list-none p-0 text-amber-800">
                  <li className="flex gap-2"><span className="mt-0.5">•</span> PiMedic منصة تقنية لتيسير التواصل بين المرضى والأطباء وليست مزوِّدًا للرعاية الصحية</li>
                  <li className="flex gap-2"><span className="mt-0.5">•</span> لا تُعدّ الاستشارات عبر المنصة بديلًا عن الفحص الطبي الشخصي في الحالات الطارئة</li>
                  <li className="flex gap-2"><span className="mt-0.5">•</span> في حالة الطوارئ الطبية، اتصل بالإسعاف أو توجّه فورًا لأقرب مستشفى</li>
                  <li className="flex gap-2"><span className="mt-0.5">•</span> المنصة غير مسؤولة عن دقة التشخيصات أو نتائج العلاج — المسؤولية الطبية تقع على الطبيب المعالج</li>
                  <li className="flex gap-2"><span className="mt-0.5">•</span> قد يكون تقديم بعض الخدمات الطبية عبر الإنترنت محدودًا بموجب قوانين بلدك</li>
                </ul>
              </div>
            </section>

            <section>
              <div className="flex items-center gap-3 mb-4">
                <div className="p-2 bg-rose-50 rounded-lg"><Ban className="h-5 w-5 text-rose-600" /></div>
                <h2 className="text-xl font-bold">٥. السلوك المحظور</h2>
              </div>
              <div className="bg-muted/30 rounded-xl p-6 space-y-3 text-muted-foreground">
                <p>يُحظر على جميع المستخدمين (مرضى وأطباء):</p>
                <ul className="space-y-2 list-none p-0">
                  <li className="flex gap-2"><span className="text-rose-500 mt-0.5">•</span> تقديم هوية مزوّرة أو انتحال شخصية طبيب أو مريض آخر</li>
                  <li className="flex gap-2"><span className="text-rose-500 mt-0.5">•</span> استخدام المنصة لنشر محتوى مسيء أو تهديدي أو إباحي</li>
                  <li className="flex gap-2"><span className="text-rose-500 mt-0.5">•</span> محاولة الوصول غير المصرح به لبيانات مستخدمين آخرين</li>
                  <li className="flex gap-2"><span className="text-rose-500 mt-0.5">•</span> طلب أو تقديم أدوية مخدرة أو مواد محظورة قانونيًا عبر المنصة</li>
                  <li className="flex gap-2"><span className="text-rose-500 mt-0.5">•</span> التحايل على نظام الدفع أو محاولة إجراء معاملات احتيالية</li>
                  <li className="flex gap-2"><span className="text-rose-500 mt-0.5">•</span> استخراج بيانات المنصة آليًا أو استخدام برامج آلية (bots) دون إذن</li>
                </ul>
                <p className="pt-2 text-foreground font-medium">انتهاك أي من هذه الشروط يستوجب تعليق الحساب فورًا وقد يُفضي إلى اتخاذ إجراءات قانونية.</p>
              </div>
            </section>

            <section className="bg-primary/5 border border-primary/20 rounded-xl p-6">
              <h2 className="text-xl font-bold mb-3">٦. التواصل معنا</h2>
              <p className="text-muted-foreground leading-relaxed">
                لأي استفسار بشأن هذه الشروط، تواصل معنا عبر: <strong className="text-foreground">legal@pimedic.app</strong>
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
            <FileText className="h-4 w-4" />
            Legal
          </div>
          <h1 className="text-4xl font-bold tracking-tight mb-3">Terms of Service</h1>
          <p className="text-muted-foreground">Last updated: {LAST_UPDATED} · Owner: {OWNER}</p>
        </div>

        <div className="space-y-10 text-sm leading-relaxed">
          <p className="text-lg text-muted-foreground leading-relaxed">
            By using PiMedic you agree to these Terms of Service in full. Please read them carefully before using the platform.
          </p>

          <section>
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 bg-blue-50 rounded-lg"><UserCheck className="h-5 w-5 text-blue-600" /></div>
              <h2 className="text-xl font-bold">1. Patient Rules</h2>
            </div>
            <div className="bg-muted/30 rounded-xl p-6 space-y-3 text-muted-foreground">
              <ul className="space-y-2 list-none p-0">
                <li className="flex gap-2"><span className="text-blue-500 mt-0.5">•</span> You must be at least 18 years old to use the platform</li>
                <li className="flex gap-2"><span className="text-blue-500 mt-0.5">•</span> You must provide accurate and honest health information to your doctor</li>
                <li className="flex gap-2"><span className="text-blue-500 mt-0.5">•</span> PiMedic consultations do not replace in-person emergency care when needed</li>
                <li className="flex gap-2"><span className="text-blue-500 mt-0.5">•</span> Recording or sharing sessions without explicit doctor consent is prohibited</li>
                <li className="flex gap-2"><span className="text-blue-500 mt-0.5">•</span> You are responsible for paying the agreed fee before the session begins</li>
                <li className="flex gap-2"><span className="text-blue-500 mt-0.5">•</span> Cancellations must be made at least 24 hours in advance</li>
              </ul>
            </div>
          </section>

          <section>
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 bg-teal-50 rounded-lg"><Stethoscope className="h-5 w-5 text-teal-600" /></div>
              <h2 className="text-xl font-bold">2. Doctor Rules</h2>
            </div>
            <div className="bg-muted/30 rounded-xl p-6 space-y-3 text-muted-foreground">
              <ul className="space-y-2 list-none p-0">
                <li className="flex gap-2"><span className="text-teal-500 mt-0.5">•</span> You must hold a valid medical licence under the laws of your jurisdiction</li>
                <li className="flex gap-2"><span className="text-teal-500 mt-0.5">•</span> You may only practice within your registered and approved specialty</li>
                <li className="flex gap-2"><span className="text-teal-500 mt-0.5">•</span> You bear full professional responsibility for the accuracy of your diagnoses and recommendations</li>
                <li className="flex gap-2"><span className="text-teal-500 mt-0.5">•</span> You must maintain strict patient confidentiality at all times</li>
                <li className="flex gap-2"><span className="text-teal-500 mt-0.5">•</span> You must maintain professional conduct and acceptable connection quality during sessions</li>
                <li className="flex gap-2"><span className="text-teal-500 mt-0.5">•</span> Soliciting off-platform contact or using patient data for commercial purposes is prohibited</li>
              </ul>
            </div>
          </section>

          <section>
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 bg-violet-50 rounded-lg"><Coins className="h-5 w-5 text-violet-600" /></div>
              <h2 className="text-xl font-bold">3. Payment Fees & Revenue Split</h2>
            </div>
            <div className="bg-muted/30 rounded-xl p-6 space-y-4 text-muted-foreground">
              <p>Every Pi payment is distributed as follows:</p>
              <div className="grid grid-cols-3 gap-3">
                {[
                  { label: "Doctor",   pct: "80%", color: "bg-teal-100 text-teal-800 border-teal-200" },
                  { label: "Platform", pct: "15%", color: "bg-violet-100 text-violet-800 border-violet-200" },
                  { label: "Charity",  pct: "5%",  color: "bg-amber-100 text-amber-800 border-amber-200" },
                ].map(item => (
                  <div key={item.label} className={`rounded-xl border p-4 text-center ${item.color}`}>
                    <div className="text-2xl font-extrabold">{item.pct}</div>
                    <div className="text-xs font-medium mt-1">{item.label}</div>
                  </div>
                ))}
              </div>
              <ul className="space-y-2 list-none p-0 mt-2">
                <li className="flex gap-2"><span className="text-violet-500 mt-0.5">•</span> Fees are calculated as the doctor's per-minute rate multiplied by session duration</li>
                <li className="flex gap-2"><span className="text-violet-500 mt-0.5">•</span> The doctor's share is transferred automatically once the session ends and payment is confirmed</li>
                <li className="flex gap-2"><span className="text-violet-500 mt-0.5">•</span> The 5% charity share is automatically donated to approved healthcare organisations</li>
                <li className="flex gap-2"><span className="text-violet-500 mt-0.5">•</span> All prices are denominated in Pi and may vary with market conditions</li>
              </ul>
            </div>
          </section>

          <section>
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 bg-amber-50 rounded-lg"><AlertTriangle className="h-5 w-5 text-amber-600" /></div>
              <h2 className="text-xl font-bold">4. Medical Disclaimer</h2>
            </div>
            <div className="border border-amber-200 bg-amber-50/50 rounded-xl p-6 space-y-3">
              <p className="font-semibold text-amber-900">Please read this section carefully:</p>
              <ul className="space-y-2 list-none p-0 text-amber-800">
                <li className="flex gap-2"><span className="mt-0.5">•</span> PiMedic is a technology platform that facilitates communication between patients and doctors — it is not a healthcare provider</li>
                <li className="flex gap-2"><span className="mt-0.5">•</span> Online consultations are not a substitute for in-person examination in emergency situations</li>
                <li className="flex gap-2"><span className="mt-0.5">•</span> In a medical emergency, call your local emergency number or go to the nearest hospital immediately</li>
                <li className="flex gap-2"><span className="mt-0.5">•</span> PiMedic is not liable for the accuracy of any diagnosis or treatment outcome — medical liability rests with the treating doctor</li>
                <li className="flex gap-2"><span className="mt-0.5">•</span> The availability of certain telehealth services may be restricted by the laws of your country</li>
              </ul>
            </div>
          </section>

          <section>
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 bg-rose-50 rounded-lg"><Ban className="h-5 w-5 text-rose-600" /></div>
              <h2 className="text-xl font-bold">5. Prohibited Conduct</h2>
            </div>
            <div className="bg-muted/30 rounded-xl p-6 space-y-3 text-muted-foreground">
              <p>All users (patients and doctors) are strictly prohibited from:</p>
              <ul className="space-y-2 list-none p-0">
                <li className="flex gap-2"><span className="text-rose-500 mt-0.5">•</span> Providing false identity or impersonating another doctor or patient</li>
                <li className="flex gap-2"><span className="text-rose-500 mt-0.5">•</span> Using the platform to distribute abusive, threatening, or explicit content</li>
                <li className="flex gap-2"><span className="text-rose-500 mt-0.5">•</span> Attempting unauthorised access to other users' data</li>
                <li className="flex gap-2"><span className="text-rose-500 mt-0.5">•</span> Requesting or prescribing controlled substances or legally prohibited materials through the platform</li>
                <li className="flex gap-2"><span className="text-rose-500 mt-0.5">•</span> Circumventing the payment system or attempting fraudulent transactions</li>
                <li className="flex gap-2"><span className="text-rose-500 mt-0.5">•</span> Scraping platform data or operating automated bots without written permission</li>
              </ul>
              <p className="pt-2 font-medium text-foreground">Violation of any of these terms will result in immediate account suspension and may lead to legal action.</p>
            </div>
          </section>

          <section className="bg-primary/5 border border-primary/20 rounded-xl p-6">
            <h2 className="text-xl font-bold mb-3">6. Contact</h2>
            <p className="text-muted-foreground leading-relaxed">
              For any questions about these Terms, contact us at{" "}
              <strong className="text-foreground">Mostafamoslem55@gmail.com</strong>.
            </p>
          </section>
        </div>
      </div>
    </Layout>
  );
}
