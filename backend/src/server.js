import "dotenv/config";
import app from "./app.js";
import { connectDatabase } from "./config/database.js";

const PORT = process.env.PORT || 3000;

// Önce veritabanı, sonra sunucu: bağlantı yoksa istek kabul edilmez
try {
  // Token'lar bu değerle imzalanır. Kodda yedek değer yok: tanımlı değilse
  // sunucu hiç açılmaz, böylece unutulduğu hemen fark edilir.
  if (!process.env.JWT_SECRET) {
    throw new Error("JWT_SECRET tanımlı değil");
  }

  await connectDatabase();
  app.listen(PORT, () => {
    console.log(`API: http://localhost:${PORT}`);
  });
} catch (err) {
  console.error(`Sunucu açılamadı: ${err.message}`);
  process.exit(1);
}
