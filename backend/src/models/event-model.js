import mongoose from "mongoose";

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
    // "2026-12-01" biçiminde metin; sıralama alfabetik olarak da doğru çalışır
    date: {
      type: String,
      required: true,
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
  },
  // createdAt ve updatedAt alanlarını Mongoose kendisi ekler
  { timestamps: true }
);

// Model adı "Event" -> MongoDB'de collection adı "events"
export const Event = mongoose.model("Event", eventSchema);
