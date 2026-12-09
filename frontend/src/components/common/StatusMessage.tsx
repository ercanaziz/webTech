// Veri gösteren her sayfanın üç durumu vardır: yükleniyor, hata, veri.
// İlk ikisi her yerde aynı görünsün diye tek dosyada.

export function Loading() {
  return (
    <p className="sonuc yukleniyor" role="status">
      Yükleniyor...
    </p>
  );
}

export function ErrorMessage({ message }: { message: string }) {
  return (
    <p className="kutu kutu-hata" role="alert">
      {message}
    </p>
  );
}
