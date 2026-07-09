import {
    deleteTestModule,
    getAllTestModules,
    saveTestModule,
} from '/js/firestore.js';
import { DEFAULT_MODULES, EVALUATE_KEYS } from '/js/modules-default.js';

const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => [...document.querySelectorAll(sel)];
const LANGS = ['tr', 'en', 'ar'];

let editingKey = null;
let fieldsState = [];

const showToast = (msg, type = 'ok') => {
    const el = $('#tests-toast');
    if (!el) return;
    el.textContent = msg;
    el.className = `blog-toast ${type}`;
    el.hidden = false;
    clearTimeout(showToast._t);
    showToast._t = setTimeout(() => { el.hidden = true; }, 3000);
};

const field = (obj, key, lang) => obj?.[key]?.[lang] || obj?.[key]?.tr || '';

const renderList = async () => {
    const list = $('#tests-list');
    if (!list) return;
    list.innerHTML = '<p class="blog-loading">Yükleniyor...</p>';

    try {
        const modules = await getAllTestModules();
        if (!modules.length) {
            list.innerHTML = '<p class="blog-empty">Henüz test modülü yok. "Örnek Testleri Yükle" butonunu kullanın.</p>';
            return;
        }

        list.innerHTML = modules.map(m => `
            <article class="blog-list-item">
                <div class="blog-list-info">
                    <h4>${m.icon || '🧠'} ${field(m, 'title', 'tr')}</h4>
                    <p><code>${m.key}</code> · Sıra: ${m.order ?? '—'} · ${field(m, 'navLabel', 'tr')}</p>
                    <span class="blog-status ${m.published ? 'published' : 'draft'}">${m.published ? '✅ Yayında' : '📝 Taslak'}</span>
                </div>
                <div class="blog-list-actions">
                    <button type="button" class="btn btn-ghost btn-sm" data-action="edit" data-key="${m.key}">Düzenle</button>
                    <button type="button" class="btn btn-ghost btn-sm" data-action="toggle" data-key="${m.key}">${m.published ? 'Gizle' : 'Yayınla'}</button>
                    <button type="button" class="btn btn-danger btn-sm" data-action="delete" data-key="${m.key}">Sil</button>
                </div>
            </article>
        `).join('');
    } catch (err) {
        list.innerHTML = `<p class="blog-empty">Hata: ${err.message}</p>`;
    }
};

const renderFieldsBuilder = () => {
    const container = $('#test-fields-builder');
    if (!container) return;

    container.innerHTML = fieldsState.map((f, i) => `
        <div class="test-field-row" data-index="${i}">
            <div class="test-field-row-head">
                <strong>Soru ${i + 1}</strong>
                <button type="button" class="btn btn-danger btn-sm" data-remove-field="${i}">Kaldır</button>
            </div>
            <label>Alan adı (İngilizce, boşluksuz)<input type="text" data-f="name" value="${f.name || ''}" placeholder="ornek_soru"></label>
            <label>Türkçe soru<input type="text" data-f="label_tr" value="${f.label?.tr || ''}"></label>
            <label>Seçenekler TR (virgülle)<input type="text" data-f="opts_tr" value="${(f.options?.tr || []).join(', ')}"></label>
            <label>English question<input type="text" data-f="label_en" value="${f.label?.en || ''}"></label>
            <label>Options EN<input type="text" data-f="opts_en" value="${(f.options?.en || []).join(', ')}"></label>
            <label>السؤال بالعربية<input type="text" data-f="label_ar" value="${f.label?.ar || ''}" dir="rtl"></label>
            <label>خيارات AR<input type="text" data-f="opts_ar" value="${(f.options?.ar || []).join(', ')}" dir="rtl"></label>
        </div>
    `).join('');

    container.querySelectorAll('[data-remove-field]').forEach(btn => {
        btn.addEventListener('click', () => {
            fieldsState.splice(Number(btn.dataset.removeField), 1);
            renderFieldsBuilder();
        });
    });
};

const readFieldsFromBuilder = () => {
    const rows = $$('#test-fields-builder .test-field-row');
    return rows.map(row => {
        const get = (f) => row.querySelector(`[data-f="${f}"]`)?.value?.trim() || '';
        const splitOpts = (s) => s.split(',').map(x => x.trim()).filter(Boolean);
        const trOpts = splitOpts(get('opts_tr'));
        const enOpts = splitOpts(get('opts_en'));
        const arOpts = splitOpts(get('opts_ar'));
        return {
            name: get('name') || `q_${Math.random().toString(36).slice(2, 7)}`,
            label: { tr: get('label_tr'), en: get('label_en') || get('label_tr'), ar: get('label_ar') || get('label_tr') },
            options: { tr: trOpts, en: enOpts.length ? enOpts : trOpts, ar: arOpts.length ? arOpts : trOpts },
        };
    }).filter(f => f.label.tr && f.options.tr.length);
};

