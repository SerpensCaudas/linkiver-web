# linkiver API - ÖRNEK KOD (henüz test edilmedi)
from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware
import anthropic
import base64
import json

app = FastAPI(title="linkiver API")

# Sadece linkiver.com'dan gelen isteklere izin ver
app.add_middleware(
    CORSMiddleware,
    allow_origins=["https://linkiver.com"],
    allow_methods=["POST"],
)

client = anthropic.Anthropic()  # API anahtarını ANTHROPIC_API_KEY ortam değişkeninden okur


@app.post("/ara")
async def ara(resim: UploadFile = File(...)):
    # 1) Dosya kontrolü
    if resim.content_type not in ["image/jpeg", "image/png", "image/webp"]:
        raise HTTPException(status_code=400, detail="Sadece resim yükleyebilirsin")

    veri = await resim.read()
    resim_base64 = base64.b64encode(veri).decode()

    # 2) Claude'dan parçanın tarifini al
    cevap = client.messages.create(
        model="claude-opus-5-5",  # daha ucuz seçenek: "claude-haiku-5-5"
        max_tokens=300,
        messages=[{
            "role": "user",
            "content": [
                {"type": "image", "source": {"type": "base64", "media_type": resim.content_type, "data": resim_base64}},
                {"type": "text", "text": 'Görseldeki ana parçayı tarif et. Sadece JSON döndür: {"kategori": "", "renk": "", "arama": ""}'},
            ],
        }],
    )
    tarif = json.loads(cevap.content[0].text)

    # 3) İleride: vektör çıkarma + veritabanında benzer ürün arama
    # urunler = benzer_urunleri_bul(veri)

    return {"tarif": tarif, "urunler": []}
