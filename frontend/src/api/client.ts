import axios from "axios";

// Token'ın localStorage'daki anahtarı. Sayfa yenilenince state sıfırlanır,
// localStorage kalır; oturum bu sayede korunur.
export const TOKEN_KEY = "token";

// Bütün istekler bu tek istemciden geçer. Adres yalnızca .env'den gelir.
export const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL,
});

// Her istek gönderilmeden hemen önce çalışır (backend'deki middleware'in karşılığı):
// token varsa Authorization başlığına ekler, servislerde elle yazmaya gerek kalmaz.
api.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY);
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Hatanın durum kodu; sunucuya hiç ulaşılamadıysa undefined
export function getErrorStatus(err: unknown): number | undefined {
  return axios.isAxiosError(err) ? err.response?.status : undefined;
}

// Yakalanan hatayı kullanıcıya gösterilecek tek cümleye çevirir
export function getErrorMessage(err: unknown): string {
  if (!axios.isAxiosError(err)) {
    return "Beklenmeyen bir hata oluştu.";
  }

  // response yoksa istek sunucuya hiç ulaşmamıştır (backend kapalı, CORS, ağ)
  if (!err.response) {
    return "Sunucuya ulaşılamadı.";
  }

  switch (err.response.status) {
    case 401:
      return "Giriş yapmalısınız.";
    case 403:
      return "Bu etkinlik size ait değil.";
    case 404:
      return "Kayıt bulunamadı.";
    default: {
      // Backend'in hata biçimi: { error: { message } }
      const message: unknown = err.response.data?.error?.message;
      return typeof message === "string" && message !== ""
        ? message
        : "İşlem tamamlanamadı.";
    }
  }
}
