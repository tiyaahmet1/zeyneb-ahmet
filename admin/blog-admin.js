import {
    createBlogPost,
    deleteBlogPost,
    getAllBlogPosts,
    updateBlogPost,
} from '/js/firestore.js';

const $ = (sel) => document.querySelector(sel);
const LANGS = ['tr', 'en', 'ar'];
const LANG_LABELS = { tr: 'Türkçe', en: 'English', ar: 'العربية' };

let editingId = null;

const DEFAULT_POSTS = [
    {
        title: { tr: 'Kaygıyla Baş Etmenin 5 Yolu', en: '5 Ways to Cope with Anxiety', ar: '5 طرق للتعامل مع القلق' },
        excerpt: {
            tr: 'Kaygı, günlük yaşantıda odaklanmayı ve uyku düzenini etkileyebilir. Bu yazıda nefes egzersizleri, rutin oluşturma ve düşünce kaydı gibi somut adımlarla nasıl daha dengeli hissedebileceğinizi anlatıyorum.',
            en: 'Anxiety can affect focus and sleep in daily life. This article covers concrete steps like breathing exercises, routines, and thought journaling.',
            ar: 'قد يؤثر القلق على التركيز والنوم في الحياة اليومية. يتناول هذا المقال خطوات عملية.',
        },
        meta: {
            tr: 'Kısa ve uygulanabilir yöntemlerle ruh sağlığınızı destekleyin.',
            en: 'Support your mental health with practical methods.',
            ar: 'ادعم صحتك النفسية بطرق عملية.',
        },
        body: {
            tr: '<p><strong>1. Nefes egzersizlerine başlayın:</strong> Derin, yavaş nefes almak sinir sistemini yatıştırır.</p><p><strong>2. Günlük rutin oluşturun:</strong> Tutarlı saatler zihninizi sabitlemeye yardımcı olur.</p><p><strong>3. Duygularınızı yazıya dökün:</strong> Endişe verici düşünceleri kağıda aktarmak onları yönetilebilir kılar.</p><p><strong>4. Fiziksel hareket ekleyin:</strong> Hafif yürüyüş kaygıyı azaltır.</p><p><strong>5. Yardım istemekten çekinmeyin:</strong> Destek almak güçlü olmaktır.</p>',
            en: '<p><strong>1. Start breathing exercises:</strong> Deep, slow breathing calms the nervous system.</p><p><strong>2. Build a daily routine:</strong> Consistent hours help stabilize your mind.</p><p><strong>3. Write down your feelings:</strong> Putting worries on paper makes them manageable.</p><p><strong>4. Add physical movement:</strong> Light walks reduce anxiety.</p><p><strong>5. Don\'t hesitate to ask for help:</strong> Seeking support is a sign of strength.</p>',
            ar: '<p><strong>1. ابدأ تمارين التنفس:</strong> التنفس العميق يهدئ الجهاز العصبي.</p><p><strong>2. أنشئ روتيناً يومياً:</strong> الساعات الثابتة تساعد على استقرار ذهنك.</p><p><strong>3. دوّن مشاعرك:</strong> كتابة المخاوف تجعلها قابلة للإدارة.</p><p><strong>4. أضف حركة جسدية:</strong> المشي الخفيف يقلل القلق.</p><p><strong>5. لا تتردد في طلب المساعدة:</strong> طلب الدعم علامة قوة.</p>',
        },
        published: true,
    },
    {
        title: { tr: 'Sağlıklı İletişim İçin İpuçları', en: 'Tips for Healthy Communication', ar: 'نصائح للتواصل الصحي' },
        excerpt: {
            tr: 'İletişim, ilişkilerde güven ve anlayışın temelidir. Bu rehberde etkin dinleme, duygularınızı açıkça ifade etme ve çatışma anlarında sakin kalma tekniklerine değiniyorum.',
            en: 'Communication is the foundation of trust and understanding in relationships.',
            ar: 'التواصل هو أساس الثقة والتفاهم في العلاقات.',
        },
        meta: {
            tr: 'Empati ve açık ifade ile ilişkilerinizi güçlendirin.',
            en: 'Strengthen relationships with empathy and clear expression.',
            ar: 'قوِّ علاقاتك بالتعاطف والتعبير الواضح.',
        },
        body: {
            tr: '<p><strong>1. Etkin dinleme pratiği yapın:</strong> Sözünü kesmeden dinleyin.</p><p><strong>2. Duygularınızı net ifade edin:</strong> "Böyle hissediyorum" demek iletişimi güçlendirir.</p><p><strong>3. Sınırlarınızı belirleyin:</strong> Saygılı sınırlar ilişkiyi dengeler.</p><p><strong>4. Çatışma anlarında mola verin:</strong> Kısa ara yapıcı konuşma fırsatı verir.</p>',
            en: '<p><strong>1. Practice active listening:</strong> Listen without interrupting.</p><p><strong>2. Express feelings clearly:</strong> Saying "I feel this way" builds trust.</p><p><strong>3. Set boundaries:</strong> Respectful boundaries balance relationships.</p><p><strong>4. Take breaks during conflict:</strong> A short pause enables constructive talk.</p>',
            ar: '<p><strong>1. مارس الاستماع الفعال:</strong> استمع دون مقاطعة.</p><p><strong>2. عبّر عن مشاعرك بوضوح:</strong> قول "أشعر هكذا" يبني الثقة.</p><p><strong>3. حدد حدودك:</strong> الحدود المحترمة توازن العلاقة.</p><p><strong>4. خذ استراحة أثناء الخلاف:</strong> وقفة قصيرة تتيح حواراً بناءً.</p>',
        },
        published: true,
    },
    {
        title: { tr: 'Sınav Stresiyle Nasıl Başarırsınız', en: 'How to Handle Exam Stress', ar: 'كيف تتعامل مع ضغط الامتحانات' },
        excerpt: {
            tr: 'Sınav haftası panik yaratabilir, ama doğru plan ve nefes yönetimi ile odağınızı koruyabilirsiniz.',
            en: 'Exam week can cause panic, but with the right plan you can stay focused.',
            ar: 'قد تسبب أسبوع الامتحانات ذعراً، لكن بالتخطيط الصحيح يمكنك الحفاظ على تركيزك.',
        },
        meta: {
            tr: 'Sınav dönemi için odaklanma ve rahatlama stratejilerini keşfedin.',
            en: 'Discover focus and relaxation strategies for exam season.',
            ar: 'اكتشف استراتيجيات التركيز والاسترخاء لموسم الامتحانات.',
        },
        body: {
            tr: '<p><strong>1. Planlı çalışma listesi hazırlayın:</strong> Konuları küçük parçalara ayırın.</p><p><strong>2. Molaları düzenli kullanın:</strong> 45 dakika çalışma, 10-15 dakika mola.</p><p><strong>3. Uyku ve beslenmeye dikkat edin:</strong> Yeterli uyku öğrenmeyi artırır.</p><p><strong>4. Olumlu düşünceyi sürdürün:</strong> "Yapabilirim" yaklaşımı kaygıyı azaltır.</p>',
            en: '<p><strong>1. Make a study plan:</strong> Break topics into small parts.</p><p><strong>2. Take regular breaks:</strong> 45 minutes study, 10-15 minutes rest.</p><p><strong>3. Prioritize sleep and nutrition:</strong> Adequate sleep boosts learning.</p><p><strong>4. Keep a positive mindset:</strong> An "I can do this" attitude reduces anxiety.</p>',
            ar: '<p><strong>1. أعد خطة دراسة:</strong> قسّم المواضيع إلى أجزاء صغيرة.</p><p><strong>2. خذ استراحات منتظمة:</strong> 45 دقيقة دراسة، 10-15 دقيقة راحة.</p><p><strong>3. اهتم بالنوم والتغذية:</strong> النوم الكافي يعزز التعلم.</p><p><strong>4. حافظ على تفكير إيجابي:</strong> عقلية "أستطيع" تقلل القلق.</p>',
        },
        published: true,
    },
];

