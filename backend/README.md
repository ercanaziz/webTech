# Kampüs Etkinlikleri API

Kampüs Etkinlikleri projesinin Express tabanlı REST API'si. Etkinlikler ve kullanıcılar MongoDB'de tutulur ve Mongoose ile okunup yazılır. Kullanıcı kaydolur, giriş yapar ve bir JWT token alır. Etkinlikleri herkes okuyabilir; eklemek için giriş yapmak, güncellemek ve silmek için etkinliğin sahibi olmak gerekir.

## Kurulum ve çalıştırma

```bash
cd backend
npm install
cp .env.example .env
npm run seed
npm run dev
```

`.env` içindeki `MONGODB_URI` değerini kendi veritabanı adresinizle (MongoDB Atlas ya da yerel MongoDB), `JWT_SECRET` değerini de uzun rastgele bir metinle değiştirin. Rastgele değer üretmek için:

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

Sunucu `http://localhost:3000` adresinde açılır.

| Komut | Ne yapar |
|---|---|
| `npm run dev` | Sunucuyu başlatır, dosya değişince yeniden başlatır (`node --watch`) |
| `npm start` | Sunucuyu tek seferlik başlatır |
| `npm run seed` | `events` ve `users` koleksiyonlarını temizler; 1 seed kullanıcısı ve 6 örnek etkinlik yükler |

Seed önce siler, sonra ekler; kaç kez çalıştırılırsa çalıştırılsın sonuç 1 kullanıcı ve 6 etkinliktir. Örnek etkinliklerin sahibi (`owner`) seed kullanıcısıdır (`seed@kampus.local`). Bu kullanıcının parolası her çalıştırmada rastgele üretilir ve veritabanına yalnızca hash'i yazılır; onunla giriş yapılmaz. Örnek etkinliklerin ikisi bilerek geçmiş tarihlidir; `/events/upcoming` bunları listelemez.

## Ortam değişkenleri

`.env` dosyası GitHub'a gönderilmez; örneği `.env.example` içindedir. Gerçek bağlantı adresi, şifre ve `JWT_SECRET` yalnızca `.env` dosyasında durur; `.env.example` içindeki değerler sahtedir.

| Değişken | Örnek | Açıklama |
|---|---|---|
| `PORT` | `3000` | Sunucunun dinlediği port |
| `MONGODB_URI` | `mongodb://127.0.0.1:27017/kampus` | MongoDB bağlantı adresi; sonundaki `kampus` veritabanı adıdır |
| `JWT_SECRET` | uzun rastgele bir değer | Token'ları imzalayan gizli anahtar |
| `JWT_EXPIRES_IN` | `1h` | Token'ın geçerlilik süresi; dolunca istek `401` alır ve yeniden giriş gerekir |
| `CORS_ORIGIN` | `http://localhost:5173` | API'ye tarayıcıdan istek atmasına izin verilen tek adres (frontend); sonunda `/` olmadan, harfi harfine aynı yazılır |

`MONGODB_URI` ya da `JWT_SECRET` tanımlı değilse ya da veritabanına bağlanılamazsa sunucu açılmaz, terminale nedenini yazıp kapanır. Secret için kodda yedek bir değer yoktur; her yerde `process.env.JWT_SECRET` okunur.

## Klasör yapısı

