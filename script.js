'use strict';

/* ── Yardımcılar ─────────────────────────────────────────── */
const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

const todayKey = () => new Date().toISOString().slice(0, 10);

const getDaysInMonth = (year, month) => new Date(year, month + 1, 0).getDate();

const storage = {
    get(key, fallback = null) {
        try {
            const raw = localStorage.getItem(key);
            return raw ? JSON.parse(raw) : fallback;
        } catch {
            return fallback;
        }
    },
    set(key, value) {
        localStorage.setItem(key, typeof value === 'string' ? value : JSON.stringify(value));
    },
    getString(key, fallback = '') {
        return localStorage.getItem(key) || fallback;
    },
};

/* ── Çeviriler ───────────────────────────────────────────── */
const translations = {
    tr: {
        'nav.home': '🏠 Anasayfa', 'nav.about': '👩 Hakkımda', 'nav.blog': '📝 Blog',
        'nav.assessment': '🧠 Kendini Değerlendir', 'nav.mood': '😊 Duygu Günlüğü',
        'nav.breath': '🌿 Nefes Egzersizi', 'nav.library': '📚 Psikoloji Kütüphanesi',
        'nav.goals': '🎯 Günlük Hedefler', 'nav.contact': '📞 İletişim',
        'hero.title': 'Merhaba, Psikolog Adayı Zeyneb Ahmet',
        'hero.subtitle': 'Mardin Artuklu Üniversitesi Psikoloji Bölümü 4. sınıf öğrencisi olarak gençlik ve yetişkinlere yönelik güvenilir destek sağlıyorum.',
        'hero.cta': 'İletişime Geç',
        'about.title': 'Hakkımda',
        'about.p1': "Mardin Artuklu Üniversitesi Psikoloji Bölümü'nde lisans eğitimimi sürdürmekteyim. Dördüncü sınıf öğrencisi olarak, ruh sağlığı konularında bilgi ve destek sunmaktan mutluluk duyuyorum.",
        'about.p2': 'Empati, dinleme becerisi ve profesyonellik temelinde hizmet vermeyi ilke edinmişim. İnsanların yaşadıkları zorluklar karşısında onlara destek olmayı amaçlamaktayım.',
        'blog.title': 'Bilgi Yazıları',
        'blog.card1.title': 'Kaygıyla Baş Etmenin 5 Yolu',
        'blog.card1.text': 'Kaygı, günlük yaşantıda odaklanmayı ve uyku düzenini etkileyebilir. Bu yazıda nefes egzersizleri, rutin oluşturma ve düşünce kaydı gibi somut adımlarla nasıl daha dengeli hissedebileceğinizi anlatıyorum.',
        'blog.card2.title': 'Sağlıklı İletişim İçin İpuçları',
        'blog.card2.text': 'İletişim, ilişkilerde güven ve anlayışın temelidir. Bu rehberde etkin dinleme, duygularınızı açıkça ifade etme ve çatışma anlarında sakin kalma tekniklerine değiniyorum.',
        'blog.card3.title': 'Sınav Stresiyle Nasıl Başarırsınız',
        'blog.card3.text': 'Sınav haftası panik yaratabilir, ama doğru plan ve nefes yönetimi ile odağınızı koruyabilirsiniz. Bu yazı, çalışma programı, mola düzeni ve dikkat dağıtıcıları yönetme stratejileri içerir.',
        'blog.readMore': 'Devamını Oku', 'blog.contactCta': 'Daha Fazla Bilgi İçin İletişime Geç',
        'assessment.title': 'Kendini Değerlendir',
        'assessment.note': 'Bu değerlendirmeler yalnızca bilgilendirme ve öz farkındalık amacı taşır. Tanı koymaz veya profesyonel psikolojik değerlendirmenin yerine geçmez.',
        'assessment.modules.uyku': '😴 Uyku Alışkanlığı', 'assessment.modules.stres': '😌 Stres Düzeyi',
        'assessment.modules.ruh': '😊 Ruh Hali Kontrolü', 'assessment.modules.sinav': '📚 Sınav Kaygısı',
        'assessment.modules.iliski': '❤️ İlişki İletişimi', 'assessment.modules.cocuk': '👶 Çocuk Gelişimi',
        'assessment.evaluate': 'Değerlendir', 'assessment.selectOption': 'Seçiniz',
        'assessment.tipTitle': 'Günün Tavsiyesi', 'assessment.tipButton': 'Yeni Tavsiye',
        'assessment.soundTitle': 'Rahatlatıcı Sesler',
        'assessment.sound.rain': '🌧️ Yağmur', 'assessment.sound.sea': '🌊 Deniz',
        'assessment.sound.fire': '🔥 Şömine', 'assessment.sound.forest': '🍃 Orman',
        'assessment.sound.piano': '🎹 Piyano',
        'assessment.soundNote': 'Aşağıdaki düğmeler dengeleyici bir ortam sesi oluşturur.',
        'assessment.journalTitle': 'Günlük Yaz', 'assessment.journalPrompt': 'Bugün seni en çok ne mutlu etti?',
        'assessment.journalPlaceholder': 'Düşüncelerini buraya yaz...',
        'assessment.journalSave': 'Kaydet', 'assessment.journalSaved': 'Günlük notunuz kaydedildi.',
        'assessment.ethicsTitle': 'Etik Uyarı:',
        'assessment.ethicsText': 'Bu değerlendirmeler yalnızca bilgilendirme ve öz farkındalık amacı taşır. Tanı koymaz veya profesyonel psikolojik değerlendirmenin yerine geçmez. Eğer yaşadığınız belirtiler günlük yaşamınızı belirgin şekilde etkiliyorsa, bir ruh sağlığı uzmanına başvurmanız önerilir.',
        'mood.title': 'Duygu Günlüğü',
        'mood.note': 'Günlük ruh halinizi seçin ve ay boyunca takip edin. Bu, duygularınıza daha iyi tanı getirebilir.',
        'mood.great': '😀 Harika', 'mood.good': '🙂 İyi', 'mood.okay': '😐 Normal',
        'mood.sad': '🙁 Üzgün', 'mood.bad': '😢 Kötü',
        'mood.summary': 'Bu ay {days} kayıtlı gün var. Harika: {great}, İyi: {good}, Normal: {okay}, Üzgün: {sad}, Kötü: {bad}.',
        'breath.title': 'Nefes Egzersizi',
        'breath.note': 'Stres ve kaygıyı azaltmak için bilimsel olarak kanıtlanmış nefes tekniğini kullanın.',
        'breath.techniqueTitle': '4-4-6 Nefes Tekniği',
        'breath.techniqueText': 'Bu teknik sinir sistemini sakinleştirmeye yardımcı olur. Düzenli olarak uygulandığında uyku kalitesini ve odaklanmayı artırır.',
        'breath.inhale': 'Nefes Al', 'breath.hold': 'Tut', 'breath.exhale': 'Ver',
        'breath.promptInhale': 'Şimdi nefes al', 'breath.promptHold': 'Nefesini tut', 'breath.promptExhale': 'Şimdi nefes ver',
        'breath.start': 'Başlat', 'breath.reset': 'Sıfırla', 'breath.tempo': 'Tempo:',
        'library.title': 'Psikoloji Kütüphanesi',
        'library.note': 'Ruh sağlığı ve gelişimsel psikoloji konusunda güvenilir kaynak ve kitaplar.',
        'goals.title': 'Günlük Hedefler',
        'goals.note': 'Her gün küçük adımlarla ilerleme kaydedin. Hedeflerinizi belirleyin ve takip edin.',
        'goals.formTitle': 'Bugünün Hedefleri', 'goals.historyTitle': 'Tamamlanan Hedefler',
        'goals.placeholder': 'Bugün neler başarmak istiyorsun?\n- 1 saat kitap oku\n- 30 dakika yürüyüş yap\n- 3 bardak su iç',
        'goals.save': 'Hedefleri Kaydet', 'goals.empty': 'Lütfen en az bir hedef yazın.',
        'goals.saved': '✓ Hedefleriniz kaydedildi!',
        'contact.title': 'İletişim', 'contact.phoneLabel': 'Telefon:', 'contact.emailLabel': 'Email:',
        'contact.addressLabel': 'Adres:', 'contact.schoolLabel': 'Okul:',
        'contact.namePlaceholder': 'Adınız', 'contact.emailPlaceholder': 'Email Adresiniz',
        'contact.messagePlaceholder': 'Mesajınız', 'contact.send': 'Gönder',
        'contact.fillAll': 'Lütfen tüm alanları doldurun.',
        'contact.thanks': 'Mesajınız için teşekkürler. E-posta istemciniz açılıyor.',
        'footer.about': 'Psikoloji öğrencisi ve psikolog adayı olarak empati, güven ve bilimsel destekle hizmet veriyorum.',
        'footer.linksTitle': 'Hızlı Linkler', 'footer.contactTitle': 'İletişim',
        'footer.copyright': '© 2026 Zeyneb Ahmet. Tüm hakları saklıdır.',
        'theme.dark': 'Koyu moda geç', 'theme.light': 'Açık moda geç',
        'lang.label': 'Dil seçin',
    },
    en: {
        'nav.home': '🏠 Home', 'nav.about': '👩 About', 'nav.blog': '📝 Blog',
        'nav.assessment': '🧠 Self Assessment', 'nav.mood': '😊 Mood Journal',
        'nav.breath': '🌿 Breathing Exercise', 'nav.library': '📚 Psychology Library',
        'nav.goals': '🎯 Daily Goals', 'nav.contact': '📞 Contact',
        'hero.title': 'Hello, Psychology Student Zeyneb Ahmet',
        'hero.subtitle': 'As a 4th-year Psychology student at Mardin Artuklu University, I provide reliable support for youth and adults.',
        'hero.cta': 'Get in Touch',
        'about.title': 'About Me',
        'about.p1': 'I am pursuing my undergraduate degree in Psychology at Mardin Artuklu University. As a fourth-year student, I am happy to share knowledge and support on mental health topics.',
        'about.p2': 'I aim to serve with empathy, listening skills, and professionalism. My goal is to support people through the challenges they face.',
        'blog.title': 'Articles',
        'blog.card1.title': '5 Ways to Cope with Anxiety',
        'blog.card1.text': 'Anxiety can affect focus and sleep in daily life. This article covers concrete steps like breathing exercises, routines, and thought journaling.',
        'blog.card2.title': 'Tips for Healthy Communication',
        'blog.card2.text': 'Communication is the foundation of trust and understanding in relationships. This guide covers active listening and expressing emotions clearly.',
        'blog.card3.title': 'How to Handle Exam Stress',
        'blog.card3.text': 'Exam week can cause panic, but with the right plan and breath management you can stay focused. Study schedules and break routines included.',
        'blog.readMore': 'Read More', 'blog.contactCta': 'Contact for More Information',
        'assessment.title': 'Self Assessment',
        'assessment.note': 'These assessments are for information and self-awareness only. They do not diagnose or replace professional psychological evaluation.',
        'assessment.modules.uyku': '😴 Sleep Habits', 'assessment.modules.stres': '😌 Stress Level',
        'assessment.modules.ruh': '😊 Mood Check', 'assessment.modules.sinav': '📚 Exam Anxiety',
        'assessment.modules.iliski': '❤️ Relationship Communication', 'assessment.modules.cocuk': '👶 Child Development',
        'assessment.evaluate': 'Evaluate', 'assessment.selectOption': 'Select',
        'assessment.tipTitle': 'Tip of the Day', 'assessment.tipButton': 'New Tip',
        'assessment.soundTitle': 'Relaxing Sounds',
        'assessment.sound.rain': '🌧️ Rain', 'assessment.sound.sea': '🌊 Sea',
        'assessment.sound.fire': '🔥 Fireplace', 'assessment.sound.forest': '🍃 Forest',
        'assessment.sound.piano': '🎹 Piano',
        'assessment.soundNote': 'The buttons below create a calming ambient sound.',
        'assessment.journalTitle': 'Daily Journal', 'assessment.journalPrompt': 'What made you happiest today?',
        'assessment.journalPlaceholder': 'Write your thoughts here...',
        'assessment.journalSave': 'Save', 'assessment.journalSaved': 'Your journal entry has been saved.',
        'assessment.ethicsTitle': 'Ethical Notice:',
        'assessment.ethicsText': 'These assessments are for information and self-awareness only. They do not diagnose or replace professional evaluation. If symptoms significantly affect daily life, consult a mental health professional.',
        'mood.title': 'Mood Journal',
        'mood.note': 'Select your daily mood and track it throughout the month to better understand your emotions.',
        'mood.great': '😀 Great', 'mood.good': '🙂 Good', 'mood.okay': '😐 Okay',
        'mood.sad': '🙁 Sad', 'mood.bad': '😢 Bad',
        'mood.summary': 'This month has {days} logged days. Great: {great}, Good: {good}, Okay: {okay}, Sad: {sad}, Bad: {bad}.',
        'breath.title': 'Breathing Exercise',
        'breath.note': 'Use this scientifically proven breathing technique to reduce stress and anxiety.',
        'breath.techniqueTitle': '4-4-6 Breathing Technique',
        'breath.techniqueText': 'This technique helps calm the nervous system. Regular practice can improve sleep quality and focus.',
        'breath.inhale': 'Inhale', 'breath.hold': 'Hold', 'breath.exhale': 'Exhale',
        'breath.promptInhale': 'Breathe in now', 'breath.promptHold': 'Hold your breath', 'breath.promptExhale': 'Breathe out now',
        'breath.start': 'Start', 'breath.reset': 'Reset', 'breath.tempo': 'Tempo:',
        'library.title': 'Psychology Library',
        'library.note': 'Trusted resources and books on mental health and developmental psychology.',
        'goals.title': 'Daily Goals',
        'goals.note': 'Make progress with small steps each day. Set and track your goals.',
        'goals.formTitle': "Today's Goals", 'goals.historyTitle': 'Completed Goals',
        'goals.placeholder': 'What do you want to achieve today?\n- Read for 1 hour\n- Walk for 30 minutes\n- Drink 3 glasses of water',
        'goals.save': 'Save Goals', 'goals.empty': 'Please write at least one goal.',
        'goals.saved': '✓ Your goals have been saved!',
        'contact.title': 'Contact', 'contact.phoneLabel': 'Phone:', 'contact.emailLabel': 'Email:',
        'contact.addressLabel': 'Address:', 'contact.schoolLabel': 'School:',
        'contact.namePlaceholder': 'Your Name', 'contact.emailPlaceholder': 'Your Email',
        'contact.messagePlaceholder': 'Your Message', 'contact.send': 'Send',
        'contact.fillAll': 'Please fill in all fields.',
        'contact.thanks': 'Thank you for your message. Your email client is opening.',
        'footer.about': 'As a psychology student and aspiring psychologist, I serve with empathy, trust, and evidence-based support.',
        'footer.linksTitle': 'Quick Links', 'footer.contactTitle': 'Contact',
        'footer.copyright': '© 2026 Zeyneb Ahmet. All rights reserved.',
        'theme.dark': 'Switch to dark mode', 'theme.light': 'Switch to light mode',
        'lang.label': 'Choose language',
    },
    ar: {
        'nav.home': '🏠 الرئيسية', 'nav.about': '👩 عني', 'nav.blog': '📝 المدونة',
        'nav.assessment': '🧠 تقييم ذاتي', 'nav.mood': '😊 مذكرة المزاج',
        'nav.breath': '🌿 تمرين التنفس', 'nav.library': '📚 مكتبة علم النفس',
        'nav.goals': '🎯 الأهداف اليومية', 'nav.contact': '📞 تواصل',
        'hero.title': 'مرحباً، طالبة علم النفس زينب أحمد',
        'hero.subtitle': 'كطالبة في السنة الرابعة بقسم علم النفس في جامعة ماردين أرتوكلو، أقدم دعماً موثوقاً للشباب والبالغين.',
        'hero.cta': 'تواصل معي',
        'about.title': 'عني',
        'about.p1': 'أتابع دراستي الجامعية في علم النفس بجامعة ماردين أرتوكلو. كطالبة في السنة الرابعة، يسعدني تقديم المعرفة والدعم في مجال الصحة النفسية.',
        'about.p2': 'ألتزم بالخدمة على أساس التعاطف ومهارات الاستماع والاحترافية. هدفي دعم الناس في مواجهة التحديات التي يمرون بها.',
        'blog.title': 'مقالات',
        'blog.card1.title': '5 طرق للتعامل مع القلق',
        'blog.card1.text': 'قد يؤثر القلق على التركيز والنوم في الحياة اليومية. يتناول هذا المقال خطوات عملية مثل تمارين التنفس والروتين وتدوين الأفكار.',
        'blog.card2.title': 'نصائح للتواصل الصحي',
        'blog.card2.text': 'التواصل هو أساس الثقة والتفاهم في العلاقات. يغطي هذا الدليل الاستماع الفعال والتعبير عن المشاعر بوضوح.',
        'blog.card3.title': 'كيف تتعامل مع ضغط الامتحانات',
        'blog.card3.text': 'قد تسبب أسبوع الامتحانات ذعراً، لكن بالتخطيط الصحيح وإدارة التنفس يمكنك الحفاظ على تركيزك.',
        'blog.readMore': 'اقرأ المزيد', 'blog.contactCta': 'تواصل للمزيد من المعلومات',
        'assessment.title': 'تقييم ذاتي',
        'assessment.note': 'هذه التقييمات للإعلام والوعي الذاتي فقط. لا تشخص ولا تحل محل التقييم النفسي المهني.',
        'assessment.modules.uyku': '😴 عادات النوم', 'assessment.modules.stres': '😌 مستوى التوتر',
        'assessment.modules.ruh': '😊 فحص المزاج', 'assessment.modules.sinav': '📚 قلق الامتحان',
        'assessment.modules.iliski': '❤️ التواصل في العلاقات', 'assessment.modules.cocuk': '👶 نمو الطفل',
        'assessment.evaluate': 'قيّم', 'assessment.selectOption': 'اختر',
        'assessment.tipTitle': 'نصيحة اليوم', 'assessment.tipButton': 'نصيحة جديدة',
        'assessment.soundTitle': 'أصوات مريحة',
        'assessment.sound.rain': '🌧️ مطر', 'assessment.sound.sea': '🌊 بحر',
        'assessment.sound.fire': '🔥 مدفأة', 'assessment.sound.forest': '🍃 غابة',
        'assessment.sound.piano': '🎹 بيانو',
        'assessment.soundNote': 'الأزرار أدناه تنشئ صوتاً محيطياً مهدئاً.',
        'assessment.journalTitle': 'مذكرة يومية', 'assessment.journalPrompt': 'ما الذي أسعدك أكثر اليوم؟',
        'assessment.journalPlaceholder': 'اكتب أفكارك هنا...',
        'assessment.journalSave': 'حفظ', 'assessment.journalSaved': 'تم حفظ مذكرتك.',
        'assessment.ethicsTitle': 'تنبيه أخلاقي:',
        'assessment.ethicsText': 'هذه التقييمات للإعلام والوعي الذاتي فقط. إذا أثرت الأعراض بشكل ملحوظ على حياتك اليومية، يُنصح باستشارة مختص في الصحة النفسية.',
        'mood.title': 'مذكرة المزاج',
        'mood.note': 'اختر مزاجك اليومي وتتبعه طوال الشهر لفهم مشاعرك بشكل أفضل.',
        'mood.great': '😀 رائع', 'mood.good': '🙂 جيد', 'mood.okay': '😐 عادي',
        'mood.sad': '🙁 حزين', 'mood.bad': '😢 سيء',
        'mood.summary': 'هذا الشهر {days} أيام مسجلة. رائع: {great}، جيد: {good}، عادي: {okay}، حزين: {sad}، سيء: {bad}.',
        'breath.title': 'تمرين التنفس',
        'breath.note': 'استخدم تقنية التنفس المثبتة علمياً لتقليل التوتر والقلق.',
        'breath.techniqueTitle': 'تقنية التنفس 4-4-6',
        'breath.techniqueText': 'تساعد هذه التقنية على تهدئة الجهاز العصبي. الممارسة المنتظمة تحسن جودة النوم والتركيز.',
        'breath.inhale': 'شهيق', 'breath.hold': 'حبس', 'breath.exhale': 'زفير',
        'breath.promptInhale': 'تنفس الآن', 'breath.promptHold': 'احبس أنفاسك', 'breath.promptExhale': 'ازفر الآن',
        'breath.start': 'ابدأ', 'breath.reset': 'إعادة', 'breath.tempo': 'الإيقاع:',
        'library.title': 'مكتبة علم النفس',
        'library.note': 'مصادر وكتب موثوقة في الصحة النفسية وعلم النفس النمائي.',
        'goals.title': 'الأهداف اليومية',
        'goals.note': 'تقدم بخطوات صغيرة كل يوم. حدد أهدافك وتتبعها.',
        'goals.formTitle': 'أهداف اليوم', 'goals.historyTitle': 'الأهداف المكتملة',
        'goals.placeholder': 'ماذا تريد أن تحقق اليوم؟\n- اقرأ لمدة ساعة\n- امشِ 30 دقيقة\n- اشرب 3 أكواب ماء',
        'goals.save': 'حفظ الأهداف', 'goals.empty': 'يرجى كتابة هدف واحد على الأقل.',
        'goals.saved': '✓ تم حفظ أهدافك!',
        'contact.title': 'تواصل', 'contact.phoneLabel': 'الهاتف:', 'contact.emailLabel': 'البريد:',
        'contact.addressLabel': 'العنوان:', 'contact.schoolLabel': 'الجامعة:',
        'contact.namePlaceholder': 'اسمك', 'contact.emailPlaceholder': 'بريدك الإلكتروني',
        'contact.messagePlaceholder': 'رسالتك', 'contact.send': 'إرسال',
        'contact.fillAll': 'يرجى ملء جميع الحقول.',
        'contact.thanks': 'شكراً لرسالتك. يتم فتح بريدك الإلكتروني.',
        'footer.about': 'كطالبة في علم النفس ومرشحة نفسية، أخدم بالتعاطف والثقة والدعم العلمي.',
        'footer.linksTitle': 'روابط سريعة', 'footer.contactTitle': 'تواصل',
        'footer.copyright': '© 2026 زينب أحمد. جميع الحقوق محفوظة.',
        'theme.dark': 'التبديل إلى الوضع الداكن', 'theme.light': 'التبديل إلى الوضع الفاتح',
        'lang.label': 'اختر اللغة',
    },
};

