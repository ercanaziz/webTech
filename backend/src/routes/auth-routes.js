import { Router } from "express";
import { login, me, register } from "../controllers/auth-controller.js";
import { auth } from "../middleware/auth.js";

const router = Router();

// app.js'te app.use("/auth", router) öneki verdi: /register -> /auth/register
router.post("/register", register);
router.post("/login", login);

// Önce auth middleware'i çalışır, token geçerliyse me'ye geçilir
router.get("/me", auth, me);

export default router;
