# Frida Meyhane — İlerleme Notları

_Son güncelleme: 27.11.2026_

Statik HTML/CSS/JS web sitesi (framework ve build adımı yok). Amaç: Ankara Kızılay'daki Frida Meyhane'nin menüsünü, hikâyesini, misafir yorumlarını ve iletişim/rezervasyon bilgilerini sunmak.

## Çalıştırma

Herhangi bir statik sunucu yeterlidir. Proje klasöründe:

```powershell
python -m http.server 5510
```

Sonra tarayıcıda `http://localhost:5510` adresini açın. (`index.html` dosyasına çift tıklamak da çalışır, ancak harita ve formlar en iyi sunucu üzerinden test edilir.)

**Yayına alırken** `_yedek/` klasörünü ve `Frida Video.mp4` dosyasını (33 MB, sitenin ekran kaydı; hiçbir sayfada kullanılmıyor) yüklemeyin.

## Dosya yapısı

| Dosya | Görev |
|---|---|
| `index.html` | Ana sayfa + içecek menüsü |
| `hakkimizda.html`, `yorumlar.html`, `iletisim.html` | Alt sayfalar |
| `kaynaklar.html` | Fotoğraf lisans/atıf sayfası (CC lisansları gereği) |
| `404.html` | Bulunamayan sayfa |
| `hakkımızda.html`, `iletişim.html` | Eski Türkçe karakterli adresler → yeni sayfalara yönlendirme |
| `assets/css/style.css` | Tek ortak stil dosyası (renkler `:root` içinde) |
| `assets/js/site-config.js` | **İşletme bilgileri ve form ayarları — gerçek bilgiler buraya** |
| `assets/js/main.js` | Mobil menü, form doğrulama, bilgilerin doldurulması |
| `assets/images/photos/` | Optimize edilmiş WebP fotoğraflar |
| `_yedek/orijinal-surum-2026-11-27.zip` | Değişiklik öncesi orijinal HTML/CSS/görseller |

## Tamamlananlar

- [x] 4 ayrı, birbirinin kopyası CSS dosyası tek tasarım sistemine (`style.css`) indirildi.
- [x] Mobil düzen baştan yazıldı (eskiden içerik %50 genişlikte sıkışıyor, 80 px başlık taşıyordu). 375 px'te hiçbir sayfada yatay taşma yok.
- [x] Mobil menü (hamburger) eklendi: `aria-expanded`, Escape ile kapanma, dışarı tıklayınca kapanma.
- [x] `lang="en"` → `lang="tr"`; her sayfaya özgün `<title>` ve meta açıklama; tek `h1`; semantik `header/nav/main/footer`.
- [x] Sahte Google Maps embed bağlantısı (yer tutucu kimlikli) çalışan, API anahtarsız bir embed ile değiştirildi; harita sorgusu config'ten gelir. Her sayfada tekrarlanan 1–2 harita yerine yalnızca Hakkımızda ve İletişim'de bir harita.
- [x] Rezervasyon formu: etiketler, Türkçe hata mesajları, geçmiş tarih/saat engeli, çalışma saati (14:00–02:00) kontrolü, telefon ve kişi sayısı doğrulaması.
- [x] Yorum formu: etiketler, e-posta ve uzunluk doğrulaması, "Sizde" → "Siz de" yazım düzeltmesi.
- [x] Formlar gerçek bir servise bağlı değilken **gönderilmiş gibi davranmıyor**; ziyaretçiye hem önceden hem gönderimde açıkça bildiriyor. Servis adresi girildiğinde yükleniyor/başarı/hata durumları hazır (Formspree uyumlu, spam için gizli alan).
- [x] Menü kartlara dönüştürüldü; boy/renk bilgileri etiket (chip) olarak; "Efes Fıçı 30cl, 50cl," gibi tutarsızlıklar düzeltildi; "75'lik" → "75 cl".
- [x] Döndürülmüş 900 px görselle yapılan üçgen motif hilesi, aynı motifin hafif SVG çizimiyle değiştirildi.
- [x] Lisansı uygun 4 fotoğraf (Wikimedia Commons) eklendi, WebP'ye çevrildi, iki boyutlu `srcset`, `width/height` (kayma yok), lazy-load; toplam ~450 KB.
- [x] Favicon: eski `Preview.png` aslında 200×200 JPEG'di; SVG favicon + apple-touch-icon eklendi.
- [x] Erişilebilirlik: "İçeriğe geç" bağlantısı, görünür odak halkaları, 44 px dokunma alanları, anlamlı `alt` metinleri, `prefers-reduced-motion` desteği, koyu zeminde kontrast düzeltmesi.
- [x] © yılı otomatik; 18 yaş uyarısı eklendi; `robots.txt` eklendi.

