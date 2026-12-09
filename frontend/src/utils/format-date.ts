// API tarihi "15-10-2026" (GG-AA-YYYY) verir ve öyle bekler.
// <input type="date"> ise "2026-10-15" (YYYY-AA-GG) ister.

// API -> kutu: "15-10-2026" -> "2026-10-15". Biçim tanınmazsa boş döner.
export function apiDateToInput(date: string): string {
  const parcalar = date.split("-");
  if (parcalar.length !== 3 || parcalar[2].length !== 4) return "";
  return parcalar.reverse().join("-");
}

// Kutu -> API: "2026-10-15" -> "15-10-2026"
export function inputDateToApi(date: string): string {
  const parcalar = date.split("-");
  if (parcalar.length !== 3 || parcalar[0].length !== 4) return date;
  return parcalar.reverse().join("-");
}

// Ekranda gösterim: "15-10-2026" -> "15 Ekim 2026"
export function formatDate(date: string): string {
  const iso = apiDateToInput(date);
  if (iso === "") return date;

  return new Date(`${iso}T00:00:00`).toLocaleDateString("tr-TR", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

// Sıralama anahtarı: "2026-10-15 14:00" metin olarak da doğru sıralanır
export function sortKey(date: string, time: string): string {
  return `${apiDateToInput(date)} ${time}`;
}
