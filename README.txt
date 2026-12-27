دراسة تايم — التلخيص عبر Gemini وFirebase

الملفات
index.html                  التطبيق كاملًا
functions/index.js          دالة التلخيص
functions/package.json      متطلبات الدالة
firebase.json               إعداد نشر الدالة

المتطلبات
Node.js 22 ومشروع Firebase الذي يستخدمه التطبيق.
يلزم تفعيل Firebase Authentication بطريقة Email/Password وقاعدة Realtime Database للتطبيق الأصلي.
نشر Cloud Functions يتطلب خطة Blaze وقد يترتب عليه رسوم.
أنشئ مفتاح Gemini من https://aistudio.google.com/apikey
تتوفر حصة مجانية لبعض النماذج وفق المنطقة وحدود الاستخدام.

من داخل هذا المجلد نفذ الأوامر التالية.
استبدل PROJECT_ID بمعرّف مشروع Firebase الخاص بك.

npm install --prefix functions
npx firebase-tools login
npx firebase-tools functions:secrets:set GEMINI_API_KEY --project PROJECT_ID
npx firebase-tools deploy --only functions:summarizeLesson --project PROJECT_ID

أدخل مفتاح Gemini عند الطلب.
ارفع index.html إلى استضافتك الحالية أو افتحه للاختبار.
يجب أن يشير firebaseConfig داخل HTML إلى مشروع Firebase نفسه.
معرّف المشروع الموجود في النسخة المرفقة stud-2bd46 مأخوذ من تطبيقك الأصلي.
بعد تسجيل الدخول اختر AI Study Buddy ثم الصف والمادة والدرس واضغط زر التلخيص.
المستخدم النهائي لا يدخل مفتاح API.

إذا لم يتوفر نموذج gemini-3.5-flash-lite لمشروعك، غيّر اسمه في functions/index.js
إلى نموذج متاح في Google AI Studio ثم أعد نشر الدالة.
راجع https://ai.google.dev/gemini-api/docs/pricing للاستخدام والتكلفة.
