import mongoose from "mongoose";
import { formatDate, parseDate } from "../utils/date.js";

// Frontend'deki kategori listesiyle aynı
export const CATEGORIES = ["Seminer", "Atölye", "Söyleşi", "Yarışma"];

// Schema: bir etkinlik document'inin alanları ve kuralları
const eventSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
      minlength: 3,
      maxlength: 100,
    },
    category: {
      type: String,
      required: true,
      enum: CATEGORIES,
    },
    capacity: {
      type: Number,
      min: 0,
      default: 0,
    },
    // İstekte "15-10-2026" gelir (set), veritabanında Date durur,
    // yanıtta yine "15-10-2026" gider (get)
    date: {
      type: Date,
      required: true,
      set: parseDate,
      get: formatDate,
    },
    time: {
      type: String,
      default: "",
    },
    location: {
      type: String,
      trim: true,
      default: "",
    },
    description: {
      type: String,
      trim: true,
      maxlength: 500,
      default: "",
    },
    // Etkinliği oluşturan kullanıcının _id'si. Body'den değil token'dan gelir.
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
  },
  {
    // createdAt ve updatedAt alanlarını Mongoose kendisi ekler
    timestamps: true,
    // JSON'a çevrilirken getter'lar çalışsın; _id'nin kopyası olan "id" eklenmesin
    toJSON: { getters: true },
    id: false,
  }
);

// Model adı "Event" -> MongoDB'de collection adı "events"
export const Event = mongoose.model("Event", eventSchema);