const openEditor = (mod = null) => {
    editingKey = mod?.key ?? null;
    const editor = $('#tests-editor');
    if (editor) editor.hidden = false;
    $('#tests-editor-title').textContent = editingKey ? 'Test Modülünü Düzenle' : 'Yeni Test Modülü';

    $('#test-key').value = mod?.key ?? '';
    $('#test-key').disabled = !!editingKey;
    $('#test-icon').value = mod?.icon ?? '🧠';
    $('#test-order').value = mod?.order ?? 1;
    $('#test-evaluate').innerHTML = EVALUATE_KEYS.map(e => `<option value="${e.value}"${mod?.evaluateKey === e.value ? ' selected' : ''}>${e.label}</option>`).join('');
    $('#test-published').checked = mod?.published ?? true;

    LANGS.forEach(lang => {
        $(`#test_nav_${lang}`).value = mod?.navLabel?.[lang] ?? '';
        $(`#test_title_${lang}`).value = mod?.title?.[lang] ?? '';
        $(`#test_desc_${lang}`).value = mod?.desc?.[lang] ?? '';
    });

    fieldsState = mod?.fields ? JSON.parse(JSON.stringify(mod.fields)) : [{ name: '', label: { tr: '', en: '', ar: '' }, options: { tr: [], en: [], ar: [] } }];
    renderFieldsBuilder();
    editor?.scrollIntoView({ behavior: 'smooth', block: 'start' });
};

const closeEditor = () => {
    editingKey = null;
    const editor = $('#tests-editor');
    if (editor) editor.hidden = true;
    $('#test-form')?.reset();
    fieldsState = [];
};

const collectForm = () => {
    const key = $('#test-key').value.trim().toLowerCase().replace(/[^a-z0-9_-]/g, '');
    if (!key) throw new Error('Modül anahtarı (key) zorunludur.');
    const data = {
        key,
        icon: $('#test-icon').value.trim() || '🧠',
        order: parseInt($('#test-order').value, 10) || 1,
        evaluateKey: $('#test-evaluate').value,
        published: $('#test-published').checked,
        navLabel: {}, title: {}, desc: {},
        fields: readFieldsFromBuilder(),
    };
    LANGS.forEach(lang => {
        data.navLabel[lang] = $(`#test_nav_${lang}`).value.trim();
        data.title[lang] = $(`#test_title_${lang}`).value.trim();
        data.desc[lang] = $(`#test_desc_${lang}`).value.trim();
    });
    if (!data.title.tr) throw new Error('Türkçe başlık zorunludur.');
    if (!data.fields.length) throw new Error('En az bir soru ekleyin.');
    return data;
};

const saveModule = async (e) => {
    e.preventDefault();
    const btn = $('#test-save-btn');
    try {
        const data = collectForm();
        if (btn) { btn.disabled = true; btn.textContent = 'Kaydediliyor...'; }
        await saveTestModule(data.key, data);
        showToast('Test modülü kaydedildi.');
        closeEditor();
        await renderList();
        if (window.__refreshDashboard) window.__refreshDashboard();
    } catch (err) {
        showToast(err.message, 'err');
    } finally {
        if (btn) { btn.disabled = false; btn.textContent = 'Kaydet'; }
    }
};

const seedModules = async () => {
    if (!confirm('6 örnek test modülü yüklensin mi?')) return;
    const btn = $('#tests-seed-btn');
    if (btn) btn.disabled = true;
    try {
        for (const m of DEFAULT_MODULES) await saveTestModule(m.key, m);
        showToast('Örnek testler yüklendi.');
        await renderList();
        if (window.__refreshDashboard) window.__refreshDashboard();
    } catch (err) {
        showToast(err.message, 'err');
    } finally {
        if (btn) btn.disabled = false;
    }
};

export const initTestsAdmin = () => {
    if ($('#tests-admin')?.dataset.initialized) return;
    $('#tests-admin').dataset.initialized = '1';

    $('#tests-new-btn')?.addEventListener('click', () => openEditor());
    $('#tests-seed-btn')?.addEventListener('click', seedModules);
    $('#tests-cancel-btn')?.addEventListener('click', closeEditor);
    $('#test-add-field')?.addEventListener('click', () => {
        fieldsState.push({ name: '', label: { tr: '', en: '', ar: '' }, options: { tr: [], en: [], ar: [] } });
        renderFieldsBuilder();
    });
    $('#test-form')?.addEventListener('submit', saveModule);

    $('#tests-list')?.addEventListener('click', async (e) => {
        const btn = e.target.closest('[data-action]');
        if (!btn) return;
        const key = btn.dataset.key;
        const modules = await getAllTestModules();
        const mod = modules.find(m => m.key === key);
        if (!mod) return;

        if (btn.dataset.action === 'edit') openEditor(mod);
        if (btn.dataset.action === 'toggle') {
            await saveTestModule(key, { ...mod, published: !mod.published });
            showToast(mod.published ? 'Modül gizlendi.' : 'Modül yayınlandı.');
            await renderList();
        }
        if (btn.dataset.action === 'delete') {
            if (!confirm(`"${key}" modülü silinsin mi?`)) return;
            await deleteTestModule(key);
            showToast('Modül silindi.');
            await renderList();
            if (window.__refreshDashboard) window.__refreshDashboard();
        }
    });

    renderList();
};
