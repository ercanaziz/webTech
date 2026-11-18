import mongoose from "mongoose";
import { Event } from "../models/event-model.js";

const notFound = (res) =>
  res.status(404).json({ error: { message: "Event not found" } });

// GET /events  (?category=Atölye isteğe bağlı)
export async function getEvents(req, res, next) {
  try {
    const { category } = req.query;
    const filter = category ? { category } : {};

    // Tarihi yakın olan üstte
    const events = await Event.find(filter).sort({ date: 1, time: 1 });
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
    if (!mongoose.isValidObjectId(id)) {
      return notFound(res);
    }

    const event = await Event.findById(id);
    if (!event) {
      return notFound(res);
    }

    res.json(event);
  } catch (err) {
    next(err);
  }
}

// POST /events
export async function createEvent(req, res, next) {
  try {
    // Zorunlu alan, uzunluk ve kategori kontrolünü schema yapar
    const event = await Event.create(req.body ?? {});
    res.status(201).json(event);
  } catch (err) {
    if (err.name === "ValidationError") {
      return res.status(400).json({ error: { message: err.message } });
    }
    next(err);
  }
}
