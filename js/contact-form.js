/**
 * İletişim formunu Firestore'a kaydeder.
 * Firebase yapılandırılmamışsa mailto yöntemine düşer.
 */
import { saveContactMessage } from './firestore.js';
import { initFirebase } from './firebase-app.js';

const form = document.querySelector('.iletisim-form');

if (form) {
    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        e.stopImmediatePropagation();

        const name = form.querySelector('input[type="text"]').value.trim();
        const email = form.querySelector('input[type="email"]').value.trim();
        const message = form.querySelector('textarea').value.trim();

        if (!name || !email || !message) {
            alert('Lütfen tüm alanları doldurun.');
            return;
        }

        const btn = form.querySelector('button[type="submit"]');
        const originalText = btn.textContent;
        btn.disabled = true;
        btn.textContent = 'Gönderiliyor...';

        try {
            const { ready } = await initFirebase();

            if (ready) {
                await saveContactMessage({ name, email, message });
                alert('Mesajınız başarıyla gönderildi. En kısa sürede dönüş yapılacaktır.');
                form.reset();
            } else {
                const subject = encodeURIComponent(`İletişim: ${name}`);
                const body = encodeURIComponent(`Ad: ${name}\nEmail: ${email}\n\nMesaj:\n${message}`);
                window.location.href = `mailto:zeynebahmet@email.com?subject=${subject}&body=${body}`;
                alert('Mesajınız için teşekkürler. E-posta istemciniz açılıyor.');
                form.reset();
            }
        } catch (err) {
            console.error('[İletişim]', err);
            alert('Mesaj gönderilemedi. Lütfen daha sonra tekrar deneyin.');
        } finally {
            btn.disabled = false;
            btn.textContent = originalText;
        }
    }, true);
}
