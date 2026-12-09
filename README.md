# linkiver – "Çok yakında" sitesi

linkiver.com'un açılış öncesi tanıtım sitesi. Sosyal medyada görülen bir parçanın aynısını ve uygun fiyatlı benzerlerini bulacak bir öğrenci girişimi.

Web Tasarımı ve Programlama I (2416G2003) dönem projesi olarak HTML5, CSS3 ve JavaScript ile hazırlandı. Hazır şablon kullanılmadı.

## Sayfalar

| Sayfa | İçerik |
|---|---|
| `index.html` | Tanıtım, "Nasıl çalışacak?" kartları, bekleme listesi formu |
| `kategoriler.html` | Kategoriler JSON'dan yüklenir, filtre, arama, "ilgileniyorum" seçimi |
| `iletisim.html` | Hakkında, kategori tablosu, SSS, iletişim formu |

## Dosya yapısı

```
index.html, kategoriler.html, iletisim.html
style.css            tüm sayfaların ortak stili
script.js            tüm JavaScript
data/kategoriler.json
images/              SVG çizimler (projeye özel)
favicon.svg
```

## Çalıştırma

`fetch` tarayıcıda `file://` ile açılan dosyalarda çalışmaz. Klasörde yerel sunucu başlatın:

```
python3 -m http.server 8000
```

Sonra tarayıcıda `http://localhost:8000` adresini açın.

## Hangi gereksinim nerede?

| Gereksinim | Nerede |
|---|---|
| 3 sayfa + navigasyon | Üç sayfada aynı `header/nav`, aktif sayfa `aria-current` ile işaretli |
| Semantik HTML | `header, nav, main, section, article, footer`, başlık sırası |
| Tablo | `iletisim.html` (`caption`, `th scope`) |
| Form + label | Bekleme listesi (`index.html`), iletişim formu (`iletisim.html`) |
| Görsel + alt metin | `images/*.svg`, tüm `img` etiketlerinde `alt` |
| External CSS | `style.css`: element/class/id seçicileri, değişkenler, box model, border-radius, box-shadow |
| Flexbox + media query | Kartlar, menü, form satırları; `@media (max-width: 760px)` ve `480px` |
| JS temelleri | `script.js`: `let/const`, `if/else`, `for` ve `forEach` döngüleri, fonksiyonlar |
| DOM / event | Hamburger menü, tema düğmesi, filtre düğmeleri, arama, "ilgileniyorum", karakter sayacı |
| Form doğrulama | Ad, e-posta (regex), seçim, onay kutusu, mesaj uzunluğu; hatalar alanın altında |
| Dizi / nesne işleme | Kategoriler dizisi `filter` ile süzülür, sayılar hesaplanır; bekleme listesinde döngüyle tekrar kontrolü |
| Fetch + JSON | `data/kategoriler.json`, hata olursa mesaj ve "Tekrar dene" düğmesi |
| Local / Session Storage | Tema ve ilgilenilen kategoriler `localStorage`'da, form taslağı `sessionStorage`'da |
| Güvenlik | Kullanıcı girdisi `textContent` ile yazılır, `trim` ve uzunluk sınırı, kodda gizli bilgi yok |
| Erişilebilirlik | `label`, `aria-live` mesajları, `aria-expanded`, `aria-pressed`, klavye odak çerçeveleri |

## Not

Bekleme listesi kayıtları sunucuya gönderilmez, sadece ziyaretçinin kendi tarayıcısında tutulur.
