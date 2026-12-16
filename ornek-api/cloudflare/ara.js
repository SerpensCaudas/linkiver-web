// linkiver API - ÖRNEK KOD (henüz test edilmedi)
// Cloudflare Pages'te functions/api/ara.js olarak konursa /api/ara adresinde çalışır.
import Anthropic from "@anthropic-ai/sdk";

// Tarayıcı resmi buraya POST ile gönderir
export async function onRequestPost({ request, env }) {
  const form = await request.formData();
  const resim = form.get("resim");

  if (!resim) {
    return Response.json({ hata: "Resim yok" }, { status: 400 });
  }

  // Resmi yapay zekanın anlayacağı base64 formatına çevir
  const bytes = new Uint8Array(await resim.arrayBuffer());
  let ikili = "";
  for (let i = 0; i < bytes.length; i++) ikili += String.fromCharCode(bytes[i]);
  const base64 = btoa(ikili);

  // API anahtarı gizli: kodda değil, Cloudflare ayarlarında saklanır
  const client = new Anthropic({ apiKey: env.ANTHROPIC_API_KEY });

  const cevap = await client.messages.create({
    model: "claude-opus-5-5", // daha ucuz seçenek: "claude-haiku-5-5"
    max_tokens: 300,
    messages: [{
      role: "user",
      content: [
        { type: "image", source: { type: "base64", media_type: resim.type, data: base64 } },
        { type: "text", text: "Bu görseldeki ana kıyafet veya aksesuarı tarif et. Sadece şu JSON'u döndür: {\"kategori\": \"\", \"renk\": \"\", \"arama\": \"Türkçe kısa arama sorgusu\"}" }
      ]
    }]
  });

  const sonuc = JSON.parse(cevap.content[0].text);
  return Response.json(sonuc);
}
