Canlı adres: https://ercanaziz-frontend.vercel.app

# Kampüs Etkinlikleri

Web Teknolojileri dersi proje reposu. Fakültedeki seminer, atölye, söyleşi ve yarışmaları listeleyen, arayan; giriş yapan kullanıcının kendi etkinliklerini ekleyip güncelleyip silebildiği uygulama. Frontend (React) verisini kendi belleğinde tutmaz; her şeyi backend'deki REST API'den Axios ile alır.

## Kurulum ve çalıştırma

İki ayrı terminal gerekir: biri backend, biri frontend için. Önce backend açılır.

**1. terminal: backend** (`http://localhost:3000`)

```bash
cd backend
npm install
cp .env.example .env
npm run seed
npm run dev
```

`backend/.env` içindeki `MONGODB_URI` ve `JWT_SECRET` değerlerini kendi değerlerinizle değiştirin; ayrıntı `backend/README.md` içinde.

**2. terminal: frontend** (`http://localhost:5173`)

```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

Üretim derlemesi için `npm run build`, derlenmiş hâli görmek için `npm run preview`.

## Ortam değişkenleri

`.env` dosyaları GitHub'a gönderilmez; her iki klasörde de örneği `.env.example` olarak durur.

| Dosya | Değişken | Örnek | Açıklama |
|---|---|---|---|
| `frontend/.env` | `VITE_API_BASE_URL` | `http://localhost:3000` | Frontend'in istek attığı API adresi |
| `backend/.env` | `CORS_ORIGIN` | `http://localhost:5173` | API'ye tarayıcıdan istek atmasına izin verilen tek adres |

Frontend kodunda API adresi yazılı değildir ve yedek adres yoktur; adres yalnızca `VITE_API_BASE_URL` değişkeninden okunur. `CORS_ORIGIN` frontend adresiyle harfi harfine aynı olmalıdır (sonunda `/` olmadan). `.env` değişince ilgili sunucu yeniden başlatılmalıdır. Backend'in diğer değişkenleri `backend/README.md` içindedir.

## Route listesi

| Adres | Sayfa | İçerik |
|---|---|---|
| `/` | HomePage | Yaklaşan etkinlikler (`GET /events/upcoming`) |
| `/events` | EventsPage | Tüm etkinlikler; arama ve kategori API'ye parametre olarak gider (`GET /events?search=&category=`) |
| `/events/:id` | EventDetailPage | Tek etkinliğin detayı (`GET /events/:id`); yoksa "Kayıt bulunamadı." |
| `/login` | LoginPage | Giriş (`POST /auth/login`); token `localStorage`'a yazılır |
| `/register` | RegisterPage | Kayıt (`POST /auth/register`), ardından otomatik giriş |
| `/forgot-password` | ForgotPasswordPage | Şifre sıfırlama formu (demo) |
| `/admin` | AdminPage | Yönetim tablosu; Düzenle ve Sil yalnızca etkinliğin sahibine görünür. **Giriş gerekir.** |
| `/admin/new` | AddEventPage | Etkinlik ekleme formu (`POST /events`). **Giriş gerekir.** |
| `/admin/:id/edit` | EditEventPage | Dolu gelen güncelleme formu (`PATCH /events/:id`); sahibi değilse form yerine mesaj. **Giriş gerekir.** |
| `*` | NotFoundPage | Sayfa bulunamadı |

Giriş gerektiren sayfaları giriş yapmadan açan kullanıcı `/login` sayfasına yönlendirilir.

## Ekran durumları

| Durum | Ekranda görünen |
|---|---|
| Yanıt bekleniyor | "Yükleniyor..." |
| Liste boş | "Henüz etkinlik yok." |
| API'ye ulaşılamıyor | "Sunucuya ulaşılamadı." (`role="alert"`) |
| Etkinlik yok (404) | "Kayıt bulunamadı." |
| Giriş gerekli (401) | "Giriş yapmalısınız." |
| Başkasının etkinliği (403) | "Bu etkinlik size ait değil." |
| Hatalı giriş | "E-posta ya da şifre hatalı." |
| E-posta kayıtlı (409) | "Bu e-posta zaten kayıtlı." |

Form gönderilirken düğme pasifleşir ve yazısı değişir ("Gönderiliyor...", "Giriş yapılıyor..."); çift tıklama tek kayıt oluşturur. Hata olursa yazılanlar silinmez.

## Oturum

