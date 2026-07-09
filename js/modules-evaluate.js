/** Değerlendirme mantığı — evaluateKey ile çalışır */
export const evaluateModule = (module, values, lang) => {
    const key = module.evaluateKey || module.key;
    const runners = { uyku, stres, ruh, sinav, iliski, cocuk };
    const fn = runners[key];
    return fn ? fn(module, values, lang) : (lang === 'tr' ? 'Değerlendirme tamamlandı.' : 'Assessment complete.');
};

const uyku = (module, values, lang) => {
    const opts = module.fields[0].options[lang];
    const score = opts.indexOf(values.hours);
    const no = module.fields[1].options[lang][0];
    const yes = module.fields[3].options[lang][0];
    const problems = [values.fallAsleep !== no, values.wakeUp !== no, values.rested !== yes].filter(Boolean).length;
    const msgs = {
        tr: ['Uyku alışkanlıklarınız genel olarak iyi görünüyor.', 'Uyku düzeninizde küçük iyileştirmeler yapılabilir.', 'Yanıtlarınız uyku düzeninizi gözden geçirmenizin faydalı olabileceğini düşündürüyor.'],
        en: ['Your sleep habits look generally good.', 'Small improvements to your sleep routine may help.', 'Your answers suggest reviewing your sleep habits may be beneficial.'],
        ar: ['عادات نومك تبدو جيدة بشكل عام.', 'قد تساعد تحسينات بسيطة في روتين نومك.', 'إجاباتك تشير إلى أن مراجعة عادات نومك قد تكون مفيدة.'],
    };
    if (score === 0 && problems === 0) return msgs[lang][0];
    if (score <= 1 && problems <= 1) return msgs[lang][1];
    return msgs[lang][2];
};

const stres = (_module, values, lang) => {
    const w = { tr: { Düşük: 0, Orta: 1, Yüksek: 2, Hayır: 0, Bazen: 1, Evet: 2 }, en: { Low: 0, Medium: 1, High: 2, No: 0, Sometimes: 1, Yes: 2 }, ar: { منخفض: 0, متوسط: 1, مرتفع: 2, لا: 0, أحياناً: 1, نعم: 2 } };
    const score = (w[lang][values.feeling] ?? 0) + (w[lang][values.relax] ?? 0) + (w[lang][values.worried] ?? 0);
    if (score <= 2) return lang === 'tr' ? '🟢 Düşük' : lang === 'en' ? '🟢 Low' : '🟢 منخفض';
    if (score <= 4) return lang === 'tr' ? '🟡 Orta' : lang === 'en' ? '🟡 Medium' : '🟡 متوسط';
    return lang === 'tr' ? '🔴 Yüksek' : lang === 'en' ? '🔴 High' : '🔴 مرتفع';
};

const ruh = (_module, values, lang) => {
    const map = { tr: { Harika: 100, İyi: 85, Normal: 70, Üzgün: 55, Kötü: 40 }, en: { Great: 100, Good: 85, Okay: 70, Sad: 55, Bad: 40 }, ar: { رائع: 100, جيد: 85, عادي: 70, حزين: 55, سيء: 40 } };
    const score = map[lang][values.today] ?? 70;
    const label = lang === 'tr' ? '😊 Genel Ruh Hali' : lang === 'en' ? '😊 Overall Mood' : '😊 المزاج العام';
    return `${label}\n${score} / 100`;
};

const sinav = (_module, values, lang) => {
    const w = { tr: { Hayır: 0, Bazen: 1, Evet: 2 }, en: { No: 0, Sometimes: 1, Yes: 2 }, ar: { لا: 0, أحياناً: 1, نعم: 2 } };
    const score = (w[lang][values.stomach] ?? 0) + (w[lang][values.sleep] ?? 0) + (w[lang][values.focus] ?? 0);
    const msgs = {
        tr: ['Sınav kaygınız düşük görünüyor.', 'Sınav kaygınız orta düzeyde olabilir. Rahatlama stratejileri faydalı olabilir.', 'Sınav kaygınız yüksek olabilir. Bir uzmana danışmak iyi bir seçenek olabilir.'],
        en: ['Your exam anxiety appears low.', 'Your exam anxiety may be moderate. Relaxation strategies may help.', 'Your exam anxiety may be high. Consulting a professional could help.'],
        ar: ['يبدو أن قلق الامتحان منخفض.', 'قد يكون قلق الامتحان متوسطاً.', 'قد يكون قلق الامتحان مرتفعاً. استشارة مختص قد تكون مفيدة.'],
    };
    if (score <= 1) return msgs[lang][0];
    if (score <= 3) return msgs[lang][1];
    return msgs[lang][2];
};

const iliski = (_module, values, lang) => {
    const w = { tr: { Evet: 0, Bazen: 1, Hayır: 2 }, en: { Yes: 0, Sometimes: 1, No: 2 }, ar: { نعم: 0, أحياناً: 1, لا: 2 } };
    const score = (w[lang][values.listen] ?? 0) + (w[lang][values.express] ?? 0);
    const msgs = {
        tr: ['İletişiminiz güçlü görünüyor.', 'İletişimde bazı iyileştirmeler yapılabilir.', 'Duyguların paylaşımı ve aktif dinleme üzerine odaklanmak faydalı olabilir.'],
        en: ['Your communication looks strong.', 'Some improvements in communication may help.', 'Focusing on sharing feelings and active listening may help.'],
        ar: ['يبدو تواصلك قوياً.', 'قد تساعد بعض التحسينات في التواصل.', 'التركيز على مشاركة المشاعر والاستماع الفعال قد يفيد.'],
    };
    if (score <= 1) return msgs[lang][0];
    if (score === 2) return msgs[lang][1];
    return msgs[lang][2];
};

const cocuk = (_module, _values, lang) => ({
    tr: 'Bu bilgiler bilgilendirme amaçlıdır. Her çocuğun gelişim süreci farklıdır ve gerekirse bir uzman görüşü faydalı olabilir.',
    en: 'This information is for educational purposes. Every child develops differently; professional guidance may help when needed.',
    ar: 'هذه المعلومات لأغراض إعلامية. كل طفل ينمو بشكل مختلف؛ قد تساعد استشارة مختص عند الحاجة.',
}[lang]);
