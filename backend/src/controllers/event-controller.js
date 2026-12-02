import mongoose from "mongoose";
import { Event } from "../models/event-model.js";
import { todayStart } from "../utils/date.js";

// İstemcinin değiştiremeyeceği alanlar
const KORUNAN_ALANLAR = ["_id", "owner", "createdAt", "updatedAt", "__v"];

// Aynı 404 yanıtı tek yerde
function notFound(res) {
  return res.status(404).json({ error: { message: "Event not found" } });
}

// Token geçerli ama etkinlik başkasının: "seni tanıyorum ama bu senin değil"
function forbidden(res) {
  return res
    .status(403)
    .json({ error: { message: "You are not the owner of this event" } });
}

// owner bir ObjectId nesnesi, req.user.id bir metin; === her zaman "farklı" der.
// equals ikisini aynı türe çevirip karşılaştırır.
function sahibiMi(event, user) {
  return event.owner != null && event.owner.equals(user.id);
}

function badRequest(res, message) {
  return res.status(400).json({ error: { message } });
}

// Kural ihlali (ValidationError) ve tipe çevrilemeyen değer (CastError) istemci hatasıdır
function isClientError(err) {
  return err.name === "ValidationError" || err.name === "CastError";
}

// Arama metnindeki ( * ? gibi işaretler regex'i bozmasın diye kaçırılır
function escapeRegex(text) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

// GET /events  (?search=git ve ?category=Atölye isteğe bağlı, birlikte de olur)
export async function getEvents(req, res, next) {
  try {
    const { category, search } = req.query;
    const filter = {};

    if (typeof category === "string" && category) {
      filter.category = category;
    }

    if (typeof search === "string" && search.trim()) {
      // "i": büyük/küçük harf fark etmez
      filter.title = { $regex: escapeRegex(search.trim()), $options: "i" };
    }

    const events = await Event.find(filter).sort({ date: 1, time: 1 });
    res.json(events);
  } catch (err) {
    next(err);
  }
}

// GET /events/upcoming: bugün ve sonrası, en yakın önce
export async function getUpcomingEvents(req, res, next) {
  try {
    const events = await Event.find({ date: { $gte: todayStart() } }).sort({
      date: 1,
      time: 1,
    });
    res.json(events);
  } catch (err) {
    next(err);
  }
}

// GET /events/:id
export async function getEventById(req, res, next) {
  try {
    const { id } = req.params;

    // "yok" gibi biçimi bozuk id'ler veritabanına sorulmadan 404 alır;
    // bu kontrol olmasa Mongoose CastError fırlatır ve yanıt 500 olurdu
    if (!mongoose.isValidObjectId(id)) return notFound(res);

    const event = await Event.findById(id);
    if (!event) return notFound(res);

    res.json(event);
  } catch (err) {
    next(err);
  }
}

// POST /events (token gerekli)
export async function createEvent(req, res, next) {
  try {
    // owner token'dan gelir. Sıra önemli: önce body, sonra owner yazıldığı için
    // body'de sahte bir "owner" olsa bile bizim yazdığımız kazanır.
    // Zorunlu alan, uzunluk, kategori ve tarih kontrolünü schema yapar
    const event = await Event.create({ ...(req.body ?? {}), owner: req.user.id });
    res.status(201).json(event);
  } catch (err) {
    if (isClientError(err)) return badRequest(res, err.message);
    next(err);
  }
}

// PATCH /events/:id (token gerekli): sadece gönderilen alanlar değişir
export async function updateEvent(req, res, next) {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) return notFound(res);

    // Önce bul, sonra sor: etkinlik yoksa 404, varsa ama başkasınınsa 403.
    // Değiştirmeden önce bakılır; sonra bakılırsa iş işten geçmiş olur.
    const mevcut = await Event.findById(id);
    if (!mevcut) return notFound(res);
    if (!sahibiMi(mevcut, req.user)) return forbidden(res);

    const body = req.body ?? {};
    if (Object.keys(body).length === 0) {
      return badRequest(res, "Body is empty");
    }

    const korunan = Object.keys(body).filter((alan) =>
      KORUNAN_ALANLAR.includes(alan)
    );
    if (korunan.length > 0) {
      return badRequest(res, `${korunan.join(", ")} cannot be changed`);
    }

    const event = await Event.findByIdAndUpdate(id, body, {
      returnDocument: "after", // yanıtta güncellenmiş kayıt dönsün
      runValidators: true, // schema kuralları güncellemede de çalışsın
    });
    if (!event) return notFound(res);

    res.json(event);
  } catch (err) {
    if (isClientError(err)) return badRequest(res, err.message);
    next(err);
  }
}

// DELETE /events/:id (token gerekli)
export async function deleteEvent(req, res, next) {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) return notFound(res);

    const event = await Event.findById(id);
    if (!event) return notFound(res); // aynı kaydı ikinci kez silme de buraya düşer
    if (!sahibiMi(event, req.user)) return forbidden(res);

    await event.deleteOne();

    // 204 yanıtının gövdesi olmaz
    res.status(204).end();
  } catch (err) {
    next(err);
  }
}
