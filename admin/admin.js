import { loginWithEmailPassword, logout, watchAuth } from '/js/auth.js';
import { initFirebase } from '/js/firebase-app.js';
import { initBlogAdmin } from '/admin/blog-admin.js';
import { initTestsAdmin } from '/admin/tests-admin.js';

const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => [...document.querySelectorAll(sel)];

const PANEL_TITLES = {
    dashboard: 'Dashboard',
    blog: 'Blog Yönetimi',
    tests: 'Test Yönetimi',
    certificates: 'Sertifikalar',
    messages: 'Gelen Mesajlar',
    profile: 'Profil Düzenleme',
};

const showView = (view) => {
    const login = $('#login-screen');
    const admin = $('#admin-app');
    if (!login || !admin) return;

    if (view === 'admin') {
        login.classList.add('is-hidden');
        login.hidden = true;
        admin.classList.remove('is-hidden');
        admin.hidden = false;
        admin.style.display = 'grid';
    } else {
        admin.classList.add('is-hidden');
        admin.hidden = true;
        admin.style.display = 'none';
        login.classList.remove('is-hidden');
        login.hidden = false;
        login.style.display = 'grid';
    }
};

const showLogin = () => showView('login');

const showAdmin = async (user) => {
    if (!user) return;
    showView('admin');
    showError('');
    showSuccess('');

    const name = user.displayName || user.email?.split('@')[0] || 'Yönetici';
    const nameEl = $('#user-name');
    const emailEl = $('#user-email');
    if (nameEl) nameEl.textContent = name;
    if (emailEl) emailEl.textContent = user.email || '';

    const avatar = $('#user-avatar');
    if (avatar) {
        if (user.photoURL) {
            avatar.src = user.photoURL;
            avatar.hidden = false;
        } else {
            avatar.hidden = true;
        }
    }

    sessionStorage.setItem('adminSession', '1');
    await loadDashboardStats();
};

const showError = (msg) => {
    const el = $('#login-error');
    const ok = $('#login-success');
    if (!el) return;
    if (ok) ok.hidden = true;
    el.textContent = msg;
    el.hidden = !msg;
};

const showSuccess = (msg) => {
    const el = $('#login-success');
    const err = $('#login-error');
    if (!el) return;
    if (err) err.hidden = true;
    el.textContent = msg;
    el.hidden = !msg;
};

const setFirebaseStatus = (ready) => {
    const el = $('#firebase-status');
    if (!el) return;
    el.hidden = false;
    el.className = `firebase-status ${ready ? 'ok' : 'fail'}`;
    el.textContent = ready
        ? '✅ Firebase bağlantısı hazır. Giriş yapabilirsiniz.'
        : '❌ Firebase bağlanamadı. Live Server ile açın (dosyaya çift tıklamayın).';
};

const switchPanel = (panelId) => {
    $$('.nav-item').forEach(btn => btn.classList.toggle('active', btn.dataset.panel === panelId));
    $$('.panel').forEach(p => p.classList.toggle('active', p.id === `panel-${panelId}`));
    const title = $('#panel-title');
    if (title) title.textContent = PANEL_TITLES[panelId] || panelId;
    if (panelId === 'blog') initBlogAdmin();
    if (panelId === 'tests') initTestsAdmin();
};

const loadDashboardStats = async () => {
    try {
        const { getDashboardStats } = await import('/js/firestore.js');
        const stats = await getDashboardStats();
        $('#stat-blog').textContent = stats.blogCount;
        $('#stat-tests').textContent = stats.testCount;
        $('#stat-messages').textContent = stats.messageCount;
        $('#stat-certs').textContent = stats.certificateCount;

        const badge = $('#unread-badge');
        if (badge) {
            if (stats.unreadCount > 0) {
                badge.textContent = stats.unreadCount;
                badge.hidden = false;
            } else {
                badge.hidden = true;
            }
        }
    } catch {
        const ids = ['stat-blog', 'stat-tests', 'stat-messages', 'stat-certs'];
        ids.forEach(id => { const el = $(`#${id}`); if (el) el.textContent = '0'; });
    }
};

const handleLogin = async (email, password) => {
    const loginBtn = $('#login-btn');
    showError('');
    showSuccess('');

    if (loginBtn) {
        loginBtn.disabled = true;
        loginBtn.textContent = 'Giriş yapılıyor...';
    }

    try {
        const user = await loginWithEmailPassword(email, password);
        showSuccess('Giriş başarılı! Panel açılıyor...');
        await showAdmin(user);
    } catch (err) {
        console.error('[Admin giriş]', err);
        showError(err?.message || 'Giriş başarısız. Tekrar deneyin.');
        sessionStorage.removeItem('adminSession');
    } finally {
        if (loginBtn) {
            loginBtn.disabled = false;
            loginBtn.textContent = 'Giriş Yap';
        }
    }
};

const init = async () => {
    try {
        const { ready, auth } = await initFirebase();
        const configWarning = $('#config-warning');
        const loginForm = $('#login-form');
        const loginBtn = $('#login-btn');

        setFirebaseStatus(ready);

        if (!ready) {
            if (configWarning) configWarning.hidden = false;
            if (loginBtn) loginBtn.disabled = true;
        }

        loginForm?.addEventListener('submit', (e) => {
            e.preventDefault();
            e.stopPropagation();
            const email = $('#login-email')?.value ?? '';
            const password = $('#login-password')?.value ?? '';
            handleLogin(email, password);
        });

        $('#logout-btn')?.addEventListener('click', async () => {
            await logout();
            sessionStorage.removeItem('adminSession');
            const pw = $('#login-password');
            if (pw) pw.value = '';
            showLogin();
        });

        $$('.nav-item').forEach(btn => {
            btn.addEventListener('click', () => switchPanel(btn.dataset.panel));
        });

        watchAuth(
            (user) => { if (user) showAdmin(user); },
            (msg) => showError(msg),
        );

        // Sayfa yenilendiyse oturumu kontrol et
        if (auth?.currentUser && sessionStorage.getItem('adminSession') === '1') {
            await showAdmin(auth.currentUser);
            initBlogAdmin();
            initTestsAdmin();
        }

        window.__refreshDashboard = loadDashboardStats;
    } catch (err) {
        console.error('[Admin init]', err);
        showError('Panel yüklenemedi: ' + (err?.message || 'Bilinmeyen hata'));
    }
};

window.__adminReady = true;
init();
