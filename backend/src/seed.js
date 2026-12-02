import "dotenv/config";
import { randomBytes } from "node:crypto";
import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import { connectDatabase } from "./config/database.js";
import { Event } from "./models/event-model.js";
import { User } from "./models/user-model.js";
import { seedEvents } from "./data/seed-events.js";

// Çalıştırma: npm run seed
try {
  await connectDatabase();

  // Önce temizle, sonra ekle: kaç kez çalışırsa çalışsın sonuç 1 kullanıcı, 6 etkinlik.
  // Kullanıcılar temizlenmezse ikinci çalıştırmada aynı e-posta unique hatası verir.
  await Event.deleteMany({});
  await User.deleteMany({});

  // Seed kullanıcısı: parolasını kimsenin bilmesi gerekmiyor, her seferinde
  // rastgele üretilir ve veritabanına yalnızca hash'i yazılır
  const parola = randomBytes(24).toString("hex");
  const seedUser = await User.create({
    name: "Seed Kullanıcısı",
    email: "seed@kampus.local",
    passwordHash: await bcrypt.hash(parola, 10),
  });

  // owner zorunlu: bütün örnek etkinliklerin sahibi seed kullanıcısı
  const created = await Event.insertMany(
    seedEvents.map((event) => ({ ...event, owner: seedUser._id }))
  );

  console.log(`1 kullanıcı, ${created.length} etkinlik eklendi`);
} catch (err) {
  console.error(`Seed başarısız: ${err.message}`);
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
