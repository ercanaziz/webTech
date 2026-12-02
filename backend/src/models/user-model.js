import mongoose from "mongoose";

// Schema: bir kullanıcı document'inin alanları ve kuralları
const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    // unique: aynı e-postayla iki kayıt olmaz
    // lowercase + trim: "Ayse@X.com " ile "ayse@x.com" aynı sayılır
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    // Düz parola hiçbir zaman yazılmaz; burada yalnızca bcrypt hash'i durur
    passwordHash: {
      type: String,
      required: true,
    },
  },
  {
    timestamps: true,
    id: false,
    // Kullanıcı JSON'a çevrilirken hash ve __v silinir; böylece register,
    // login, /auth/me yanıtlarının hiçbirinde kendiliğinden görünmez
    toJSON: {
      transform(doc, ret) {
        delete ret.passwordHash;
        delete ret.__v;
        return ret;
      },
    },
  }
);

// Model adı "User" -> MongoDB'de collection adı "users"
export const User = mongoose.model("User", userSchema);