## Doğrulama (27.11.2026, yerel sunucu + uygulama içi tarayıcı)

- Tüm iç bağlantılar ve kaynaklar (CSS, JS, 8 görsel, favicon'lar): **200 OK**.
- 6 sayfa 375 px genişlikte: yatay taşma yok, kırık görsel yok, her sayfada tek `h1`.
- Masaüstü ve mobil ekran görüntüleriyle tüm sayfalar gözden geçirildi.
- Mobil menü aç/kapa, Escape, odak dönüşü: çalışıyor.
- Rezervasyon formu: boş gönderim, geçersiz telefon, geçmiş tarih, çalışma saati dışı, 30+ kişi → doğru mesajlar; geçerli veri → "henüz aktif değil" uyarısı + özet. Sahte uç noktayla hata, yükleniyor ve başarı/sıfırlama durumları test edildi.
- Yorum formu: geçersiz e-posta / kısa yorum hataları ve "bağlı değil" uyarısı çalışıyor.
- Eski `iletişim.html` adresi yeni sayfaya yönleniyor.
- Konsolda site kaynaklı hata yok (görülen tek 501, sahte uç nokta testinden).
- JSON-LD geçerli JSON; `node --check` ile JS sözdizimi temiz.
- **Yapılamayanlar:** Projede build/lint/test altyapısı yok (saf statik site), bu yüzden çalıştırılacak bir test paketi yoktu. Resmi W3C HTML doğrulayıcısı ve Lighthouse çalıştırılmadı. Gerçek iOS/Android cihaz testi yapılmadı (tarayıcı öykünmesi kullanıldı).

## Sahibin sağlaması gerekenler

Hepsi `assets/js/site-config.js` içinde:

1. **Telefon numarası** — `0555 555 55 55` eski sitedeki yer tutucu; sitede "örnek" etiketiyle gösteriliyor. Gerçek numarayı yazıp `phoneIsExample: false` yapın ("Hemen ara" butonu da o zaman görünür).
2. **Açık adres** — şu an yalnızca "Kızılay, Ankara". Açık adres `address` ve `mapQuery` alanlarına yazılırsa harita mekânı tam gösterir.
3. **Çalışma günleri** — saatler (14:00–02:00) mevcut; hangi günler açık olduğu bilinmiyor.
4. **Form servisi** — rezervasyon/yorumların gerçekten ulaşması için bir form servisi (ör. Formspree, ücretsiz katman mevcut) adresi `reservationEndpoint` / `reviewEndpoint` alanlarına; veya `whatsapp` numarası.
5. **Google yorum bağlantısı** (isteğe bağlı) — `googleReviewUrl`.
6. **Yorumlar** — `yorumlar.html`'deki 4 yorum eski siteden aynen korundu. Gerçek misafir yorumları değilse değiştirin ya da kaldırın.
7. **Gerçek fotoğraflar** — mevcut fotoğraflar temsilidir (Commons, CC lisanslı). Mekânın kendi fotoğrafları olursa `assets/images/photos/` içindekilerle değiştirilmesi önerilir; değiştirilirse `kaynaklar.html` güncellenmeli.
8. **Alan adı** — bilinmediği için canonical, `og:url`, `og:image` ve `sitemap.xml` eklenmedi. Alan adı belli olunca eklenmeli.

## Kalan / öneriler

- Projeyi git ile sürüm kontrolüne almak (`git init`) — şu an değişiklikler yalnızca `_yedek` zip'iyle geri alınabilir.
- Menüye fiyat ve meze listesi eklenebilir (gerçek bilgiler gelince).
