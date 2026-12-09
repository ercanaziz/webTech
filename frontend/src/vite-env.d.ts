/// <reference types="vite/client" />

// Vite yalnızca adı VITE_ ile başlayan değişkenleri tarayıcıya gönderir.
// Değerler frontend/.env dosyasından gelir.
interface ImportMetaEnv {
  readonly VITE_API_BASE_URL: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
