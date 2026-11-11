import express from "express";
import cors from "cors";
import eventRoutes from "./routes/event-routes.js";

const app = express();

// Middleware: her istek route'a gelmeden önce buradan geçer
app.use(cors()); // frontend (5173) istek atabilsin
app.use(express.json()); // JSON body -> req.body

// Health-check: sunucu ayakta mı?
app.get("/health", (req, res) => {
  res.json({
    status: "ok",
    time: new Date().toISOString(),
    student: "2311012048",
  });
});

// Etkinlik route'ları
app.use("/events", eventRoutes);

// Eşleşen route yoksa 404
app.use((req, res) => {
  res.status(404).json({ error: { message: "Route not found" } });
});

export default app;