let currentLang = 'tr';

const t = (key, vars = {}) => {
    let text = translations[currentLang]?.[key] ?? translations.tr[key] ?? key;
    Object.entries(vars).forEach(([k, v]) => { text = text.replace(`{${k}}`, v); });
    return text;
};

const applyLanguage = (lang) => {
    currentLang = translations[lang] ? lang : 'tr';
    document.documentElement.lang = currentLang;
    document.documentElement.dir = currentLang === 'ar' ? 'rtl' : 'ltr';
    document.documentElement.dataset.lang = currentLang;

    $$('[data-i18n]').forEach(el => {
        el.textContent = t(el.dataset.i18n);
    });
    $$('[data-i18n-placeholder]').forEach(el => {
        el.placeholder = t(el.dataset.i18nPlaceholder);
    });
    $$('[data-i18n-aria]').forEach(el => {
        el.setAttribute('aria-label', t(el.dataset.i18nAria));
    });

    const langSwitcher = $('#language-switcher');
    if (langSwitcher) langSwitcher.value = currentLang;

    const themeBtn = $('.theme-toggle');
    if (themeBtn) {
        const isDark = document.body.classList.contains('dark-mode');
        themeBtn.setAttribute('aria-label', t(isDark ? 'theme.light' : 'theme.dark'));
    }

    updateMoodSummary(loadMoodLog());
    if (!breathState.active) resetBreath();
    if (window.__refreshBlog) window.__refreshBlog(currentLang);
    if (window.__refreshAssessment) window.__refreshAssessment(currentLang);
    storage.set('lang', currentLang);
};

