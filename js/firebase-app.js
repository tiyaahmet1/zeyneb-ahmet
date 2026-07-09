import { initializeApp } from 'https://www.gstatic.com/firebasejs/11.6.0/firebase-app.js';
import { getAuth } from 'https://www.gstatic.com/firebasejs/11.6.0/firebase-auth.js';
import { getFirestore } from 'https://www.gstatic.com/firebasejs/11.6.0/firebase-firestore.js';

let app = null;
let auth = null;
let db = null;
let configLoaded = false;

const loadConfig = async () => {
    try {
        const mod = await import('./firebase-config.js');
        return mod;
    } catch (err) {
        console.error('[Firebase] Config yüklenemedi:', err);
        return null;
    }
};

let cachedAdminEmails = [];

export const initFirebase = async () => {
    if (configLoaded) {
        return { app, auth, db, adminEmails: cachedAdminEmails, ready: true };
    }

    const configMod = await loadConfig();
    if (!configMod?.firebaseConfig?.apiKey || configMod.firebaseConfig.apiKey.startsWith('BURAYA_')) {
        return { app: null, auth: null, db: null, adminEmails: configMod?.adminEmails ?? [], ready: false };
    }

    app = initializeApp(configMod.firebaseConfig);
    auth = getAuth(app);
    db = getFirestore(app);
    cachedAdminEmails = configMod.adminEmails ?? [];
    configLoaded = true;

    return {
        app,
        auth,
        db,
        adminEmails: cachedAdminEmails,
        ready: true,
    };
};

export const getFirebase = () => ({ app, auth, db, ready: configLoaded });
