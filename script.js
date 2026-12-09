/* =========================================================
   linkiver - ortak JavaScript dosyası
   Her sayfa <body data-page="..."> ile kendini tanıtır,
   en altta sayfaya göre gerekli fonksiyonlar çalıştırılır.
   ========================================================= */

/* ---------- Yardımcı fonksiyonlar ---------- */

// Basit e-posta kontrolü (boşluk yok, @ var, nokta var)
function isValidEmail(email) {
  const pattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  return pattern.test(email);
}

// Bir alanın altına hata mesajı yazar ya da siler
function setFieldError(input, message) {
  const field = input.closest(".field");
  const errorBox = field.querySelector(".error-msg");
  if (message) {
    field.classList.add("has-error");
    input.setAttribute("aria-invalid", "true");
  } else {
    field.classList.remove("has-error");
    input.removeAttribute("aria-invalid");
  }
  // textContent kullanıyoruz: kullanıcı girdisi HTML olarak çalışmaz (güvenlik)
  errorBox.textContent = message;
}

// Sonuç kutusuna başarılı / hatalı mesaj yazar
function showResult(box, message, isOk) {
  box.textContent = message;
  box.className = isOk ? "result-ok" : "result-err";
}

// localStorage okurken bozuk veri gelirse site çökmesin
function readStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch (err) {
    return fallback;
  }
}

function writeStorage(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (err) {
    // Gizli sekme gibi durumlarda kayıt yapılamayabilir, sessizce geç
  }
}

/* ---------- 1) Mobil menü (hamburger) ---------- */
function initNav() {
  const toggle = document.getElementById("menu-toggle");
  const nav = document.getElementById("main-nav");

  toggle.addEventListener("click", function () {
    const isOpen = nav.classList.toggle("open");
    toggle.setAttribute("aria-expanded", String(isOpen));
    toggle.textContent = isOpen ? "✕" : "☰";
  });

  // Footer'daki yılı otomatik yaz
  const year = document.getElementById("year");
  if (year) {
    year.textContent = new Date().getFullYear();
  }
}

