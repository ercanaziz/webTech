// Bellek içi etkinlik verisi.
// Sunucu yeniden başlayınca POST ile eklenenler kaybolur; Sprint 8'de MongoDB'ye taşınacak.

export const events = [
  {
    id: "event-1",
    title: "Gömülü Sistemler Günü",
    category: "Seminer",
    capacity: 90,
    date: "2026-11-24",
    time: "13:00",
    location: "Mühendislik Fakültesi D Blok Amfi 2",
    description:
      "Otomotiv ve savunma sektöründen konuşmacılar mikrodenetleyici tabanlı ürün geliştirme süreçlerini anlatıyor. Soru-cevap bölümü ve staj duyuruları var.",
  },
  {
    id: "event-2",
    title: "Git ve GitHub ile Takım Çalışması",
    category: "Atölye",
    capacity: 24,
    date: "2026-11-27",
    time: "09:30",
    location: "Bilgisayar Mühendisliği Lab 4",
    description:
      "Branch, merge ve pull request akışını gerçek bir repo üzerinde uyguluyoruz. Kendi dizüstünüzü getirin, Git kurulu olsun.",
  },
  {
    id: "event-3",
    title: "Açık Kaynağa Nasıl Katkı Verilir?",
    category: "Söyleşi",
    capacity: 60,
    date: "2026-12-02",
    time: "15:30",
    location: "Merkez Kütüphane Konferans Salonu",
    description:
      "Açık kaynak projelerde bakımcı olarak çalışan mezunlarla ilk katkıdan sürdürülebilir projeye uzanan yol üzerine sohbet.",
  },
  {
    id: "event-4",
    title: "Veri Görselleştirme Semineri",
    category: "Seminer",
    capacity: 120,
    date: "2026-12-08",
    time: "10:00",
    location: "İktisadi ve İdari Bilimler Fakültesi Salon B",
    description:
      "Tablolardan grafiklere geçerken yapılan yaygın hatalar ve doğru görsel seçimi. Örnekler kamu açık veri setleri üzerinden işlenecek.",
  },
  {
    id: "event-5",
    title: "Linux Komut Satırı Atölyesi",
    category: "Atölye",
    capacity: 30,
    date: "2026-12-11",
    time: "14:00",
    location: "Bilgisayar Mühendisliği Lab 1",
    description:
      "Dosya sistemi, izinler, pipe ve temel kabuk betikleri. Sıfırdan başlayanlar için uygundur; sanal makine hazır gelecek.",
  },
  {
    id: "event-6",
    title: "48 Saat Oyun Geliştirme Maratonu",
    category: "Yarışma",
    capacity: 50,
    date: "2026-12-19",
    time: "18:00",
    location: "Teknokent Kuluçka Merkezi",
    description:
      "Takımlar açılışta verilen temaya göre iki gün içinde oynanabilir bir prototip çıkarır. Jüri değerlendirmesi ve ödül töreni pazar akşamı.",
  },
];