/* ── Veri ────────────────────────────────────────────────── */
const dailyTips = {
    tr: [
        '🌿 Bugün 10 dakika telefonsuz yürüyüş yapmayı deneyin.',
        '😊 Kendinize bugün teşekkür edeceğiniz üç şeyi yazın.',
        '📚 Kısa bir mola verip derin nefes alın.',
        '🌸 Yeni bir günlük alışkanlığı başlatmak için küçük bir hedef belirleyin.',
        '🧠 Bugün öğrendiğiniz bir şeyi kısaca not edin.',
    ],
    en: [
        '🌿 Try a 10-minute phone-free walk today.',
        '😊 Write three things you are grateful for today.',
        '📚 Take a short break and breathe deeply.',
        '🌸 Set a small goal to start a new daily habit.',
        '🧠 Briefly note one thing you learned today.',
    ],
    ar: [
        '🌿 جرّب المشي 10 دقائق بدون هاتف اليوم.',
        '😊 اكتب ثلاثة أشياء تشكر نفسك عليها اليوم.',
        '📚 خdh استراحة قصيرة وتنفس بعمق.',
        '🌸 حدد هدفاً صغيراً لبدء عادة يومية جديدة.',
        '🧠 دوّن باختصار شيئاً تعلمته اليوم.',
    ],
};