Giriş yapınca backend'in verdiği token `localStorage`'da saklanır ve ortak Axios istemcisindeki interceptor onu her isteğe `Authorization: Bearer <token>` başlığıyla ekler. Sayfa yenilenince uygulama token'la `GET /auth/me` çağırıp kullanıcıyı geri yükler; token geçersizse (401) silinir. Menüde giriş yapan kullanıcının adı ve "Çıkış" düğmesi görünür; çıkış token'ı siler.

Düğmeleri gizlemek güvenlik değildir, yalnızca arayüzü düzgün gösterir. Asıl kontrol backend'dedir: başkasının etkinliğine giden istek `403` alır.

## Sprint klasörleri

| Klasör | İçerik |
|---|---|
| `sprint1/` | Yalnızca HTML, beş sayfa |
| `sprint2/` | CSS ve responsive tasarım (`css/2311012048.css`) |
| `sprint3/` | JavaScript ve DOM: `js/data.js` verisi, arama ve kategori filtresi, `?id=` ile detay, form doğrulama |
| `frontend/` | Sprint 4–6, vize ve Sprint 11: Vite + React + TypeScript, React Router, Context, Axios ile API bağlantısı |
| `backend/` | Sprint 7–11: Express REST API, MongoDB + Mongoose; etkinlik ekleme, güncelleme, silme, arama ve yaklaşan etkinlikler; kayıt, giriş, JWT ve sahiplik kontrolü; CORS; ayrıntı `backend/README.md` |

## frontend/src yapısı

| Dosya / klasör | Görevi |
|---|---|
| `main.tsx` | React'i başlatır; `BrowserRouter`, `AuthProvider` ve `EventsProvider` ile sarılı `App`'i `div#root` içine çizer. |
| `App.tsx` | Header, Navigation, `Routes` ve Footer. Yönetim, ekleme ve düzenleme route'ları `ProtectedRoute` ile sarılıdır. |
| `App.css` | Tüm stiller; renk ve font öğrenci numarasından (`--no: 2311012048`) türetilir. |
| `api/client.ts` | Tek ortak Axios istemcisi (`baseURL` = `VITE_API_BASE_URL`), token ekleyen interceptor, `getErrorMessage`. |
| `api/event-service.ts` | `getEvents`, `getUpcomingEvents`, `getEventById`, `createEvent`, `updateEvent`, `deleteEvent`. |
| `api/auth-service.ts` | `register`, `login`, `getCurrentUser`. |
| `context/AuthContext.tsx` | `user`, `loading`, `login`, `logout`; açılışta token'la oturumu geri yükler; `useAuth()` hook'u. |
| `context/EventsContext.tsx` | API'den gelen etkinlik listesi, `loading`, `error`; `addEvent`, `updateEvent`, `deleteEvent` önce API'yi çağırır, sonra state'i günceller; `useEvents()` hook'u. |
| `pages/` | 10 sayfa bileşeni (yukarıdaki route tablosu). |
| `components/layout/` | `Header`, `Navigation` (oturuma göre değişen menü), `Footer`. |
| `components/auth/` | `ProtectedRoute`: giriş yapmayanı `/login`'e yönlendirir. |
| `components/common/` | `Loading` ve `ErrorMessage` (`role="alert"`). |
| `components/events/` | `EventCard`, `EventList`, `EventFilter`, `EventDetail`. |
| `components/forms/` | `EventForm`: controlled form, `validateEvent` ile doğrulama, gönderim sırasında pasif düğme, backend hatasını gösterme. |
| `types/` | `CampusEvent` (`_id`, `owner`), `EventPayload`, `EventFormData`, `User`. |
| `utils/format-date.ts` | Tarih dönüşümleri: API `GG-AA-YYYY` ↔ tarih kutusu `YYYY-AA-GG`; ekranda "12 Ekim 2026". |
| `utils/validate-event.ts` | Etkinlik formu doğrulama kuralları; saf fonksiyon. |
| `public/afis.svg` | Etkinlik afişi yer tutucusu. |
| `vercel.json` | Tüm adresleri `index.html`'e yönlendirir; sayfa yenilenince router çalışmaya devam eder. |

Bileşenler Axios'u doğrudan çağırmaz, servis fonksiyonlarını çağırır. Projede `fetch` kullanılmaz.

## Teknolojiler

Frontend: Vite, React 19, TypeScript, React Router 7, Axios. Backend: Node.js, Express 5, MongoDB, Mongoose, bcryptjs, jsonwebtoken, cors.

Ercan Aziz · 2311012048
