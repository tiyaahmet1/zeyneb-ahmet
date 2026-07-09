import { getPublishedBlogPosts } from './firestore.js';
import { initFirebase } from './firebase-app.js';

const $ = (sel, root = document) => root.querySelector(sel);

const FALLBACK_POSTS = [
    {
        id: 'fallback-1',
        title: { tr: 'Kaygıyla Baş Etmenin 5 Yolu', en: '5 Ways to Cope with Anxiety', ar: '5 طرق للتعامل مع القلق' },
        excerpt: { tr: 'Kaygı, günlük yaşantıda odaklanmayı ve uyku düzenini etkileyebilir.', en: 'Anxiety can affect focus and sleep in daily life.', ar: 'قد يؤثر القلق على التركيز والنوم.' },
        meta: { tr: 'Kısa ve uygulanabilir yöntemlerle ruh sağlığınızı destekleyin.', en: 'Support your mental health with practical methods.', ar: 'ادعم صحتك النفسية بطرق عملية.' },
        body: { tr: '<p><strong>1. Nefes egzersizlerine başlayın:</strong> Derin, yavaş nefes almak sinir sistemini yatıştırır.</p><p><strong>2. Günlük rutin oluşturun:</strong> Tutarlı saatler zihninizi sabitlemeye yardımcı olur.</p><p><strong>3. Duygularınızı yazıya dökün:</strong> Endişe verici düşünceleri kağıda aktarmak onları yönetilebilir kılar.</p><p><strong>4. Fiziksel hareket ekleyin:</strong> Hafif yürüyüş kaygıyı azaltır.</p><p><strong>5. Yardım istemekten çekinmeyin:</strong> Destek almak güçlü olmaktır.</p>', en: '<p><strong>1. Start breathing exercises.</strong></p>', ar: '<p><strong>1. ابدأ تمارين التنفس.</strong></p>' },
    },
    {
        id: 'fallback-2',
        title: { tr: 'Sağlıklı İletişim İçin İpuçları', en: 'Tips for Healthy Communication', ar: 'نصائح للتواصل الصحي' },
        excerpt: { tr: 'İletişim, ilişkilerde güven ve anlayışın temelidir.', en: 'Communication is the foundation of trust.', ar: 'التواصل هو أساس الثقة.' },
        meta: { tr: 'Empati ve açık ifade ile ilişkilerinizi güçlendirin.', en: 'Strengthen relationships with empathy.', ar: 'قوِّ علاقاتك بالتعاطف.' },
        body: { tr: '<p><strong>1. Etkin dinleme pratiği yapın.</strong></p>', en: '<p><strong>1. Practice active listening.</strong></p>', ar: '<p><strong>1. مارس الاستماع الفعال.</strong></p>' },
    },
    {
        id: 'fallback-3',
        title: { tr: 'Sınav Stresiyle Nasıl Başarırsınız', en: 'How to Handle Exam Stress', ar: 'كيف تتعامل مع ضغط الامتحانات' },
        excerpt: { tr: 'Sınav haftası panik yaratabilir, ama doğru plan ile odağınızı koruyabilirsiniz.', en: 'Exam week can cause panic, but the right plan helps.', ar: 'قد تسبب أسبوع الامتحانات ذعراً.' },
        meta: { tr: 'Sınav dönemi stratejileri.', en: 'Exam season strategies.', ar: 'استراتيجيات موسم الامتحانات.' },
        body: { tr: '<p><strong>1. Planlı çalışma listesi hazırlayın.</strong></p>', en: '<p><strong>1. Make a study plan.</strong></p>', ar: '<p><strong>1. أعد خطة دراسة.</strong></p>' },
    },
];

let posts = [];
let currentLang = document.documentElement.lang || 'tr';

const field = (post, key, lang) => post[key]?.[lang] || post[key]?.tr || '';

const readMoreLabel = (lang) => ({ tr: 'Devamını Oku', en: 'Read More', ar: 'اقرأ المزيد' }[lang] || 'Devamını Oku');

const showArticle = (id) => {
    const post = posts.find(p => p.id === id);
    const details = $('#blog-details');
    if (!post || !details) return;

    const title = $('.blog-detail-title', details);
    const meta = $('.blog-detail-meta', details);
    const body = $('.blog-detail-body', details);
    if (title) title.textContent = field(post, 'title', currentLang);
    if (meta) meta.textContent = field(post, 'meta', currentLang);
    if (body) body.innerHTML = field(post, 'body', currentLang);

    details.classList.add('active');
    requestAnimationFrame(() => details.scrollIntoView({ behavior: 'smooth', block: 'start' }));
};

const renderGrid = () => {
    const grid = $('#blog-grid');
    if (!grid) return;

    if (!posts.length) {
        grid.innerHTML = '<p class="section-note">Henüz yayınlanmış blog yazısı yok.</p>';
        return;
    }

    grid.innerHTML = posts.map(post => `
        <article class="blog-card">
            <h3>${field(post, 'title', currentLang)}</h3>
            <p>${field(post, 'excerpt', currentLang)}</p>
            <a href="#blog-details" class="blog-link" data-article="${post.id}">${readMoreLabel(currentLang)}</a>
        </article>
    `).join('');

    grid.querySelectorAll('.blog-link').forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            showArticle(link.dataset.article);
        });
    });
};

const loadPosts = async () => {
    const { ready } = await initFirebase();
    if (!ready) return FALLBACK_POSTS;
    try {
        const remote = await getPublishedBlogPosts();
        return remote.length ? remote : FALLBACK_POSTS;
    } catch {
        return FALLBACK_POSTS;
    }
};

export const initBlogSection = async (lang) => {
    if (lang) currentLang = lang;
    posts = await loadPosts();
    renderGrid();
};

export const refreshBlogSection = (lang) => {
    if (lang) currentLang = lang;
    renderGrid();
    const details = $('#blog-details');
    if (details?.classList.contains('active')) {
        const activeId = posts.find(p => field(p, 'title', currentLang) === $('.blog-detail-title', details)?.textContent)?.id;
        if (activeId) showArticle(activeId);
    }
};

window.__refreshBlog = refreshBlogSection;

document.addEventListener('DOMContentLoaded', () => initBlogSection());
