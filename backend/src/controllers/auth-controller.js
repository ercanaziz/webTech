import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { User } from "../models/user-model.js";

// Hash maliyeti: sayı büyüdükçe hash yavaşlar, parola tahmini zorlaşır
const HASH_MALIYETI = 10;
const EN_KISA_PAROLA = 6;

// Kullanıcı yok ve parola yanlış durumlarında aynı mesaj döner;
// ayrı mesaj olsaydı hangi e-postaların kayıtlı olduğu öğrenilebilirdi
const GIRIS_HATASI = "Invalid email or password";

function badRequest(res, message) {
  return res.status(400).json({ error: { message } });
}

// Boş olmayan metin mi? (sayı, nesne ya da "   " kabul edilmez)
function doluMetin(value) {
  return typeof value === "string" && value.trim() !== "";
}

// POST /auth/register
export async function register(req, res, next) {
  try {
    const { name, email, password } = req.body ?? {};

    if (!doluMetin(name) || !doluMetin(email) || !doluMetin(password)) {
      return badRequest(res, "name, email and password are required");
    }

    if (password.length < EN_KISA_PAROLA) {
      return badRequest(
        res,
        `password must be at least ${EN_KISA_PAROLA} characters`
      );
    }

    // Schema e-postayı küçük harfe çevirip kırptığı için arama da öyle yapılır
    const temizEmail = email.trim().toLowerCase();

    const varMi = await User.findOne({ email: temizEmail });
    if (varMi) {
      return res
        .status(409)
        .json({ error: { message: "Email is already registered" } });
    }

    // await unutulursa veritabanına hash değil Promise yazılır
    const passwordHash = await bcrypt.hash(password, HASH_MALIYETI);

    const user = await User.create({ name, email: temizEmail, passwordHash });

    // toJSON ayarı passwordHash'i yanıttan siler
    res.status(201).json(user);
  } catch (err) {
    // Aynı e-postayla iki istek aynı anda gelirse findOne ikisini de geçirir;
    // o zaman unique index devreye girer (11000) ve yanıt yine 409 olur
    if (err.code === 11000) {
      return res
        .status(409)
        .json({ error: { message: "Email is already registered" } });
    }
    if (err.name === "ValidationError") return badRequest(res, err.message);
    next(err);
  }
}

// POST /auth/login
export async function login(req, res, next) {
  try {
    const { email, password } = req.body ?? {};

    const girisHatasi = () =>
      res.status(401).json({ error: { message: GIRIS_HATASI } });

    if (!doluMetin(email) || !doluMetin(password)) return girisHatasi();

    const user = await User.findOne({ email: email.trim().toLowerCase() });
    if (!user) return girisHatasi();

    // Salt yüzünden her hash farklıdır; === ile değil compare ile karşılaştırılır
    const dogru = await bcrypt.compare(password, user.passwordHash);
    if (!dogru) return girisHatasi();

    // Payload'ı herkes okuyabilir: içinde yalnızca kullanıcının _id'si (sub) var
    const token = jwt.sign({ sub: user._id.toString() }, process.env.JWT_SECRET, {
      expiresIn: process.env.JWT_EXPIRES_IN || "1h",
    });

    res.json({ token, user });
  } catch (err) {
    next(err);
  }
}

// GET /auth/me: auth middleware'inden geçtiği için req.user.id doludur
export async function me(req, res, next) {
  try {
    const user = await User.findById(req.user.id);

    // Token geçerli ama kullanıcı silinmiş: artık tanınmıyor
    if (!user) {
      return res.status(401).json({ error: { message: "User not found" } });
    }

    res.json(user);
  } catch (err) {
    next(err);
  }
}
