# linkiver API – örnek kodlar

> **Not:** Bu klasördeki kodlar planlama amaçlı **örneklerdir**. Henüz çalıştırılıp test edilmedi ve canlı sitede kullanılmıyor.

linkiver'in bir sonraki aşaması: kullanıcı bir ekran görüntüsü yükler, yapay zeka görseldeki parçayı tarif eder, site bu tarifle mağazalarda arama düğmeleri ve benzer ürünler gösterir.

## Klasörler

| Klasör | İçerik |
|---|---|
| `fastapi/` | Python + FastAPI ile asıl arka uç (yapay zeka, görsel benzerlik, veritabanı) |
| `cloudflare/` | Daha basit alternatif: Cloudflare Pages Function ile tek bir API adresi |
| `on-yuz/` | Resim yükleme formu ve API'yi `fetch` ile çağıran JavaScript |

## Sistem nasıl çalışacak?

```
Tarayıcı (HTML/CSS/JS)
   │  resmi fetch ile gönderir
   ▼
FastAPI (Python)
   1. Kırpma: resimdeki kıyafet/aksesuarı bulur
   2. Tarif: Claude API'den "siyah deri biker ceket" gibi bir tarif alır
   3. Görsel parmak izi: parçayı bir vektöre çevirir
   4. Arama: PostgreSQL + pgvector'de en yakın ürünleri bulur
   5. Sonucu JSON olarak döndürür
   │
   ▼
Tarayıcı sonuçları ve mağaza düğmelerini gösterir
```

## Neden FastAPI?

- Yapay zeka ve görüntü işleme kütüphanelerinin çoğu Python'da.
- Asenkron çalıştığı için aynı anda çok isteği karşılayabilir.
- `/docs` adresinde otomatik test sayfası oluşturur.
- Gelen ve giden veriyi kendisi doğrular.

## Güvenlik

API anahtarı (`ANTHROPIC_API_KEY`) tarayıcıdaki koda **konmaz**; sunucuda ortam değişkeni olarak saklanır. Tarayıcı yalnızca bizim API'mizle konuşur.

## FastAPI örneğini çalıştırma

```
cd fastapi
pip install -r requirements.txt
export ANTHROPIC_API_KEY=...   # kendi anahtarınız
uvicorn main:app --reload
```

Sonra `http://localhost:8000/docs` adresinden resim yükleyip deneyebilirsiniz.
