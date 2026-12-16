# linkiver – "Çok yakında" sitesi

linkiver.com'un açılış öncesi tanıtım sitesi. Sosyal medyada görülen bir parçanın aynısını ve uygun fiyatlı benzerlerini bulacak bir öğrenci girişimi.

HTML5, CSS3 ve JavaScript ile hazırlandı. Hazır şablon kullanılmadı.

## Sayfalar

| Sayfa | İçerik |
|---|---|
| `index.html` | Tanıtım (çok yakında ekranı) |
| `kategoriler.html` | Kategoriler JSON'dan yüklenir, filtre, arama, "ilgileniyorum" seçimi |
| `iletisim.html` | Hakkında, kategori tablosu, SSS, iletişim formu |

## Dosya yapısı

```
index.html, kategoriler.html, iletisim.html
style.css            tüm sayfaların ortak stili
script.js            tüm JavaScript
data/kategoriler.json
images/              SVG çizimler (siteye özel)
favicon.svg
```

## İletişim formu nasıl çalışır?

Form mesajı e-posta uygulamasını açmadan doğrudan bize iletir:

1. JavaScript alanları kontrol eder (ad, e-posta, konu, mesaj uzunluğu, robot doğrulaması).
2. Mesaj `fetch` ile [Web3Forms](https://web3forms.com) servisine JSON olarak gönderilir; servis mesajı iletisim@linkiver.com adresine yollar.
3. Gönderim sırasında düğme "Gönderiliyor..." olur; sonuç (başarılı ya da hata) formun altında gösterilir.

Spam koruması:
- **hCaptcha:** "Ben bir insanım" kutusu işaretlenmeden form gönderilmez.
- **Gizli tuzak alanı (honeypot):** insanlar görmez, botlar doldurur; dolu gelen mesajlar reddedilir.

`script.js` içindeki `WEB3FORMS_KEY` gizli bir şifre değildir; yalnızca mesajların hangi adrese gideceğini belirler, sitede görünmesi normaldir.

## Sonraki aşama (örnek)

`ornek-api/` klasöründe yapay zekalı arama için örnek kodlar var (FastAPI arka uç, Cloudflare Function alternatifi, ön yüz). Henüz test edilmedi; ayrıntılar klasörün README'sinde.

## Çalıştırma

`fetch` tarayıcıda `file://` ile açılan dosyalarda çalışmaz. Klasörde yerel sunucu başlatın:

```
python3 -m http.server 8000
```

Sonra tarayıcıda `http://localhost:8000` adresini açın.
