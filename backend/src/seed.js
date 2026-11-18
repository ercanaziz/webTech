import "dotenv/config";
import mongoose from "mongoose";
import { connectDatabase } from "./config/database.js";
import { Event } from "./models/event-model.js";
import { seedEvents } from "./data/seed-events.js";

// Çalıştırma: npm run seed
try {
  await connectDatabase();

  // Önce temizle, sonra ekle: kaç kez çalışırsa çalışsın sonuç 6 kayıt
  await Event.deleteMany({});
  const created = await Event.insertMany(seedEvents);

  console.log(`${created.length} etkinlik eklendi`);
} catch (err) {
  console.error(`Seed başarısız: ${err.message}`);
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
