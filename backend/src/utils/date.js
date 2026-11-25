// API'de tarih "GG-AA-YYYY" metni, veritabanında gerçek Date olarak durur.
// Metin olarak saklansaydı "05-11-2026", "15-10-2026"dan önce sıralanırdı.

const TARIH_BICIMI = /^(\d{2})-(\d{2})-(\d{4})$/;

// "15-10-2026" -> Date. Biçim ya da tarih geçersizse Invalid Date döner,
// Mongoose bunu doğrulama hatasına çevirir (yanıt 400).
export function parseDate(value) {
  if (typeof value !== "string") return value;

  const eslesme = TARIH_BICIMI.exec(value.trim());
  if (!eslesme) return new Date(NaN);

  const [, gun, ay, yil] = eslesme.map(Number);
  const tarih = new Date(Date.UTC(yil, ay - 1, gun));

  // 31-02-2026 gibi olmayan günler JavaScript'te sessizce marta kayar; onu yakala
  const kaydi = tarih.getUTCDate() !== gun || tarih.getUTCMonth() !== ay - 1;
  return kaydi ? new Date(NaN) : tarih;
}

// Date -> "15-10-2026"
export function formatDate(tarih) {
  if (!(tarih instanceof Date) || Number.isNaN(tarih.getTime())) return tarih;

  const gun = String(tarih.getUTCDate()).padStart(2, "0");
  const ay = String(tarih.getUTCMonth() + 1).padStart(2, "0");
  return `${gun}-${ay}-${tarih.getUTCFullYear()}`;
}

// Bugünün ilk anı (UTC); /events/upcoming sorgusunun alt sınırı
export function todayStart() {
  const simdi = new Date();
  return new Date(
    Date.UTC(simdi.getUTCFullYear(), simdi.getUTCMonth(), simdi.getUTCDate())
  );
}
