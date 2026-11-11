# Kampüs Etkinlikleri API (Sprint 7)

Kampüs Etkinlikleri projesinin Express tabanlı REST API'si. Veri bu sprintte bellekte tutulur (`src/data/events.js`); sunucu yeniden başlayınca `POST` ile eklenen kayıtlar silinir. Kalıcı veritabanı Sprint 8'de gelecek.

## Kurulum ve çalıştırma

```bash
cd backend
npm install
cp .env.example .env
npm run dev
```

Sunucu `http://localhost:3000` adresinde açılır. `npm run dev` dosya değişince otomatik yeniden başlatır (`node --watch`); `npm start` tek seferlik çalıştırır.

## Ortam değişkenleri

`.env` dosyası GitHub'a gönderilmez; örneği `.env.example` içindedir.

| Değişken | Varsayılan | Açıklama |
|---|---|---|
| `PORT` | `3000` | Sunucunun dinlediği port |

## Klasör yapısı

| Dosya | Görevi |
|---|---|
| `src/server.js` | `.env` yükler, uygulamayı dinlemeye başlar |
| `src/app.js` | Express uygulaması: middleware'ler, `/health`, route bağlama, 404 |
| `src/routes/event-routes.js` | `/events` yolları ile controller eşlemesi |
| `src/controllers/event-controller.js` | İstekleri işleyen fonksiyonlar |
| `src/data/events.js` | Bellek içi etkinlik verisi (6 kayıt) |
| `requests/kampus-api.json` | Postman koleksiyonu (6 istek) |

## REST sözleşmesi

Taban adres: `http://localhost:3000`

| Yöntem | Yol | Açıklama | Başarılı | Hata |
|---|---|---|---|---|
| GET | `/health` | Sunucu durumu ve öğrenci numarası | 200 | – |
| GET | `/events` | Tüm etkinlikler; `?category=Atölye` ile filtre | 200 | – |
| GET | `/events/:id` | Tek etkinlik | 200 | 404 bulunamadı |
| POST | `/events` | Yeni etkinlik ekler | 201 | 400 eksik alan |
| PATCH | `/events/:id` | Etkinlik günceller | Sprint 9 | – |
| DELETE | `/events/:id` | Etkinlik siler | Sprint 9 | – |

### GET /health

```json
{ "status": "ok", "time": "2026-11-11T12:00:00.000Z", "student": "2311012048" }
```

### Etkinlik nesnesi

```json
{
  "id": "event-2",
  "title": "Git ve GitHub ile Takım Çalışması",
  "category": "Atölye",
  "capacity": 24,
  "date": "2026-11-27",
  "time": "09:30",
  "location": "Bilgisayar Mühendisliği Lab 4",
  "description": "Branch, merge ve pull request akışını gerçek bir repo üzerinde uyguluyoruz."
}
```

### POST /events

Zorunlu alanlar: `title`, `category`, `date`. Diğer alanlar isteğe bağlıdır; `capacity` sayı değilse `0` olur. Yanıt `201` ve `id` atanmış yeni nesnedir.

### Hata biçimi

Tüm hatalar aynı şekilde döner:

```json
{ "error": { "message": "Event not found" } }
```

| Durum | Mesaj |
|---|---|
| 400 | `title, category and date are required` |
| 404 | `Event not found` (etkinlik yok) / `Route not found` (yol yok) |

## Test

`requests/kampus-api.json` dosyasını Postman'e aktarın (Import). Koleksiyondaki 6 istek sırasıyla 200, 200, 200, 404, 201 ve 400 döner.

Ercan Aziz · 2311012048
