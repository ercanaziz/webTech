import jwt from "jsonwebtoken";
import mongoose from "mongoose";

const ONEK = "Bearer ";

function unauthorized(res, message) {
  return res.status(401).json({ error: { message } });
}

// Korumalı rotalardan önce çalışır: "bu isteği gönderen kim?"
// Token geçerliyse req.user = { id } yazar ve next() ile controller'a geçer;
// değilse 401 verir ve controller hiç çalışmaz.
export function auth(req, res, next) {
  const baslik = req.headers.authorization;

  // Başlık hiç yok ya da "Bearer " ile başlamıyor
  if (typeof baslik !== "string" || !baslik.startsWith(ONEK)) {
    return unauthorized(res, "Token required");
  }

  const token = baslik.slice(ONEK.length).trim();

  try {
    // verify imzayı ve süreyi kontrol eder; bozuk, başka secret'la imzalanmış
    // ya da süresi dolmuş token'da hata fırlatır. (decode imzaya bakmaz!)
    const payload = jwt.verify(token, process.env.JWT_SECRET, {
      algorithms: ["HS256"],
    });

    // sub bizim verdiğimiz kullanıcı _id'si olmalı
    if (!mongoose.isValidObjectId(payload.sub)) {
      return unauthorized(res, "Invalid or expired token");
    }

    req.user = { id: String(payload.sub) };
    next();
  } catch {
    return unauthorized(res, "Invalid or expired token");
  }
}