| Dosya | Görevi |
|---|---|
| `src/server.js` | `.env` yükler, `JWT_SECRET` var mı diye bakar, veritabanına bağlanır, sonra dinlemeye başlar |
| `src/app.js` | Express uygulaması: middleware'ler, `/health`, `/auth` ve `/events` route'ları, 404 ve hata yakalayıcı |
| `src/config/database.js` | `connectDatabase`: `MONGODB_URI` ile MongoDB bağlantısı |
| `src/middleware/auth.js` | Token'ı doğrulayan middleware; geçerliyse `req.user = { id }` yazar, değilse `401` verir |
| `src/models/user-model.js` | Kullanıcı schema'sı ve `User` modeli; `passwordHash` yanıtlara çıkmaz |
| `src/models/event-model.js` | Etkinlik schema'sı ve `Event` modeli (`owner` ile) |
| `src/utils/date.js` | `GG-AA-YYYY` metni ile `Date` arasında dönüşüm, bugünün başlangıcı |
| `src/routes/auth-routes.js` | `/auth` yolları ile controller eşlemesi |
| `src/routes/event-routes.js` | `/events` yolları ile controller eşlemesi; yazma yollarının önünde `auth` |
| `src/controllers/auth-controller.js` | `register`, `login`, `me` |
| `src/controllers/event-controller.js` | İstekleri `Event` modeli üzerinden işleyen fonksiyonlar; güncelleme ve silmede sahiplik kontrolü |
| `src/data/seed-events.js` | 6 örnek etkinlik |
| `src/seed.js` | Seed kullanıcısını ve örnek etkinlikleri veritabanına yükleyen script |
| `requests/kampus-api.json` | Postman koleksiyonu (38 istek, 83 test) |
| `requests/run-results.json` | Dersin Sprint 9 test koleksiyonunun çalıştırma sonucu (kimlik doğrulama eklenmeden önce) |

## Kullanıcı schema'sı

| Alan | Tip | Kurallar |
|---|---|---|
| `name` | String | zorunlu, trim |
| `email` | String | zorunlu, benzersiz (`unique`), küçük harfe çevrilir, trim |
| `passwordHash` | String | zorunlu; parolanın bcrypt hash'i. Hiçbir yanıtta görünmez |
| `_id` | ObjectId | MongoDB verir |
| `createdAt`, `updatedAt` | Date | Mongoose kendisi ekler (`timestamps`) |

Parola veritabanına düz metin olarak yazılmaz; `bcryptjs` ile hash'lenir (maliyet 10). `passwordHash` ve `__v` alanlarını schema'daki `toJSON` ayarı siler; bu yüzden register, login ve `/auth/me` yanıtlarının hiçbirinde çıkmaz.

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
| `owner` | ObjectId (`ref: User`) | zorunlu; etkinliği oluşturan kullanıcının `_id`'si. Token'dan gelir, değiştirilemez |
| `_id` | ObjectId | MongoDB verir, değiştirilemez |
| `createdAt`, `updatedAt` | Date | Mongoose kendisi ekler (`timestamps`), değiştirilemez |

Tarih veritabanında gerçek `Date` olarak durur; böylece sıralama ve "bugünden sonrası" sorgusu doğru çalışır. İstekte ve yanıtta her zaman `GG-AA-YYYY` biçimindedir. `2026-12-20` gibi başka biçimler ve `31-02-2026` gibi olmayan günler `400` alır.

## REST sözleşmesi

Taban adres: `http://localhost:3000`

| Yöntem | Yol | Token | Açıklama | Başarılı | Hata |
|---|---|---|---|---|---|
| GET | `/health` | – | Sunucu durumu ve öğrenci numarası | 200 | – |
| POST | `/auth/register` | – | Yeni kullanıcı kaydeder | 201 | 400, 409 |
| POST | `/auth/login` | – | Doğru parolaya token verir | 200 | 401 |
| GET | `/auth/me` | gerekli | Token sahibini döndürür | 200 | 401 |
| GET | `/events` | – | Tüm etkinlikler, tarihe göre sıralı; `?search=` ve `?category=` ile süzülür | 200 | – |
| GET | `/events/upcoming` | – | Bugün ve sonrasındaki etkinlikler, en yakın önce | 200 | – |
| GET | `/events/:id` | – | Tek etkinlik (`:id` = `_id`) | 200 | 404 |
| POST | `/events` | gerekli | Yeni etkinlik ekler; sahibi token sahibidir | 201 | 400, 401 |
| PATCH | `/events/:id` | gerekli, sahibi | Yalnızca gönderilen alanları günceller, güncel kaydı döndürür | 200 | 400, 401, 403, 404 |
| DELETE | `/events/:id` | gerekli, sahibi | Etkinliği siler; yanıt gövdesi yoktur | 204 | 401, 403, 404 |

