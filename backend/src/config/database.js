import mongoose from "mongoose";

// Bağlantı adresi koda yazılmaz; yalnızca .env'deki MONGODB_URI okunur
export async function connectDatabase() {
  const uri = process.env.MONGODB_URI;

  if (!uri) {
    throw new Error("MONGODB_URI tanımlı değil");
  }

  await mongoose.connect(uri);

  // uri içinde şifre var, o yüzden sadece host ve veritabanı adı yazdırılır
  const { host, name } = mongoose.connection;
  const yer = uri.startsWith("mongodb+srv://") ? "Atlas" : "yerel";
  console.log(`MongoDB bağlandı (${yer}): ${host}/${name}`);
}