const showToast = (msg, type = 'ok') => {
    const el = $('#blog-toast');
    if (!el) return;
    el.textContent = msg;
    el.className = `blog-toast ${type}`;
    el.hidden = false;
    clearTimeout(showToast._t);
    showToast._t = setTimeout(() => { el.hidden = true; }, 3000);
};

const getLangField = (post, field, lang) => post[field]?.[lang] || post[field]?.tr || '';

const renderList = async () => {
    const list = $('#blog-list');
    if (!list) return;

    list.innerHTML = '<p class="blog-loading">Yükleniyor...</p>';

    try {
        const posts = await getAllBlogPosts();

        if (!posts.length) {
            list.innerHTML = '<p class="blog-empty">Henüz blog yazısı yok. "Yeni Yazı" veya "Örnek Yazıları Yükle" butonunu kullanın.</p>';
            return;
        }

        list.innerHTML = posts.map(post => `
            <article class="blog-list-item" data-id="${post.id}">
                <div class="blog-list-info">
                    <h4>${getLangField(post, 'title', 'tr')}</h4>
                    <p>${getLangField(post, 'excerpt', 'tr').slice(0, 100)}...</p>
                    <span class="blog-status ${post.published ? 'published' : 'draft'}">${post.published ? '✅ Yayında' : '📝 Taslak'}</span>
                </div>
                <div class="blog-list-actions">
                    <button type="button" class="btn btn-ghost btn-sm" data-action="edit" data-id="${post.id}">Düzenle</button>
                    <button type="button" class="btn btn-ghost btn-sm" data-action="toggle" data-id="${post.id}">${post.published ? 'Yayından Kaldır' : 'Yayınla'}</button>
                    <button type="button" class="btn btn-danger btn-sm" data-action="delete" data-id="${post.id}">Sil</button>
                </div>
            </article>
        `).join('');
    } catch (err) {
        list.innerHTML = `<p class="blog-empty">Hata: ${err.message}</p>`;
    }
};