Geçersiz biçimli ya da var olmayan `id` her yöntemde `404` alır. GET istekleri token istemez.

### Kimlik doğrulama

Giriş başarılı olunca sunucu bir JWT verir. İstemci korumalı her istekte bunu başlıkta geri gönderir:

```
Authorization: Bearer eyJhbGciOi…
```

Token'ın payload'ında yalnızca kullanıcının `_id`'si (`sub`) ve son geçerlilik zamanı vardır. İmza `JWT_SECRET` ile atılır ve her istekte `verify` ile doğrulanır.

| Durum | Ne zaman |
|---|---|
| `401` | Başlık yok, `Bearer ` ile başlamıyor, token bozuk, başka secret'la imzalanmış ya da süresi dolmuş |
| `403` | Token geçerli ama etkinlik başkasının |

Korumalı yollarda kontrol sırası: önce token (`401`), sonra etkinlik var mı (`404`), sonra sahibi mi (`403`), en son gövde kuralları (`400`).

### POST /auth/register

```json
{ "name": "Ayşe", "email": "ayse@ornek.com", "password": "gizli123" }
```

Yanıt `201`:

```json
{
  "_id": "6b0ff742ea20e49b25769ef9",
  "name": "Ayşe",
  "email": "ayse@ornek.com",
  "createdAt": "2026-12-02T10:47:30.766Z",
  "updatedAt": "2026-12-02T10:47:30.766Z"
}
```

| Gövde | Sonuç |
|---|---|
| `name`, `email` ya da `password` eksik | 400 |
| `password` 6 karakterden kısa | 400 |
| E-posta zaten kayıtlı (`Ayse@Ornek.com` ile `ayse@ornek.com` aynıdır) | 409 |

### POST /auth/login

```json
{ "email": "ayse@ornek.com", "password": "gizli123" }
```

Yanıt `200`:

```json
{
  "token": "eyJhbGciOi…",
  "user": { "_id": "6b0ff742ea20e49b25769ef9", "name": "Ayşe", "email": "ayse@ornek.com" }
}
```

Olmayan e-posta ve yanlış parola aynı yanıtı alır: `401` ve `Invalid email or password`. Ayrı mesaj verilseydi hangi e-postaların kayıtlı olduğu öğrenilebilirdi.

### GET /auth/me

