// ÖRNEK KOD (henüz test edilmedi)
// FastAPI kullanılırsa adres: "https://api.linkiver.com/ara"
// Cloudflare Function kullanılırsa adres: "/api/ara"
const API_ADRESI = "https://api.linkiver.com/ara";

const form = document.getElementById("ara-form");
const sonucAlani = document.getElementById("sonuc");

form.addEventListener("submit", function (event) {
  event.preventDefault();
  sonucAlani.textContent = "Aranıyor...";

  fetch(API_ADRESI, { method: "POST", body: new FormData(form) })
    .then(function (response) { return response.json(); })
    .then(function (veri) {
      const tarif = veri.tarif || veri; // FastAPI {tarif: ...} döndürür
      sonucAlani.textContent = tarif.renk + " " + tarif.kategori;

      // Arama sorgusundan mağaza düğmeleri üret
      const magazalar = [
        { ad: "Trendyol", link: "https://www.trendyol.com/sr?q=" },
        { ad: "Hepsiburada", link: "https://www.hepsiburada.com/ara?q=" }
      ];

      magazalar.forEach(function (magaza) {
        const a = document.createElement("a");
        a.href = magaza.link + encodeURIComponent(tarif.arama);
        a.textContent = magaza.ad + "'da ara";
        a.target = "_blank";
        sonucAlani.appendChild(a);
      });
    })
    .catch(function () {
      sonucAlani.textContent = "Bir hata oldu, tekrar dene.";
    });
});