const openEditor = (post = null) => {
    editingId = post?.id ?? null;
    const editor = $('#blog-editor');
    const form = $('#blog-form');
    const title = $('#blog-editor-title');
    if (!editor || !form) return;

    title.textContent = editingId ? 'Yazıyı Düzenle' : 'Yeni Blog Yazısı';
    editor.hidden = false;

    LANGS.forEach(lang => {
        $(`#title_${lang}`).value = post?.title?.[lang] ?? '';
        $(`#excerpt_${lang}`).value = post?.excerpt?.[lang] ?? '';
        $(`#meta_${lang}`).value = post?.meta?.[lang] ?? '';
        $(`#body_${lang}`).value = (post?.body?.[lang] ?? '').replace(/<\/p>\s*<p>/g, '\n\n').replace(/<[^>]+>/g, '');
    });
    $('#blog-published').checked = post?.published ?? true;
    editor.scrollIntoView({ behavior: 'smooth', block: 'start' });
};

const closeEditor = () => {
    editingId = null;
    const editor = $('#blog-editor');
    const form = $('#blog-form');
    if (editor) editor.hidden = true;
    if (form) form.reset();
};

const textToHtml = (text) => text.trim().split(/\n\n+/).filter(Boolean)
    .map(p => `<p>${p.replace(/\n/g, '<br>')}</p>`).join('');

const collectFormData = () => {
    const data = { title: {}, excerpt: {}, meta: {}, body: {}, published: $('#blog-published').checked };
    LANGS.forEach(lang => {
        data.title[lang] = $(`#title_${lang}`).value.trim();
        data.excerpt[lang] = $(`#excerpt_${lang}`).value.trim();
        data.meta[lang] = $(`#meta_${lang}`).value.trim();
        data.body[lang] = textToHtml($(`#body_${lang}`).value);
    });
    return data;
};

const savePost = async (e) => {
    e.preventDefault();
    const data = collectFormData();
    if (!data.title.tr) {
        showToast('Türkçe başlık zorunludur.', 'err');
        return;
    }

    const btn = $('#blog-save-btn');
    if (btn) { btn.disabled = true; btn.textContent = 'Kaydediliyor...'; }

    try {
        if (editingId) {
            await updateBlogPost(editingId, data);
            showToast('Yazı güncellendi.');
        } else {
            await createBlogPost(data);
            showToast('Yazı eklendi.');
        }
        closeEditor();
        await renderList();
        if (window.__refreshDashboard) window.__refreshDashboard();
    } catch (err) {
        showToast(err.message, 'err');
    } finally {
        if (btn) { btn.disabled = false; btn.textContent = 'Kaydet'; }
    }
};

const seedPosts = async () => {
    if (!confirm('3 örnek blog yazısı yüklensin mi?')) return;
    const btn = $('#blog-seed-btn');
    if (btn) btn.disabled = true;
    try {
        for (const post of DEFAULT_POSTS) await createBlogPost(post);
        showToast('Örnek yazılar yüklendi.');
        await renderList();
        if (window.__refreshDashboard) window.__refreshDashboard();
    } catch (err) {
        showToast(err.message, 'err');
    } finally {
        if (btn) btn.disabled = false;
    }
};

export const initBlogAdmin = () => {
    if ($('#blog-admin')?.dataset.initialized) return;
    const root = $('#blog-admin');
    if (root) root.dataset.initialized = '1';

    $('#blog-new-btn')?.addEventListener('click', () => openEditor());
    $('#blog-seed-btn')?.addEventListener('click', seedPosts);
    $('#blog-cancel-btn')?.addEventListener('click', closeEditor);
    $('#blog-form')?.addEventListener('submit', savePost);

    $('#blog-list')?.addEventListener('click', async (e) => {
        const btn = e.target.closest('[data-action]');
        if (!btn) return;
        const id = btn.dataset.id;
        const action = btn.dataset.action;

        if (action === 'edit') {
            const posts = await getAllBlogPosts();
            const post = posts.find(p => p.id === id);
            if (post) openEditor(post);
        }

        if (action === 'toggle') {
            const posts = await getAllBlogPosts();
            const post = posts.find(p => p.id === id);
            if (post) {
                await updateBlogPost(id, { published: !post.published });
                showToast(post.published ? 'Yayından kaldırıldı.' : 'Yayınlandı.');
                await renderList();
            }
        }

        if (action === 'delete') {
            if (!confirm('Bu yazı silinsin mi?')) return;
            await deleteBlogPost(id);
            showToast('Yazı silindi.');
            await renderList();
            if (window.__refreshDashboard) window.__refreshDashboard();
        }
    });

    renderList();
};

export { LANG_LABELS };