Token sahibini döndürür (`200`, register yanıtıyla aynı biçimde). Token yoksa ya da geçersizse `401`.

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
  "owner": "6b0ff72eea20e49b25769ec1",
  "createdAt": "2026-11-25T08:00:00.000Z",
  "updatedAt": "2026-11-25T08:00:00.000Z",
  "__v": 0
}
```

### POST /events

Token gerekir; yoksa `401`. Zorunlu alanlar: `title`, `category`, `date`. Doğrulamayı schema yapar; kural ihlalinde yanıt `400` olur. Başarılı yanıt `201` ve `_id`, `owner`, `createdAt` atanmış yeni kayıttır.

`owner` gövdeden değil token'dan gelir. Gövdeye başka birinin `_id`'si `owner` diye yazılsa bile yok sayılır; etkinliğin sahibi isteği gönderen kullanıcı olur.

### PATCH /events/:id

Token gerekir ve yalnızca etkinliğin sahibi güncelleyebilir; başkası `403` alır. Gövdede yalnızca değişecek alanlar gönderilir, diğerleri olduğu gibi kalır. Schema kuralları güncellemede de geçerlidir.

| Gövde | Sonuç |
|---|---|
| `{ "capacity": 55 }` | 200, yalnızca kapasite değişir |
| `{ "date": "25-12-2026" }` | 200 |
| `{ }` | 400 `Body is empty` |
| `{ "category": "Parti" }` | 400, kategori listede yok |
| `{ "_id": "abc" }` | 400 `_id cannot be changed` |
| `{ "owner": "…" }` | 400 `owner cannot be changed` |

### DELETE /events/:id

Token gerekir ve yalnızca etkinliğin sahibi silebilir; başkası `403` alır. Başarılı silmede `204` döner ve gövde boştur. Aynı kayıt ikinci kez silinmek istenirse `404` döner.

### Hata biçimi

Tüm hatalar aynı şekilde döner:

```json
{ "error": { "message": "Event not found" } }
```

| Durum | Ne zaman | Mesaj |
|---|---|---|
| 400 | Eksik ya da kurala uymayan alan, yanlış tarih biçimi | Mongoose doğrulama mesajı |
| 400 | PATCH gövdesi boş | `Body is empty` |
| 400 | PATCH ile korunan alan gönderildi (`_id`, `owner`, `createdAt`, `updatedAt`, `__v`) | `_id cannot be changed` |
| 400 | Kayıtta eksik alan ya da kısa parola | `name, email and password are required` |
| 400 | Gövde geçerli JSON değil | `Invalid JSON body` |
| 401 | Token yok ya da `Bearer ` öneki yok | `Token required` |
| 401 | Token bozuk, sahte ya da süresi dolmuş | `Invalid or expired token` |
| 401 | Yanlış parola ya da olmayan e-posta | `Invalid email or password` |
| 403 | Etkinlik başkasının | `You are not the owner of this event` |
| 404 | Etkinlik yok ya da id biçimi geçersiz | `Event not found` |
| 409 | E-posta zaten kayıtlı | `Email is already registered` |
| 404 | Yol yok | `Route not found` |
| 500 | Beklenmeyen hata | `Server error` (ayrıntı yalnızca terminalde) |

## Test

Önce veritabanını doldurup sunucuyu açın:

```bash
npm run seed
npm run dev
```

**Kendi koleksiyonum.** `requests/kampus-api.json` dosyasını Postman'e aktarın (Import), koleksiyona sağ tıklayıp **Run collection** deyin. Komut satırından:

```bash
newman run requests/kampus-api.json
```

Beklenen sonuç 38 istek, 83 test, 0 hata. İstekler sırayla şu senaryoyu çalıştırır:

1. Token'sız okuma: `/health`, liste, tek kayıt, arama, yaklaşan etkinlikler.
2. A ve B adında iki kullanıcı kaydedilir; aynı e-posta `409`, eksik alan ve kısa parola `400` alır.
3. İkisi de giriş yapar; token'lar `tokenA` ve `tokenB` değişkenlerine yazılır. Yanlış parola ve olmayan e-posta aynı mesajla `401` alır.
4. `/auth/me` token'la `200`; token'sız, son harfi değiştirilmiş token'la ve `Bearer` öneki olmadan `401`.
5. Token'sız `POST /events` `401`. A, gövdeye B'nin `_id`'sini `owner` diye yazarak etkinlik oluşturur; sahibi yine A olur.
6. B o etkinliği PATCH ve DELETE etmeye çalışır: `403`. A kendi etkinliğini günceller (`200`) ve siler (`204`).

Kayıt isteği her çalıştırmada yeni e-postalar üretir, yazma istekleri A'nın yeni oluşturduğu kayıtla çalışır; bu yüzden seed verisi bozulmaz ve koleksiyon tekrar tekrar çalıştırılabilir. Korumalı isteklerin Authorization sekmesinde Bearer Token seçilidir ve değeri `{{tokenA}}` ya da `{{tokenB}}` değişkenidir.

**Dersin test koleksiyonu.** Sprint 10 koleksiyonu backend çalışırken Newman ile çalıştırılır. `requests/run-results.json` Sprint 9 koleksiyonunun sonucudur; o koleksiyon yazma isteklerini token'sız gönderdiği için bu sürümde okuma istekleri geçer, yazma istekleri beklendiği gibi `401` alır.

Ercan Aziz · 2311012048
