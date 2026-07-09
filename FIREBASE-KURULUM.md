# Firebase Kurulum Rehberi — Adım Adım

Bu rehber, psikolog web sitenizi Firebase ile buluta bağlamanız için hazırlanmıştır.
Sunucu kurmanıza gerek yok; ücretsiz Spark planı başlangıç için yeterlidir.

---

## Genel Yol Haritası

| Adım | Konu | Durum |
|------|------|-------|
| 1 | Firebase kurulumu + Google girişi + Admin paneli | ✅ Hazır |
| 2 | Blog yazılarını Firestore'dan çekme | Sonraki |
| 3 | Test modüllerini yönetme | Sonraki |
| 4 | Sertifika yükleme | Sonraki |
| 5 | Gelen mesajları görüntüleme | Sonraki |
| 6 | Profil bilgilerini düzenleme | Sonraki |

---

## Adım 1: Firebase Projesi Oluşturma

### 1.1 Firebase Console'a gidin
- [https://console.firebase.google.com](https://console.firebase.google.com) adresine gidin
- Google hesabınızla giriş yapın
- **"Proje ekle"** (Add project) tıklayın
- Proje adı: `zeyneb-ahmet-psikolog` (veya istediğiniz bir ad)
- Google Analytics'i isteğe bağlı bırakabilirsiniz → **Proje oluştur**

### 1.2 Web uygulaması ekleyin
- Proje ana sayfasında **Web** ikonuna (`</>`) tıklayın
- Uygulama takma adı: `psikolog-web`
- **Uygulamayı kaydet**
- Karşınıza çıkan `firebaseConfig` objesini kopyalayın

### 1.3 Yapılandırma dosyasını oluşturun
Proje klasöründe:

```
js/firebase-config.example.js  →  js/firebase-config.js  (kopyala)
```

`js/firebase-config.js` dosyasını açın ve Firebase Console'dan aldığınız değerleri girin:

```javascript
export const firebaseConfig = {
    apiKey: 'AIza...',
    authDomain: 'proje-adi.firebaseapp.com',
    projectId: 'proje-adi',
    // ...
};

export const adminEmails = [
    'sizin@gmail.com',  // ← Google ile giriş yapacağınız e-posta
];
```

> ⚠️ `firebase-config.js` dosyasını kimseyle paylaşmayın. `.gitignore` dosyası bunu zaten hariç tutuyor.

---

## Adım 1.2: Authentication (E-posta / Şifre)

1. Firebase Console → **Authentication** → **Başlayın**
2. **Sign-in method** sekmesi → **E-posta/Parola** (Email/Password) → **Etkinleştir** → Kaydet
3. **Users** sekmesi → **Kullanıcı ekle** (Add user)
4. E-posta: `zeynoo00802@gmail.com` (veya kullanacağınız admin e-postası)
5. Şifre: Güçlü bir şifre belirleyin → **Kullanıcı ekle**

> Girişte **e-posta = kullanıcı adı** olarak kullanılır.  
> `js/firebase-config.js` içindeki `adminEmails` listesinde de aynı e-posta olmalıdır.

### (İsteğe bağlı) Google girişi
Artık kullanılmıyor. İsterseniz Authentication'da Google'ı kapatabilirsiniz.

---

## Adım 1.3: Firestore Veritabanı

1. Firebase Console → **Firestore Database** → **Veritabanı oluştur**
2. **Test modunda başlat** seçin (kuralları sonra güncelleyeceğiz)
3. Konum: `europe-west1` (Türkiye'ye en yakın) önerilir
4. **Etkinleştir**

### Güvenlik kurallarını yükleyin
1. Firestore → **Kurallar** sekmesi
2. Projedeki `firestore.rules` dosyasının içeriğini yapıştırın
3. `adminEmails` listesindeki e-postayı kendi Gmail adresinizle değiştirin
4. **Yayınla**

---

## Adım 1.4: Siteyi Çalıştırma

Firebase modülleri `import` kullandığı için siteyi bir **yerel sunucu** üzerinden açmanız gerekir.
Dosyayı doğrudan çift tıklayarak (`file://`) açarsanız modüller çalışmaz.

### VS Code / Cursor ile (önerilen)
1. **Live Server** eklentisini yükleyin
2. `index.html` dosyasına sağ tıklayın → **Open with Live Server**
3. Tarayıcıda `http://localhost:5500` açılır

### Terminal ile
```bash
npx serve .
```
veya
```bash
python -m http.server 8080
```

### Admin paneline giriş
- `http://localhost:5500/admin/admin.html` adresine gidin
- **Google ile Giriş Yap** butonuna tıklayın
- `adminEmails` listesindeki hesapla giriş yapın

---

## Firestore Koleksiyon Yapısı

| Koleksiyon | Açıklama | Kim yazar? |
|------------|----------|------------|
| `blog_posts` | Blog yazıları | Admin |
| `assessment_modules` | Test/değerlendirme modülleri | Admin |
| `messages` | İletişim formu mesajları | Herkes (form) |
| `certificates` | Sertifikalar | Admin |
| `site_profile` | Profil bilgileri | Admin |

### Örnek blog yazısı (`blog_posts` koleksiyonu)
```json
{
  "title": { "tr": "Kaygıyla Baş Etmenin 5 Yolu", "en": "...", "ar": "..." },
  "excerpt": { "tr": "Kısa özet...", "en": "...", "ar": "..." },
  "body": { "tr": "<p>İçerik...</p>", "en": "...", "ar": "..." },
  "published": true,
  "createdAt": "timestamp"
}
```

---

## Ücretsiz Plan Limitleri (Spark)

| Özellik | Limit |
|---------|-------|
| Firestore okuma | 50.000 / gün |
| Firestore yazma | 20.000 / gün |
| Authentication | Sınırsız |
| Depolama | 1 GB |

Kişisel bir psikolog sitesi için bu limitler fazlasıyla yeterlidir.

---

## Sonraki Adım

Adım 1 tamamlandıktan sonra bana **"Adım 2'ye geçelim"** yazın.
Blog yazılarını Firestore'dan çekip admin panelinden yönetilebilir hale getireceğiz.
