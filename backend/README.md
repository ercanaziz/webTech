# Kampüs Etkinlikleri API

Kampüs Etkinlikleri projesinin Express tabanlı REST API'si. Etkinlikler MongoDB'de tutulur ve Mongoose ile okunup yazılır; sunucu kapanıp açılsa da kayıtlar durur.

## Kurulum ve çalıştırma

```bash
cd backend
npm install
cp .env.example .env
npm run seed
npm run dev
```

`.env` içindeki `MONGODB_URI` değerini kendi veritabanı adresinizle değiştirin (MongoDB Atlas ya da yerel MongoDB). Sunucu `http://localhost:3000` adresinde açılır.

| Komut | Ne yapar |
|---|---|
| `npm run dev` | Sunucuyu başlatır, dosya değişince yeniden başlatır (`node --watch`) |
| `npm start` | Sunucuyu tek seferlik başlatır |
| `npm run seed` | `events` koleksiyonunu temizler ve 6 örnek etkinliği yükler |

Seed önce siler, sonra ekler; kaç kez çalıştırılırsa çalıştırılsın koleksiyonda 6 kayıt kalır.

## Ortam değişkenleri

`.env` dosyası GitHub'a gönderilmez; örneği `.env.example` içindedir. Gerçek bağlantı adresi ve şifre yalnızca `.env` dosyasında durur.

| Değişken | Örnek | Açıklama |
|---|---|---|
| `PORT` | `3000` | Sunucunun dinlediği port |
| `MONGODB_URI` | `mongodb://127.0.0.1:27017/kampus` | MongoDB bağlantı adresi; sonundaki `kampus` veritabanı adıdır |

`MONGODB_URI` tanımlı değilse ya da bağlantı kurulamazsa sunucu açılmaz, terminale nedenini yazıp kapanır.

## Klasör yapısı

| Dosya | Görevi |
|---|---|
| `src/server.js` | `.env` yükler, önce veritabanına bağlanır, sonra dinlemeye başlar |
| `src/app.js` | Express uygulaması: middleware'ler, `/health`, route bağlama, 404 ve hata yakalayıcı |
| `src/config/database.js` | `connectDatabase`: `MONGODB_URI` ile MongoDB bağlantısı |
| `src/models/event-model.js` | Etkinlik schema'sı ve `Event` modeli |
| `src/routes/event-routes.js` | `/events` yolları ile controller eşlemesi |
| `src/controllers/event-controller.js` | İstekleri `Event` modeli üzerinden işleyen fonksiyonlar |
| `src/data/seed-events.js` | 6 örnek etkinlik |
| `src/seed.js` | Örnek veriyi veritabanına yükleyen script |
| `requests/kampus-api.json` | Postman koleksiyonu (6 istek) |

## Etkinlik schema'sı

| Alan | Tip | Kurallar |
|---|---|---|
| `title` | String | zorunlu, trim, 3–100 karakter |
| `category` | String | zorunlu; `Seminer`, `Atölye`, `Söyleşi`, `Yarışma` |
| `capacity` | Number | en az 0, varsayılan 0 |
| `date` | String | zorunlu, `YYYY-AA-GG` |
| `time` | String | varsayılan boş |
| `location` | String | trim, varsayılan boş |
| `description` | String | trim, en çok 500 karakter |
| `_id` | ObjectId | MongoDB verir |
| `createdAt`, `updatedAt` | Date | Mongoose kendisi ekler (`timestamps`) |

## REST sözleşmesi

Taban adres: `http://localhost:3000`

| Yöntem | Yol | Açıklama | Başarılı | Hata |
|---|---|---|---|---|
| GET | `/health` | Sunucu durumu ve öğrenci numarası | 200 | – |
| GET | `/events` | Tüm etkinlikler, tarihe göre sıralı; `?category=Atölye` ile filtre | 200 | – |
| GET | `/events/:id` | Tek etkinlik (`:id` = `_id`) | 200 | 404 kayıt yok ya da id biçimi geçersiz |
| POST | `/events` | Yeni etkinlik ekler | 201 | 400 doğrulama hatası |
| PATCH | `/events/:id` | Etkinlik günceller | Sprint 9 | – |
| DELETE | `/events/:id` | Etkinlik siler | Sprint 9 | – |

### GET /health

```json
{ "status": "ok", "time": "2026-11-18T08:00:00.000Z", "student": "2311012048" }
```

### Etkinlik nesnesi

```json
{
  "_id": "6afd5e7ae7e003896f6ed3ea",
  "title": "Git ve GitHub ile Takım Çalışması",
  "category": "Atölye",
  "capacity": 24,
  "date": "2026-11-27",
  "time": "09:30",
  "location": "Bilgisayar Mühendisliği Lab 4",
  "description": "Branch, merge ve pull request akışını gerçek bir repo üzerinde uyguluyoruz.",
  "createdAt": "2026-11-18T08:00:00.000Z",
  "updatedAt": "2026-11-18T08:00:00.000Z",
  "__v": 0
}
```

### POST /events

Zorunlu alanlar: `title`, `category`, `date`. Doğrulamayı schema yapar; kural ihlalinde yanıt `400` olur. Başarılı yanıt `201` ve `_id`, `createdAt` atanmış yeni kayıttır.

### Hata biçimi

Tüm hatalar aynı şekilde döner:

```json
{ "error": { "message": "Event not found" } }
```

| Durum | Ne zaman | Mesaj |
|---|---|---|
| 400 | Eksik ya da kurala uymayan alan | Mongoose doğrulama mesajı (hangi alanın hangi kurala takıldığını söyler) |
| 400 | Body geçerli JSON değil | `Invalid JSON body` |
| 404 | Etkinlik yok ya da id biçimi geçersiz | `Event not found` |
| 404 | Yol yok | `Route not found` |
| 500 | Beklenmeyen hata | `Server error` (ayrıntı yalnızca terminalde) |

## Test

`requests/kampus-api.json` dosyasını Postman'e aktarın (Import) ve istekleri sırayla gönderin. 2. istek listedeki ilk kaydın `_id` değerini `eventId` değişkenine yazar, 3. istek o değeri kullanır. Beklenen kodlar sırasıyla 200, 200, 200, 404, 201 ve 400.

Kalıcılık testi: 5. istekle kayıt ekleyin, sunucuyu `Ctrl+C` ile durdurup `npm run dev` ile yeniden açın; `GET /events` eklenen kaydı hâlâ listeler.

Ercan Aziz · 2311012048