/* ── Durum ───────────────────────────────────────────────── */
let selectedDay = new Date().getDate();
let activeSoundId = null;
const soundPlayers = {};

const breathState = {
    active: false,
    step: 0,
    speed: 1,
    stepTimer: null,
    countdownTimer: null,
};

/* ── Tema ────────────────────────────────────────────────── */
const applyTheme = (theme) => {
    document.body.classList.toggle('dark-mode', theme === 'dark');
    const btn = $('.theme-toggle');
    if (btn) {
        btn.textContent = theme === 'dark' ? '☀️' : '🌙';
        btn.setAttribute('aria-label', t(theme === 'dark' ? 'theme.light' : 'theme.dark'));
    }
    storage.set('theme', theme);
};

const loadTheme = () => {
    const stored = storage.getString('theme');
    if (stored) return applyTheme(stored);
    applyTheme(window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
};

/* ── Nefes egzersizi ─────────────────────────────────────── */
const getBreathSequence = () => [
    { label: t('breath.inhale'), prompt: t('breath.promptInhale'), length: 4, scale: 1.15 },
    { label: t('breath.hold'), prompt: t('breath.promptHold'), length: 4, scale: 1.0 },
    { label: t('breath.exhale'), prompt: t('breath.promptExhale'), length: 6, scale: 0.75 },
];

const animateBreathStep = (stepIndex) => {
    const circle = $('#breath-circle');
    const label = $('#breath-label');
    const timer = $('#breath-timer');
    if (!circle || !label || !timer) return 1000;

    const current = getBreathSequence()[stepIndex % 3];
    label.textContent = current.prompt;
    circle.style.transform = `scale(${current.scale})`;

    const durationMs = Math.max(400, Math.round((current.length * 1000) / breathState.speed));
    let remainingMs = durationMs;

    clearInterval(breathState.countdownTimer);
    const updateDisplay = () => { timer.textContent = Math.ceil(remainingMs / 1000); };
    updateDisplay();

    breathState.countdownTimer = setInterval(() => {
        remainingMs -= 1000;
        if (remainingMs <= 0) {
            timer.textContent = '0';
            clearInterval(breathState.countdownTimer);
            breathState.countdownTimer = null;
            return;
        }
        updateDisplay();
    }, 1000);

    return durationMs;
};

const runBreathLoop = () => {
    if (!breathState.active) return;
    const dur = animateBreathStep(breathState.step);
    breathState.step += 1;
    breathState.stepTimer = setTimeout(runBreathLoop, dur);
};

const startBreath = () => {
    if (breathState.active) return;
    breathState.active = true;
    breathState.step = 0;
    runBreathLoop();
};

const resetBreath = () => {
    breathState.active = false;
    clearTimeout(breathState.stepTimer);
    clearInterval(breathState.countdownTimer);
    breathState.stepTimer = null;
    breathState.countdownTimer = null;

    const label = $('#breath-label');
    const timer = $('#breath-timer');
    const circle = $('#breath-circle');
    if (label) label.textContent = t('breath.inhale');
    if (timer) timer.textContent = '4';
    if (circle) circle.style.transform = 'scale(1)';
};

/* ── Rahatlatıcı sesler ──────────────────────────────────── */
const createSoundGenerator = (type) => {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;

    const ctx = new AudioCtx();
    const bufferSize = ctx.sampleRate * 2;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) data[i] = Math.random() * 2 - 1;

    const noise = ctx.createBufferSource();
    noise.buffer = buffer;
    noise.loop = true;

    const filter = ctx.createBiquadFilter();
    const filters = { rain: ['highpass', 900], sea: ['lowpass', 450], fire: ['bandpass', 700], forest: ['lowpass', 1100], piano: ['lowpass', 1800] };
    const [fType, freq] = filters[type] || filters.piano;
    filter.type = fType;
    filter.frequency.value = freq;

    const gain = ctx.createGain();
    gain.gain.value = 0.02;
    noise.connect(filter).connect(gain).connect(ctx.destination);
    noise.start();

    return {
        stop() {
            gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.5);
            setTimeout(() => ctx.close(), 700);
        },
    };
};

