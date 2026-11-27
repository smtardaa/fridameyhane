/*
 * Frida Meyhane — işletme bilgileri ve form ayarları
 * ---------------------------------------------------
 * Sitedeki iletişim bilgileri, harita ve formların davranışı buradan yönetilir.
 * Bir değeri değiştirdiğinizde tüm sayfalarda otomatik güncellenir.
 *
 * ÖNEMLİ: Aşağıda "ÖRNEK" olarak işaretlenen değerler gerçek değildir.
 * Gerçek bilgiyi yazdıktan sonra ilgili "...IsExample" alanını false yapın;
 * sitedeki "örnek" etiketi kendiliğinden kalkar.
 */
window.FRIDA_CONFIG = {
  name: "Frida Meyhane",

  // Adres (mevcut sitedeki bilgi). Açık adres eklenirse harita da daha isabetli olur.
  address: "Kızılay, Ankara",

  // ÖRNEK: Eski sitede yer tutucu olarak duran numara. Gerçek numarayı yazın.
  phone: "0555 555 55 55",
  phoneIsExample: true,

  // Mevcut sitedeki çalışma saatleri
  hours: "14:00 – 02:00",
  // Rezervasyon saati doğrulaması için (24 saat biçiminde)
  openTime: "14:00",
  closeTime: "02:00",

  // Google Haritalar'da aranacak ifade (açık adres veya işletme adı + semt)
  mapQuery: "Kızılay, Ankara",

  // İsteğe bağlı: WhatsApp numarası, ülke koduyla ve yalnızca rakam (ör. "905xxxxxxxxx").
  // Doluysa ve form servisi tanımlı değilse rezervasyon formu WhatsApp mesajı hazırlar.
  whatsapp: "",

  // İsteğe bağlı: Form servis adresleri (ör. Formspree: "https://formspree.io/f/xxxxxx").
  // Boş bırakılırsa formlar ziyaretçiye "henüz aktif değil" bilgisini açıkça gösterir;
  // hiçbir veri gönderilmiş gibi gösterilmez.
  reservationEndpoint: "",
  reviewEndpoint: "",

  // İsteğe bağlı: Google işletme profilinizin "yorum yaz" bağlantısı
  googleReviewUrl: "",

  // Rezervasyonda kabul edilen en fazla kişi sayısı (daha kalabalık gruplar telefona yönlendirilir)
  maxGuests: 30
};
