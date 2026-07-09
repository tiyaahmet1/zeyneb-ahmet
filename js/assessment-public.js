import { getPublishedTestModules } from './firestore.js';
import { initFirebase } from './firebase-app.js';
import { DEFAULT_MODULES } from './modules-default.js';
import { evaluateModule } from './modules-evaluate.js';

const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

const SELECT_LABEL = { tr: 'Seçiniz', en: 'Select', ar: 'اختر' };

let modulesMap = {};
let moduleList = [];
let currentModule = null;
let currentLang = document.documentElement.lang || 'tr';

const field = (obj, key, lang) => obj?.[key]?.[lang] || obj?.[key]?.tr || '';

const toModulesMap = (list) => {
    const map = {};
    list.forEach(m => { map[m.key] = m; });
    return map;
};

const renderModuleButtons = () => {
    const aside = $('#module-list');
    if (!aside) return;

    if (!moduleList.length) {
        aside.innerHTML = '<p class="section-note">Henüz test modülü yok.</p>';
        return;
    }

    aside.innerHTML = moduleList.map(m => `
        <button type="button" class="module-button${m.key === currentModule ? ' active' : ''}" data-module="${m.key}">
            ${m.icon || '🧠'} ${field(m, 'navLabel', currentLang)}
        </button>
    `).join('');

    aside.querySelectorAll('.module-button').forEach(btn => {
        btn.addEventListener('click', () => setActiveModule(btn.dataset.module));
    });
};

const renderModuleFields = () => {
    const data = modulesMap[currentModule];
    const title = $('#module-title');
    const desc = $('#module-desc');
    const fields = $('#module-fields');
    if (!data || !title || !desc || !fields) return;

    title.textContent = field(data, 'title', currentLang);
    desc.textContent = field(data, 'desc', currentLang);
    fields.innerHTML = '';

    (data.fields || []).forEach(f => {
        const group = document.createElement('div');
        group.className = 'form-group';
        const label = document.createElement('label');
        label.textContent = field(f, 'label', currentLang);
        const select = document.createElement('select');
        select.name = f.name;
        select.required = true;
        const opts = (f.options?.[currentLang] || f.options?.tr || []).map(o => `<option value="${o}">${o}</option>`).join('');
        select.innerHTML = `<option value="">${SELECT_LABEL[currentLang] || SELECT_LABEL.tr}</option>${opts}`;
        group.append(label, select);
        fields.appendChild(group);
    });
};

const setActiveModule = (key) => {
    if (!modulesMap[key]) return;
    currentModule = key;
    const result = $('#module-result');
    if (result) result.innerHTML = '';
    renderModuleButtons();
    renderModuleFields();
};

const bindForm = () => {
    const form = $('#module-form');
    if (!form || form.dataset.bound) return;
    form.dataset.bound = '1';
    form.addEventListener('submit', (e) => {
        e.preventDefault();
        const data = Object.fromEntries([...form.elements].filter(el => el.name).map(el => [el.name, el.value]));
        const mod = modulesMap[currentModule];
        if (!mod) return;
        const result = evaluateModule(mod, data, currentLang);
        const el = $('#module-result');
        if (el) el.innerHTML = `<p>${result.replace(/\n/g, '<br>')}</p>`;
    });
};

const loadModules = async () => {
    const { ready } = await initFirebase();
    if (!ready) {
        moduleList = DEFAULT_MODULES.filter(m => m.published);
        modulesMap = toModulesMap(moduleList);
        return;
    }
    try {
        const remote = await getPublishedTestModules();
        moduleList = remote.length ? remote : DEFAULT_MODULES.filter(m => m.published);
    } catch {
        moduleList = DEFAULT_MODULES.filter(m => m.published);
    }
    modulesMap = toModulesMap(moduleList);
};

export const refreshAssessment = (lang) => {
    if (lang) currentLang = lang;
    renderModuleButtons();
    renderModuleFields();
};

export const initAssessment = async () => {
    await loadModules();
    if (moduleList.length && !currentModule) currentModule = moduleList[0].key;
    bindForm();
    renderModuleButtons();
    renderModuleFields();

    const hash = window.location.hash.replace('#', '');
    if (modulesMap[hash]) setActiveModule(hash);
};

window.__refreshAssessment = refreshAssessment;

document.addEventListener('DOMContentLoaded', initAssessment);
