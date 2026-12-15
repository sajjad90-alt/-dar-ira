دار العراق V165 • 1.6.5
ابدأ بنسخة preview لتجربة مستقلة على أندرويد بجانب التطبيق القديم. لا تنتقل المشاريع تلقائياً. النسخة القياسية تحمل معرّف التطبيق القديم، وقد يمنع اختلاف توقيع التطوير تثبيتها فوقه. احتفظ بالأصل وصدّر مشاريعك قبل تغيير التثبيت.
من الواجهات الحديثة اختر V9 ثم مرجعاً أو صورة من الجهاز. اضغط إنشاء الواجهة الحديثة واختر البديل والكاميرا. زر المقارنة يعرض البديل الأول من V8 على البلان المعروض نفسه. لا تصدّر المقترح قبل اعتماده. وضع النوافذ يفحص إمكانية التوسيع فقط. قد لا يقترح تغييراً إذا لم يجد حيزاً.
المكتبة 20 مرجعاً. يتكيف V9 مع الفتحات باستخدام قواعد هندسية فوق محرك V8، مع ضبط خاص لثلاث صور 7453 و7460 و7463. المطابقة المحلية تقريبية بالألوان والحواف. إعادة فحص الرندر تتطلب الاقتصاص والكاميرا نفسيهما وتستدل من حواف الفتحات الظاهرة فقط. اللوحات تقريبية وليست اعتماداً إنشائياً.
للاستخدام اليدوي شارك الخرائط مع نص الرندر في ChatGPT أو Gemini. الربط الاختياري مشروح داخل optional-openai. لا توجد مفاتيح مرفقة.
رفع GitHub
1. ارفع dar-iraq-v165-source.zip كما هو إلى https://github.com/sajjad90-alt/-dar-ira/upload/main
2. أنشئ .github/workflows/upgrade-v165.yml في https://github.com/sajjad90-alt/-dar-ira/new/main والصق محتوى YML واحفظه.
3. شغّل Upgrade Dar Iraq v1.6.5 على main من https://github.com/sajjad90-alt/-dar-ira/actions/workflows/upgrade-v165.yml
4. يحدّث سير العمل ملفات المشروع ويبني APK قياسياً بتوقيع تطوير. نزّل dar-iraq-v165-apk من Artifacts. عند ربط Cloudflare Pages بمجلد www تأكد من https://dar-ira.pages.dev/version.txt?v=165 ثم افتح https://dar-ira.pages.dev/ أو https://dar-ira.pages.dev/dar-iraq.apk?v=165
للتطوير المحلي استخدم Node 22 و Java 21 و Android SDK 35. نفذ npm ci ثم npm test ثم npx cap add android ثم npx cap sync android واضبط versionCode 165 وversionName 1.6.5 في android/app/build.gradle. للنسخة المستقلة أضف .v165 إلى applicationId فقط وأضف V165 إلى اسم التطبيق في strings.xml. شغّل ./gradlew assembleDebug من android.