const stopAllSounds = () => {
    Object.keys(soundPlayers).forEach(key => {
        soundPlayers[key]?.stop();
        delete soundPlayers[key];
        $(`.sound-btn[data-sound="${key}"]`)?.classList.remove('active');
    });
    activeSoundId = null;
};

/* ── Duygu günlüğü ──────────────────────────────────────── */
const moodKey = (year, month, day) => `${year}-${month + 1}-${day}`;

const loadMoodLog = () => storage.get('moodLog', {}) ?? {};

const saveMoodLog = (data) => storage.set('moodLog', data);

const updateMoodSummary = (data) => {
    const summary = $('#mood-summary');
    if (!summary) return;
    const counts = { great: 0, good: 0, okay: 0, sad: 0, bad: 0 };
    Object.values(data).forEach(v => { if (v in counts) counts[v] += 1; });
    summary.textContent = t('mood.summary', {
        days: Object.keys(data).length,
        great: counts.great, good: counts.good, okay: counts.okay, sad: counts.sad, bad: counts.bad,
    });
};

const renderMoodCalendar = () => {
    const calendar = $('#mood-calendar');
    if (!calendar) return;

    const now = new Date();
    const year = now.getFullYear();
    const month = now.getMonth();
    const daysInMonth = getDaysInMonth(year, month);
    const moodLog = loadMoodLog();

    calendar.innerHTML = '';
    for (let day = 1; day <= daysInMonth; day++) {
        const cell = document.createElement('button');
        cell.type = 'button';
        cell.className = 'mood-day';
        cell.textContent = day;
        cell.setAttribute('aria-label', `${day}`);

        const mood = moodLog[moodKey(year, month, day)];
        if (mood) cell.classList.add(mood);
        if (day === selectedDay) cell.classList.add('selected');

        cell.addEventListener('click', () => {
            selectedDay = day;
            renderMoodCalendar();
        });
        calendar.appendChild(cell);
    }
    updateMoodSummary(moodLog);
};

