// Backend'deki enum ile aynı liste
export const CATEGORIES = ["Seminer", "Atölye", "Söyleşi", "Yarışma"] as const;

export type Category = (typeof CATEGORIES)[number];

// API'den gelen etkinlik
export interface CampusEvent {
  _id: string; // MongoDB kimliği
  title: string;
  category: Category;
  capacity: number;
  date: string; // GG-AA-YYYY
  time: string; // SS:DD
  location: string;
  description: string;
  owner: string; // etkinliği oluşturan kullanıcının _id'si
  createdAt?: string;
  updatedAt?: string;
}

// API'ye gönderilen gövde. owner yok: sahibi backend token'dan belirler.
export interface EventPayload {
  title: string;
  category: Category;
  capacity: number;
  date: string; // GG-AA-YYYY
  time: string;
  location: string;
  description: string;
}

// Formun tuttuğu veri: input her zaman metin verdiği için capacity string,
// kategori boş olabilir, tarih kutunun istediği YYYY-AA-GG biçiminde.
export interface EventFormData {
  title: string;
  category: Category | "";
  capacity: string;
  date: string; // YYYY-AA-GG
  time: string;
  location: string;
  description: string;
}

// Her alana en fazla bir hata mesajı
export type EventFormErrors = Partial<Record<keyof EventFormData, string>>;

// Liste isteğinin sorgu parametreleri
export interface EventQuery {
  search?: string;
  category?: Category | "";
}
