# Kampüs Etkinlikleri API

Kampüs Etkinlikleri projesinin Express tabanlı REST API'si. Etkinlikler MongoDB'de tutulur ve Mongoose ile okunup yazılır. Etkinlik eklenir, güncellenir, silinir, başlığa göre aranır; yaklaşan etkinlikler ayrı bir adresten listelenir.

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

Seed önce siler, sonra ekler; kaç kez çalıştırılırsa çalıştırılsın koleksiyonda 6 kayıt kalır. Örnek etkinliklerin ikisi bilerek geçmiş tarihlidir; `/events/upcoming` bunları listelemez.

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
| `src/utils/date.js` | `GG-AA-YYYY` metni ile `Date` arasında dönüşüm, bugünün başlangıcı |
| `src/routes/event-routes.js` | `/events` yolları ile controller eşlemesi |
| `src/controllers/event-controller.js` | İstekleri `Event` modeli üzerinden işleyen fonksiyonlar |
| `src/data/seed-events.js` | 6 örnek etkinlik |
| `src/seed.js` | Örnek veriyi veritabanına yükleyen script |
| `requests/kampus-api.json` | Postman koleksiyonu (18 istek, testleriyle) |
| `requests/run-results.json` | Dersin test koleksiyonunun çalıştırma sonucu |

## Etkinlik schema'sı

| Alan | Tip | Kurallar |
|---|---|---|
| `title` | String | zorunlu, trim, 3–100 karakter |
| `category` | String | zorunlu; `Seminer`, `Atölye`, `Söyleşi`, `Yarışma` |
| `capacity` | Number | en az 0, varsayılan 0 |
| `date` | Date | zorunlu; API'de `GG-AA-YYYY` metni, örn. `15-10-2026` |
| `time` | String | varsayılan boş |
| `location` | String | trim, varsayılan boş |
| `description` | String | trim, en çok 500 karakter |
| `_id` | ObjectId | MongoDB verir, değiştirilemez |
| `createdAt`, `updatedAt` | Date | Mongoose kendisi ekler (`timestamps`), değiştirilemez |

Tarih veritabanında gerçek `Date` olarak durur; böylece sıralama ve "bugünden sonrası" sorgusu doğru çalışır. İstekte ve yanıtta her zaman `GG-AA-YYYY` biçimindedir. `2026-12-20` gibi başka biçimler ve `31-02-2026` gibi olmayan günler `400` alır.

## REST sözleşmesi

Taban adres: `http://localhost:3000`

| Yöntem | Yol | Açıklama | Başarılı | Hata | Durum |
|---|---|---|---|---|---|
| GET | `/health` | Sunucu durumu ve öğrenci numarası | 200 | – | çalışıyor |
| GET | `/events` | Tüm etkinlikler, tarihe göre sıralı; `?search=` ve `?category=` ile süzülür | 200 | – | çalışıyor |
| GET | `/events/upcoming` | Bugün ve sonrasındaki etkinlikler, en yakın önce | 200 | – | çalışıyor |
| GET | `/events/:id` | Tek etkinlik (`:id` = `_id`) | 200 | 404 | çalışıyor |
| POST | `/events` | Yeni etkinlik ekler | 201 | 400 | çalışıyor |
| PATCH | `/events/:id` | Yalnızca gönderilen alanları günceller, güncel kaydı döndürür | 200 | 400, 404 | çalışıyor |
| DELETE | `/events/:id` | Etkinliği siler; yanıt gövdesi yoktur | 204 | 404 | çalışıyor |

Geçersiz biçimli ya da var olmayan `id` her yöntemde `404` alır.

### Sorgu parametreleri (GET /events)

| Parametre | Örnek | Ne yapar |
|---|---|---|
| `search` | `/events?search=atölye` | Başlığında bu metin geçenler; büyük/küçük harf fark etmez |
| `category` | `/events?category=Atölye` | Yalnızca bu kategoridekiler |
| ikisi birlikte | `/events?search=atölye&category=Atölye` | İki koşulu da sağlayanlar |

Arama metnindeki `(`, `*`, `?` gibi işaretler düz metin sayılır, sorguyu bozmaz.

### Etkinlik nesnesi

```json
{
  "_id": "6afd5e7ae7e003896f6ed3ea",
  "title": "Linux Komut Satırı Atölyesi",
  "category": "Atölye",
  "capacity": 30,
  "date": "11-12-2026",
  "time": "14:00",
  "location": "Bilgisayar Mühendisliği Lab 1",
  "description": "Dosya sistemi, izinler, pipe ve temel kabuk betikleri.",
  "createdAt": "2026-11-25T08:00:00.000Z",
  "updatedAt": "2026-11-25T08:00:00.000Z",
  "__v": 0
}
```

### POST /events

Zorunlu alanlar: `title`, `category`, `date`. Doğrulamayı schema yapar; kural ihlalinde yanıt `400` olur. Başarılı yanıt `201` ve `_id`, `createdAt` atanmış yeni kayıttır.

### PATCH /events/:id

Gövdede yalnızca değişecek alanlar gönderilir, diğerleri olduğu gibi kalır. Schema kuralları güncellemede de geçerlidir.

| Gövde | Sonuç |
|---|---|
| `{ "capacity": 55 }` | 200, yalnızca kapasite değişir |
| `{ "date": "25-12-2026" }` | 200 |
| `{ }` | 400 `Body is empty` |
| `{ "category": "Parti" }` | 400, kategori listede yok |
| `{ "_id": "abc" }` | 400 `_id cannot be changed` |

### DELETE /events/:id

Başarılı silmede `204` döner ve gövde boştur. Aynı kayıt ikinci kez silinmek istenirse `404` döner.

### Hata biçimi

Tüm hatalar aynı şekilde döner:

```json
{ "error": { "message": "Event not found" } }
```

| Durum | Ne zaman | Mesaj |
|---|---|---|
| 400 | Eksik ya da kurala uymayan alan, yanlış tarih biçimi | Mongoose doğrulama mesajı |
| 400 | PATCH gövdesi boş | `Body is empty` |
| 400 | PATCH ile korunan alan gönderildi | `_id cannot be changed` |
| 400 | Gövde geçerli JSON değil | `Invalid JSON body` |
| 404 | Etkinlik yok ya da id biçimi geçersiz | `Event not found` |
| 404 | Yol yok | `Route not found` |
| 500 | Beklenmeyen hata | `Server error` (ayrıntı yalnızca terminalde) |

## Test

Önce veritabanını doldurup sunucuyu açın:

```bash
npm run seed
npm run dev
```

**Kendi koleksiyonum.** `requests/kampus-api.json` dosyasını Postman'e aktarın (Import), koleksiyona sağ tıklayıp **Run collection** deyin. İstekler sırayla çalışır: 02 listedeki ilk kaydın, 06 yeni eklenen kaydın `_id` değerini değişkene yazar. PATCH ve DELETE istekleri o yeni kayıtla çalıştığı için seed verisi bozulmaz ve koleksiyon tekrar tekrar çalıştırılabilir.

**Dersin test koleksiyonu.** Komut satırından:

```bash
newman run https://webdersi.vercel.app/test.json
```

Beklenen sonuç 18 istek, 45 test, 0 hata. Son çalıştırmanın çıktısı `requests/run-results.json` dosyasındadır.

Ercan Aziz · 2311012048
