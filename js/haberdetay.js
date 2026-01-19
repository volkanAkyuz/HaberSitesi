document.addEventListener("DOMContentLoaded", () => {
  const params = new URLSearchParams(window.location.search);
  const id = params.get("id");
  if (!id) {
    showError("Geçersiz haber linki.");
    return;
  }
  fetchNewsDetail(id);
  loadTheme();
  document.getElementById("themeToggle").addEventListener("click", toggleTheme);
});

async function fetchNewsDetail(id) {
  const url = `${BASE_URL}?apikey=${API_KEY}&id=${id}`;
  try {
    const res = await fetch(url);
    const data = await res.json();

    if (data.status === "success" && data.results && data.results.length > 0) {
      const item = data.results[0];

      // Resim
      const imgEl = document.getElementById("detailImg");
      imgEl.src = item.image_url || "assets/images/placeholder.jpg";
      imgEl.onerror = () => {
        imgEl.src = "assets/images/placeholder.jpg";
      };

      // Başlık
      document.getElementById("detailTitle").textContent =
        item.title || "Başlık yok";

      // Tarih ve kaynak
      const dateFormatted = new Date(item.pubDate).toLocaleString("tr-TR", {
        day: "numeric",
        month: "long",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      });
      document.getElementById("detailMeta").textContent = `${dateFormatted} • ${
        item.source_name || "Bilinmeyen Kaynak"
      }`;

      // İçerik
      const contentEl = document.getElementById("detailContent");
      let fullText = "";
      if (
        item.content &&
        item.content.trim() !== "None" &&
        item.content.trim() !== ""
      ) {
        fullText = item.content.trim();
      } else if (item.description) {
        fullText = item.description.trim();
      } else {
        fullText = "Bu haberin detaylı içeriği mevcut değil.";
      }
      contentEl.textContent = fullText;

      // Orijinal link
      if (item.link) {
        document.getElementById("originalLink").href = item.link;
      } else {
        document.getElementById("originalLink").style.display = "none";
      }

      document.getElementById("loading").style.display = "none";
    } else {
      showError("Haber bulunamadı veya yüklenemedi.");
    }
  } catch (err) {
    console.error(err);
    showError("Bağlantı hatası oluştu. İnternetini kontrol et.");
  }
}

function showError(message) {
  document.getElementById("loading").style.display = "none";
  const errorEl = document.getElementById("errorMsg");
  errorEl.textContent = message;
  errorEl.style.display = "block";
}

function toggleTheme() {
  document.body.classList.toggle("dark");
  localStorage.setItem(
    "theme",
    document.body.classList.contains("dark") ? "dark" : "light",
  );
}

function loadTheme() {
  if (localStorage.getItem("theme") === "dark") {
    document.body.classList.add("dark");
  }
}

let lastScrollTop = 0;
const header = document.querySelector("header");

if (header) {
  window.addEventListener("scroll", function () {
    let scrollTop = window.pageYOffset || document.documentElement.scrollTop;

    if (scrollTop > lastScrollTop && scrollTop > 80) {
      header.classList.add("hidden");
    } else {
      header.classList.remove("hidden");
    }

    if (scrollTop < 20) {
      header.classList.remove("hidden");
    }

    lastScrollTop = scrollTop;
  });
}
