import {
    onAuthStateChanged,
    setPersistence,
    browserLocalPersistence,
    signInWithEmailAndPassword,
    signOut,
} from 'https://www.gstatic.com/firebasejs/11.6.0/firebase-auth.js';
import { initFirebase } from './firebase-app.js';

const AUTH_ERRORS = {
    'auth/invalid-email': 'Geçersiz e-posta adresi.',
    'auth/user-disabled': 'Bu hesap devre dışı bırakılmış.',
    'auth/user-not-found': 'E-posta veya şifre hatalı.',
    'auth/wrong-password': 'E-posta veya şifre hatalı.',
    'auth/invalid-credential': 'E-posta veya şifre hatalı.',
    'auth/too-many-requests': 'Çok fazla deneme. Lütfen biraz bekleyin.',
    'auth/network-request-failed': 'İnternet bağlantınızı kontrol edin.',
    'auth/operation-not-allowed': 'Firebase\'de E-posta/Parola girişi etkin değil. Console → Authentication → E-posta/Parola → Etkinleştir.',
    'auth/missing-password': 'Şifre gerekli.',
};

const normalizeEmail = (email) => (email || '').trim().toLowerCase();

const isAllowedAdmin = (email, adminEmails) => {
    const normalized = normalizeEmail(email);
    return adminEmails.some((e) => normalizeEmail(e) === normalized);
};

const verifyAdmin = async (auth, user, adminEmails) => {
    if (!isAllowedAdmin(user.email, adminEmails)) {
        await signOut(auth);
        throw new Error(`Bu hesabın yönetici yetkisi yok. (${user.email})`);
    }
    return user;
};

export const loginWithEmailPassword = async (email, password) => {
    const { auth, adminEmails, ready } = await initFirebase();
    if (!ready || !auth) {
        throw new Error('Firebase bağlanamadı. Sayfayı Live Server ile açın (file:// çalışmaz).');
    }

    const trimmedEmail = normalizeEmail(email);
    if (!trimmedEmail || !password) throw new Error('E-posta ve şifre gerekli.');

    if (!isAllowedAdmin(trimmedEmail, adminEmails)) {
        throw new Error('Bu e-posta yönetici listesinde yok. firebase-config.js dosyasını kontrol edin.');
    }

    try {
        await setPersistence(auth, browserLocalPersistence);
        const result = await signInWithEmailAndPassword(auth, trimmedEmail, password);
        return verifyAdmin(auth, result.user, adminEmails);
    } catch (err) {
        console.error('[Giriş hatası]', err.code, err.message);
        const msg = AUTH_ERRORS[err.code] || err.message || 'Giriş başarısız.';
        throw new Error(msg);
    }
};

export const logout = async () => {
    const { auth } = await initFirebase();
    if (auth) await signOut(auth);
};

export const watchAuth = async (onUser, onError) => {
    const { auth, adminEmails, ready } = await initFirebase();

    if (!ready || !auth) {
        onUser(null);
        return () => {};
    }

    return onAuthStateChanged(auth, async (user) => {
        if (!user) {
            onUser(null);
            return;
        }
        if (!isAllowedAdmin(user.email, adminEmails)) {
            await signOut(auth);
            onError?.('Bu hesabın yönetici yetkisi yok.');
            onUser(null);
            return;
        }
        onUser(user);
    }, (err) => onError?.(err.message));
};

export const isAdminEmail = async (email) => {
    const { adminEmails, ready } = await initFirebase();
    return ready && isAllowedAdmin(email, adminEmails);
};