/* ---------- 2) Kategoriler sayfası: Fetch + JSON + filtre ---------- */
function initCategories() {
  const grid = document.getElementById("cat-grid");
  const status = document.getElementById("cat-status");
  const searchInput = document.getElementById("search");
  const filterButtons = document.querySelectorAll(".filter-btn");
  const totalBox = document.getElementById("stat-total");
  const shownBox = document.getElementById("stat-shown");
  const likedBox = document.getElementById("stat-liked");
  const itemsBox = document.getElementById("stat-items");

  let categories = [];          // JSON'dan gelen kategori nesneleri
  let activeGroup = "hepsi";    // seçili filtre
  let liked = readStorage("linkiver-liked", []); // ilgilenilen kategori id'leri

  // Tek bir kategori kartı oluşturur (DOM manipülasyonu)
  function createCard(cat) {
    const article = document.createElement("article");
    article.className = "card cat-card";

    const head = document.createElement("div");
    head.className = "cat-head";

    const img = document.createElement("img");
    img.src = "images/" + cat.gorsel;
    img.alt = cat.ad + " kategorisini temsil eden çizim";
    img.width = 56;
    img.height = 56;

    const likeBtn = document.createElement("button");
    likeBtn.type = "button";
    likeBtn.className = "like-btn";
    const isLiked = liked.includes(cat.id);
    likeBtn.setAttribute("aria-pressed", String(isLiked));
    likeBtn.textContent = isLiked ? "♥ İlgileniyorum" : "♡ İlgileniyorum";
    likeBtn.addEventListener("click", function () {
      toggleLike(cat.id);
    });

    head.append(img, likeBtn);

    const group = document.createElement("span");
    group.className = "group";
    group.textContent = cat.grup;

    const title = document.createElement("h3");
    title.textContent = cat.ad;

    const desc = document.createElement("p");
    desc.textContent = cat.aciklama;

    const tags = document.createElement("ul");
    tags.className = "tags";
    cat.ornekler.forEach(function (item) {
      const li = document.createElement("li");
      li.textContent = item;
      tags.appendChild(li);
    });

    article.append(head, group, title, desc, tags);
    return article;
  }

  // İlgilenilen kategoriyi ekle / çıkar, localStorage'a yaz
  function toggleLike(id) {
    if (liked.includes(id)) {
      liked = liked.filter(function (x) { return x !== id; });
    } else {
      liked.push(id);
    }
    writeStorage("linkiver-liked", liked);
    render();
  }

  // Filtre + arama uygulayıp kartları yeniden çizer
  function render() {
    const query = searchInput.value.trim().toLocaleLowerCase("tr");

    const visible = categories.filter(function (cat) {
      // Grup filtresi
      if (activeGroup === "ilgilendiklerim" && !liked.includes(cat.id)) return false;
      if (activeGroup !== "hepsi" && activeGroup !== "ilgilendiklerim" && cat.grup !== activeGroup) return false;

      // Arama: ad, açıklama ve örneklerde ara
      if (query === "") return true;
      const text = (cat.ad + " " + cat.aciklama + " " + cat.ornekler.join(" ")).toLocaleLowerCase("tr");
      return text.includes(query);
    });

    grid.innerHTML = ""; // sadece içeriği temizlemek için (kullanıcı girdisi yazılmıyor)
    visible.forEach(function (cat) {
      grid.appendChild(createCard(cat));
    });

    // Görünen kategorilerdeki örnek parça sayısını for döngüsüyle topla
    let itemCount = 0;
    for (let i = 0; i < visible.length; i++) {
      itemCount += visible[i].ornekler.length;
    }

    // Özet sayıları (hesaplama)
    totalBox.textContent = categories.length;
    shownBox.textContent = visible.length;
    itemsBox.textContent = itemCount;
    likedBox.textContent = liked.length;

    if (visible.length === 0) {
      status.textContent = "Aramana uyan kategori bulunamadı.";
      status.classList.remove("error");
    } else {
      status.textContent = "";
    }
  }

  // Filtre düğmeleri
  filterButtons.forEach(function (btn) {
    btn.addEventListener("click", function () {
      activeGroup = btn.dataset.group;
      filterButtons.forEach(function (b) {
        b.classList.toggle("active", b === btn);
        b.setAttribute("aria-pressed", String(b === btn));
      });
      render();
    });
  });

  searchInput.addEventListener("input", render);

  // JSON verisini Fetch API ile yükle
  function loadCategories() {
    status.textContent = "Kategoriler yükleniyor...";
    status.classList.remove("error");

    fetch("data/kategoriler.json")
      .then(function (response) {
        if (!response.ok) {
          throw new Error("Sunucu hatası: " + response.status);
        }
        return response.json();
      })
      .then(function (data) {
        categories = data.kategoriler;
        render();
      })
      .catch(function () {
        status.textContent = "Kategoriler şu an yüklenemedi. İnternet bağlantını kontrol edip sayfayı yenile.";
        status.classList.add("error");
        const retry = document.createElement("button");
        retry.type = "button";
        retry.className = "btn btn-outline";
        retry.textContent = "Tekrar dene";
        retry.style.marginLeft = "12px";
        retry.addEventListener("click", loadCategories);
        status.appendChild(retry);
      });
  }

  loadCategories();
}

/* ---------- 3) İletişim formu: doğrulama + karakter sayacı + gönderme ---------- */
// Web3Forms erişim anahtarı (gizli değildir, sitede görünmesi normaldir)
const WEB3FORMS_KEY = "63670b83-d4cc-4f2b-a784-49b4f91916ee";