const saveMoodForDay = (mood) => {
    const now = new Date();
    const moodLog = loadMoodLog();
    moodLog[moodKey(now.getFullYear(), now.getMonth(), selectedDay)] = mood;
    saveMoodLog(moodLog);
    renderMoodCalendar();
};

/* ── Günlük & hedefler ───────────────────────────────────── */
const loadJournal = () => {
    const entry = $('#journal-entry');
    if (entry) entry.value = storage.getString(`journal-${todayKey()}`);
};

const saveJournal = () => {
    const entry = $('#journal-entry');
    const msg = $('#journal-message');
    if (!entry || !msg) return;
    storage.set(`journal-${todayKey()}`, entry.value);
    msg.textContent = t('assessment.journalSaved');
    setTimeout(() => { msg.textContent = ''; }, 2500);
};

const loadGoals = () => {
    const input = $('#goals-input');
    const today = todayKey();
    renderGoals(storage.get(`goals-${today}`, []) ?? []);
    if (input) input.value = storage.getString(`goals-input-${today}`);
};

const saveGoals = (goals) => storage.set(`goals-${todayKey()}`, goals);

const renderGoals = (goals) => {
    const list = $('#goals-list');
    if (!list) return;
    list.innerHTML = '';
    goals.forEach(goal => {
        const item = document.createElement('div');
        item.className = 'goal-item';
        item.innerHTML = `<div class="goal-item-text"><strong>${goal.text}</strong><div class="goal-item-date">${goal.date}</div></div>`;
        list.appendChild(item);
    });
};

