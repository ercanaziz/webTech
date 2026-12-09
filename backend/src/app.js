import express from "express";
import cors from "cors";
import authRoutes from "./routes/auth-routes.js";
import eventRoutes from "./routes/event-routes.js";

const app = express();

// Middleware: her istek route'a gelmeden önce buradan geçer
// Yalnızca .env'deki adresten (frontend) gelen tarayıcı isteklerine izin verilir
app.use(cors({ origin: process.env.CORS_ORIGIN }));
app.use(express.json()); // JSON body -> req.body

// Health-check: sunucu ayakta mı?
app.get("/health", (req, res) => {
  res.json({
    status: "ok",
    time: new Date().toISOString(),
    student: "2311012048",
  });
});

// Kayıt, giriş ve "ben kimim?"
app.use("/auth", authRoutes);

// Etkinlik route'ları
app.use("/events", eventRoutes);

// Eşleşen route yoksa 404
app.use((req, res) => {
  res.status(404).json({ error: { message: "Route not found" } });
});

// Hata yakalayıcı: 4 parametre olduğu için Express next(err) çağrılarını buraya yollar
app.use((err, req, res, next) => {
  // Bozuk JSON body: express.json() hatası, istemcinin hatası olduğu için 400
  if (err.type === "entity.parse.failed") {
    return res.status(400).json({ error: { message: "Invalid JSON body" } });
  }

  // Ayrıntı terminalde kalır, kullanıcıya sadece genel mesaj gider
  console.error(err.message);
  res.status(500).json({ error: { message: "Server error" } });
});

export default app;