function initContact() {
  const form = document.getElementById("contact-form");
  const nameInput = document.getElementById("c-name");
  const emailInput = document.getElementById("c-email");
  const topicInput = document.getElementById("c-topic");
  const messageInput = document.getElementById("c-message");
  const charCount = document.getElementById("c-count");
  const result = document.getElementById("contact-result");
  const MAX = 500;

  // Karakter sayacı (her tuşta güncellenir)
  messageInput.addEventListener("input", function () {
    const length = messageInput.value.length;
    charCount.textContent = length + " / " + MAX;
    charCount.style.color = length > MAX ? "var(--err)" : "";
  });

  form.addEventListener("submit", function (event) {
    event.preventDefault();

    const name = nameInput.value.trim();
    const email = emailInput.value.trim();
    const topic = topicInput.value;
    const message = messageInput.value.trim();
    let errors = 0;

    if (name.length < 2) { setFieldError(nameInput, "Adını yaz."); errors++; }
    else { setFieldError(nameInput, ""); }

    if (!isValidEmail(email)) { setFieldError(emailInput, "Geçerli bir e-posta yaz."); errors++; }
    else { setFieldError(emailInput, ""); }

    if (topic === "") { setFieldError(topicInput, "Bir konu seç."); errors++; }
    else { setFieldError(topicInput, ""); }

    if (message.length < 10) { setFieldError(messageInput, "Mesaj en az 10 karakter olmalı."); errors++; }
    else if (message.length > MAX) { setFieldError(messageInput, "Mesaj en fazla " + MAX + " karakter olabilir."); errors++; }
    else { setFieldError(messageInput, ""); }

    // Robot doğrulaması yapıldı mı? (hCaptcha işaretlenince bu alan dolar)
    const captchaField = form.querySelector("[name='h-captcha-response']");
    const captcha = captchaField ? captchaField.value : "";
    const captchaError = document.getElementById("captcha-error");
    if (captcha === "") { captchaError.textContent = "Robot olmadığını doğrula."; errors++; }
    else { captchaError.textContent = ""; }

    if (errors > 0) {
      showResult(result, errors + " alanı düzeltmen gerekiyor.", false);
      return;
    }

    // Mesaj Web3Forms servisine gönderilir, oradan bizim e-posta kutumuza düşer
    sendMessage({
      access_key: WEB3FORMS_KEY,
      subject: "linkiver iletişim: " + topic,
      from_name: "linkiver.com",
      name: name,
      email: email,
      topic: topic,
      message: message,
      botcheck: form.querySelector("[name=botcheck]").checked,
      "h-captcha-response": captcha
    });
  });

  // Fetch ile gönderme + hata yönetimi
  function sendMessage(data) {
    const button = form.querySelector("button[type=submit]");
    button.disabled = true;
    button.textContent = "Gönderiliyor...";

    fetch("https://api.web3forms.com/submit", {
      method: "POST",
      headers: { "Content-Type": "application/json", "Accept": "application/json" },
      body: JSON.stringify(data)
    })
      .then(function (response) { return response.json(); })
      .then(function (json) {
        if (json.success) {
          showResult(result, "Mesajın bize ulaştı, teşekkürler! En kısa sürede dönüş yapacağız.", true);
          form.reset();
          charCount.textContent = "0 / " + MAX;
        } else {
          throw new Error(json.message);
        }
      })
      .catch(function () {
        showResult(result, "Mesaj gönderilemedi. Biraz sonra tekrar dene ya da iletisim@linkiver.com adresine yaz.", false);
      })
      .finally(function () {
        // Doğrulama tek kullanımlık: her gönderimden sonra sıfırlanır
        if (window.hcaptcha) { window.hcaptcha.reset(); }
        button.disabled = false;
        button.textContent = "Mesajı gönder";
      });
  }
}

/* ---------- Sayfaya göre çalıştır ---------- */
document.addEventListener("DOMContentLoaded", function () {
  initNav();

  const page = document.body.dataset.page;

  if (page === "categories") {
    initCategories();
  } else if (page === "contact") {
    initContact();
  }
});
