import {
    addDoc,
    collection,
    deleteDoc,
    doc,
    getDoc,
    getDocs,
    orderBy,
    query,
    serverTimestamp,
    setDoc,
    updateDoc,
    where,
} from 'https://www.gstatic.com/firebasejs/11.6.0/firebase-firestore.js';
import { initFirebase } from './firebase-app.js';

/** Firestore koleksiyon isimleri */
export const COLLECTIONS = {
    BLOG: 'blog_posts',
    TESTS: 'assessment_modules',
    MESSAGES: 'messages',
    CERTIFICATES: 'certificates',
    PROFILE: 'site_profile',
};

const getDb = async () => {
    const { db, ready } = await initFirebase();
    if (!ready || !db) throw new Error('Firebase yapılandırılmamış.');
    return db;
};

const sortByDate = (posts) => posts.sort((a, b) => {
    const ta = a.createdAt?.seconds ?? a.createdAt?.toMillis?.() / 1000 ?? 0;
    const tb = b.createdAt?.seconds ?? b.createdAt?.toMillis?.() / 1000 ?? 0;
    return tb - ta;
});

const mapDocs = (snap) => snap.docs.map(d => ({ id: d.id, ...d.data() }));

/* ── Mesajlar (herkese açık yazma) ───────────────────────── */
export const saveContactMessage = async ({ name, email, message }) => {
    const db = await getDb();
    return addDoc(collection(db, COLLECTIONS.MESSAGES), {
        name,
        email,
        message,
        read: false,
        createdAt: serverTimestamp(),
    });
};

/* ── Blog ────────────────────────────────────────────────── */
export const getAllBlogPosts = async () => {
    const db = await getDb();
    const snap = await getDocs(collection(db, COLLECTIONS.BLOG));
    return sortByDate(mapDocs(snap));
};

export const getPublishedBlogPosts = async () => {
    const db = await getDb();
    const q = query(collection(db, COLLECTIONS.BLOG), where('published', '==', true));
    const snap = await getDocs(q);
    return sortByDate(mapDocs(snap));
};

export const getBlogPost = async (id) => {
    const db = await getDb();
    const snap = await getDoc(doc(db, COLLECTIONS.BLOG, id));
    return snap.exists() ? { id: snap.id, ...snap.data() } : null;
};

export const createBlogPost = async (data) => {
    const db = await getDb();
    return addDoc(collection(db, COLLECTIONS.BLOG), {
        ...data,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
    });
};

export const updateBlogPost = async (id, data) => {
    const db = await getDb();
    await updateDoc(doc(db, COLLECTIONS.BLOG, id), {
        ...data,
        updatedAt: serverTimestamp(),
    });
};

export const deleteBlogPost = async (id) => {
    const db = await getDb();
    await deleteDoc(doc(db, COLLECTIONS.BLOG, id));
};

/* ── Test modülleri ──────────────────────────────────────── */
export const getAllTestModules = async () => {
    const db = await getDb();
    const snap = await getDocs(collection(db, COLLECTIONS.TESTS));
    return mapDocs(snap).sort((a, b) => (a.order ?? 99) - (b.order ?? 99));
};

export const getPublishedTestModules = async () => {
    const db = await getDb();
    const q = query(collection(db, COLLECTIONS.TESTS), where('published', '==', true));
    const snap = await getDocs(q);
    return mapDocs(snap).sort((a, b) => (a.order ?? 99) - (b.order ?? 99));
};

export const saveTestModule = async (key, data) => {
    const db = await getDb();
    const ref = doc(db, COLLECTIONS.TESTS, key);
    const existing = await getDoc(ref);
    await setDoc(ref, {
        ...data,
        key,
        updatedAt: serverTimestamp(),
        ...(existing.exists() ? {} : { createdAt: serverTimestamp() }),
    }, { merge: true });
};

export const deleteTestModule = async (key) => {
    const db = await getDb();
    await deleteDoc(doc(db, COLLECTIONS.TESTS, key));
};

/* ── Profil (herkese açık okuma) ─────────────────────────── */
export const getSiteProfile = async () => {
    const db = await getDb();
    const ref = doc(db, COLLECTIONS.PROFILE, 'main');
    const snap = await getDoc(ref);
    return snap.exists() ? snap.data() : null;
};

export const saveSiteProfile = async (data) => {
    const db = await getDb();
    const ref = doc(db, COLLECTIONS.PROFILE, 'main');
    return setDoc(ref, { ...data, updatedAt: serverTimestamp() }, { merge: true });
};

/* ── Admin: istatistikler ──────────────────────────────────── */
export const getDashboardStats = async () => {
    const db = await getDb();
    const [blog, tests, messages, certs] = await Promise.all([
        getDocs(collection(db, COLLECTIONS.BLOG)),
        getDocs(collection(db, COLLECTIONS.TESTS)),
        getDocs(collection(db, COLLECTIONS.MESSAGES)),
        getDocs(collection(db, COLLECTIONS.CERTIFICATES)),
    ]);
    const unread = messages.docs.filter(d => !d.data().read).length;
    return {
        blogCount: blog.size,
        testCount: tests.size,
        messageCount: messages.size,
        unreadCount: unread,
        certificateCount: certs.size,
    };
};
