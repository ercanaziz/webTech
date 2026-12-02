import { Router } from "express";
import {
  createEvent,
  deleteEvent,
  getEventById,
  getEvents,
  getUpcomingEvents,
  updateEvent,
} from "../controllers/event-controller.js";
import { auth } from "../middleware/auth.js";

const router = Router();

// Okuma serbest: GET rotalarında token istenmez
// app.js'te app.use("/events", router) öneki verdi; buradaki yollar onun devamı
router.get("/", getEvents);

// Sabit adres /:id'den önce yazılır; yoksa "upcoming" bir id sanılır ve 404 döner
router.get("/upcoming", getUpcomingEvents);

router.get("/:id", getEventById);

// Yazma korumalı: önce auth çalışır, token yoksa ya da geçersizse 401
router.post("/", auth, createEvent);
router.patch("/:id", auth, updateEvent);
router.delete("/:id", auth, deleteEvent);

export default router;