const chooseRandomTip = () => {
    const el = $('#daily-tip-text');
    const tips = dailyTips[currentLang] ?? dailyTips.tr;
    if (el) el.textContent = tips[Math.floor(Math.random() * tips.length)];
};

/* ── Scroll & reveal ─────────────────────────────────────── */
const initNavbarScroll = () => {
    const navbar = $('.navbar');
    const onScroll = () => navbar?.classList.toggle('shrink', window.scrollY > 80);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
};

const initReveal = () => {
    const targets = $$('.hero-content, .hakkimda-content, .blog-grid, .blog-details, .iletisim-content, .footer-col, .degerlendirme-top, .degerlendirme-widgets, .degerlendirme-bottom-grid, .mood-section, .breath-content, .library-grid, .goals-container');
    targets.forEach(el => el.classList.add('reveal'));

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.18, rootMargin: '0px 0px -20px 0px' });

    targets.forEach(el => observer.observe(el));
};

/* ── Olay dinleyicileri ──────────────────────────────────── */
const bindEvents = () => {
    $('.theme-toggle')?.addEventListener('click', () => {
        applyTheme(document.body.classList.contains('dark-mode') ? 'light' : 'dark');
    });

    $('.hamburger')?.addEventListener('click', () => {
        $('.nav-menu')?.classList.toggle('active');
        $('.hamburger')?.classList.toggle('active');
    });

    $$('.nav-link').forEach(link => {
        link.addEventListener('click', () => {
            $('.nav-menu')?.classList.remove('active');
            $('.hamburger')?.classList.remove('active');
        });
    });

    $('#language-switcher')?.addEventListener('change', (e) => applyLanguage(e.target.value));

    $('#refresh-tip')?.addEventListener('click', chooseRandomTip);
    $('#breath-start')?.addEventListener('click', startBreath);
    $('#breath-reset')?.addEventListener('click', resetBreath);

    const speedInput = $('#breath-speed');
    const speedLabel = $('#breath-speed-label');
    if (speedInput) {
        breathState.speed = (parseInt(speedInput.value, 10) || 100) / 100;
        if (speedLabel) speedLabel.textContent = `${Math.round(breathState.speed * 100)}%`;
        speedInput.addEventListener('input', (e) => {
            const val = parseInt(e.target.value, 10) || 100;
            breathState.speed = val / 100;
            if (speedLabel) speedLabel.textContent = `${val}%`;
            if (breathState.active) {
                clearTimeout(breathState.stepTimer);
                runBreathLoop();
            }
        });
    }

    $$('.sound-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const id = btn.dataset.sound;
            if (activeSoundId === id) {
                soundPlayers[id]?.stop();
                delete soundPlayers[id];
                activeSoundId = null;
                btn.classList.remove('active');
                return;
            }
            stopAllSounds();
            const player = createSoundGenerator(id);
            if (player) {
                soundPlayers[id] = player;
                activeSoundId = id;
                btn.classList.add('active');
            }
        });
    });

    $$('.mood-btn').forEach(btn => {
        btn.addEventListener('click', () => saveMoodForDay(btn.dataset.mood));
    });

    $('#journal-save')?.addEventListener('click', saveJournal);

    // İletişim formu → js/contact-form.js (Firebase) tarafından yönetilir

    $('#goals-save')?.addEventListener('click', () => {
        const input = $('#goals-input');
        const msg = $('#goals-message');
        if (!input?.value.trim()) {
            if (msg) { msg.textContent = t('goals.empty'); msg.classList.add('success'); setTimeout(() => msg.classList.remove('success'), 3000); }
            return;
        }
        const today = todayKey();
        const goals = storage.get(`goals-${today}`, []) ?? [];
        const newGoals = input.value.trim().split('\n').filter(Boolean).map(text => ({
            text: text.trim(),
            date: new Date().toLocaleDateString(currentLang === 'ar' ? 'ar-SA' : currentLang === 'en' ? 'en-US' : 'tr-TR'),
        }));
        const updated = [...goals, ...newGoals];
        saveGoals(updated);
        storage.set(`goals-input-${today}`, input.value);
        if (msg) { msg.textContent = t('goals.saved'); msg.classList.add('success'); setTimeout(() => msg.classList.remove('success'), 3000); }
        renderGoals(updated);
        input.value = '';
    });

    $('#goals-input')?.addEventListener('keydown', (e) => {
        if (e.ctrlKey && e.key === 'Enter') $('#goals-save')?.click();
    });
};

/* ── Başlatma ────────────────────────────────────────────── */
const init = () => {
    loadTheme();
    applyLanguage(storage.getString('lang', 'tr'));
    document.body.classList.add('is-loaded');

    bindEvents();
    initNavbarScroll();
    initReveal();

    chooseRandomTip();
    renderMoodCalendar();
    loadJournal();
    loadGoals();
};

document.addEventListener('DOMContentLoaded', init);
