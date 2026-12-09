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

/* ---------- 1) Tema (açık / koyu) - localStorage ---------- */
function initTheme() {
  const button = document.getElementById("theme-toggle");
  let theme = readStorage("linkiver-theme", "light");

  function applyTheme() {
    if (theme === "dark") {
      document.body.setAttribute("data-theme", "dark");
      button.textContent = "☀";
      button.setAttribute("aria-label", "Açık temaya geç");
    } else {
      document.body.removeAttribute("data-theme");
      button.textContent = "☾";
      button.setAttribute("aria-label", "Koyu temaya geç");
    }
  }

  applyTheme();

  button.addEventListener("click", function () {
    theme = theme === "dark" ? "light" : "dark";
    writeStorage("linkiver-theme", theme);
    applyTheme();
  });
}

/* ---------- 2) Mobil menü (hamburger) ---------- */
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

/* ---------- 3) Ana sayfa: bekleme listesi formu ---------- */
function initWaitlist() {
  const form = document.getElementById("waitlist-form");
  const nameInput = document.getElementById("wl-name");
  const emailInput = document.getElementById("wl-email");
  const categoryInput = document.getElementById("wl-category");
  const consentInput = document.getElementById("wl-consent");
  const consentError = document.getElementById("wl-consent-error");
  const result = document.getElementById("waitlist-result");
  const counter = document.getElementById("wl-count");

  // Yazılan taslak sekme kapanana kadar sessionStorage'da kalır
  const draft = JSON.parse(sessionStorage.getItem("linkiver-waitlist-draft") || "{}");
  nameInput.value = draft.name || "";
  emailInput.value = draft.email || "";
  categoryInput.value = draft.category || "";

  function saveDraft() {
    const data = {
      name: nameInput.value,
      email: emailInput.value,
      category: categoryInput.value
    };
    sessionStorage.setItem("linkiver-waitlist-draft", JSON.stringify(data));
  }

  [nameInput, emailInput, categoryInput].forEach(function (input) {
    input.addEventListener("input", saveDraft);
  });

  // Bu cihazda kaç kayıt olduğunu göster
  function updateCounter() {
    const list = readStorage("linkiver-waitlist", []);
    counter.textContent = list.length;
  }
  updateCounter();

  form.addEventListener("submit", function (event) {
    event.preventDefault(); // sayfa yenilenmesin

    const name = nameInput.value.trim();
    const email = emailInput.value.trim().toLowerCase();
    const category = categoryInput.value;
    let isValid = true;

    // Ad kontrolü
    if (name.length < 2) {
      setFieldError(nameInput, "Adını en az 2 harf olacak şekilde yaz.");
      isValid = false;
    } else if (name.length > 50) {
      setFieldError(nameInput, "Ad en fazla 50 karakter olabilir.");
      isValid = false;
    } else {
      setFieldError(nameInput, "");
    }

    // E-posta kontrolü
    if (email === "") {
      setFieldError(emailInput, "E-posta adresini yaz.");
      isValid = false;
    } else if (!isValidEmail(email)) {
      setFieldError(emailInput, "Geçerli bir e-posta yaz (örnek: ad@mail.com).");
      isValid = false;
    } else {
      setFieldError(emailInput, "");
    }

    // Kategori kontrolü
    if (category === "") {
      setFieldError(categoryInput, "En çok ilgilendiğin kategoriyi seç.");
      isValid = false;
    } else {
      setFieldError(categoryInput, "");
    }

    // Onay kutusu kontrolü
    if (!consentInput.checked) {
      consentError.textContent = "Devam etmek için onay kutusunu işaretle.";
      isValid = false;
    } else {
      consentError.textContent = "";
    }

    if (!isValid) {
      showResult(result, "Formda düzeltilmesi gereken alanlar var.", false);
      return;
    }

    // Aynı e-posta daha önce eklendi mi? (dizi + döngü)
    const list = readStorage("linkiver-waitlist", []);
    let alreadyExists = false;
    for (let i = 0; i < list.length; i++) {
      if (list[i].email === email) {
        alreadyExists = true;
        break;
      }
    }

    if (alreadyExists) {
      showResult(result, "Bu e-posta zaten listede.", false);
      return;
    }

    list.push({ name: name, email: email, category: category, date: new Date().toISOString() });
    writeStorage("linkiver-waitlist", list);
    sessionStorage.removeItem("linkiver-waitlist-draft");
    form.reset();
    updateCounter();

    showResult(
      result,
      "Teşekkürler " + name + "! Kaydın şimdilik bu cihazda tutuldu. Site açılınca duyuracağız; " +
        "acil bir şey için iletisim@linkiver.com adresine yazabilirsin.",
      true
    );
  });
}

/* ---------- 4) Kategoriler sayfası: Fetch + JSON + filtre ---------- */
function initCategories() {
  const grid = document.getElementById("cat-grid");
  const status = document.getElementById("cat-status");
  const searchInput = document.getElementById("search");
  const filterButtons = document.querySelectorAll(".filter-btn");
  const totalBox = document.getElementById("stat-total");
  const shownBox = document.getElementById("stat-shown");
  const likedBox = document.getElementById("stat-liked");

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

    // Özet sayıları (hesaplama)
    totalBox.textContent = categories.length;
    shownBox.textContent = visible.length;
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

/* ---------- 5) İletişim formu: doğrulama + karakter sayacı + mailto ---------- */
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

    if (errors > 0) {
      showResult(result, errors + " alanı düzeltmen gerekiyor.", false);
      return;
    }

    // Sunucu yok: e-posta programında hazır taslak açılır
    const subject = "[" + topic + "] " + name;
    const body = message + "\n\n" + name + " (" + email + ")";
    const link = "mailto:iletisim@linkiver.com?subject=" + encodeURIComponent(subject) +
      "&body=" + encodeURIComponent(body);

    showResult(result, "E-posta uygulaman açılıyor. Açılmazsa iletisim@linkiver.com adresine doğrudan yazabilirsin.", true);
    window.location.href = link;
  });
}

/* ---------- Sayfaya göre çalıştır ---------- */
document.addEventListener("DOMContentLoaded", function () {
  initTheme();
  initNav();

  const page = document.body.dataset.page;

  if (page === "home") {
    initWaitlist();
  } else if (page === "categories") {
    initCategories();
  } else if (page === "contact") {
    initContact();
  }
});
