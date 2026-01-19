let nextPage = null;
let isLoading = false;
let hasMore = true;

let currentParams = {
  language: "tr,en",
  country: "",
  category: "",
  q: "",
  size: 10,
};

document.addEventListener("DOMContentLoaded", () => {
  loadNews();
  setupEventListeners();
  loadTheme();

  window.addEventListener("scroll", () => {
    if (
      window.innerHeight + window.scrollY >=
        document.body.offsetHeight - 1000 &&
      !isLoading &&
      hasMore
    ) {
      loadNews();
    }
  });
});

function setupEventListeners() {
  document.getElementById("searchInput").addEventListener(
    "input",
    debounce(() => {
      currentParams.q = document.getElementById("searchInput").value.trim();
      resetAndLoad();
    }, 600),
  );

  document.getElementById("countrySelect").addEventListener("change", () => {
    currentParams.country = document.getElementById("countrySelect").value;
    resetAndLoad();
  });

  document.querySelectorAll(".tab").forEach((tab) => {
    tab.addEventListener("click", () => {
      document
        .querySelectorAll(".tab")
        .forEach((t) => t.classList.remove("active"));
      tab.classList.add("active");
      currentParams.category = tab.dataset.category || "";
      resetAndLoad();
    });
  });

  document.getElementById("themeToggle").addEventListener("click", toggleTheme);
}

function resetAndLoad() {
  nextPage = null;
  hasMore = true;
  document.getElementById("newsGrid").innerHTML = "";
  document.getElementById("endMessage").style.display = "none";
  loadNews();
}

async function loadNews() {
  if (isLoading || !hasMore) return;
  isLoading = true;
  document.getElementById("loading").style.display = "block";

  let url = `${BASE_URL}?apikey=${API_KEY}&size=${currentParams.size}`;
  if (currentParams.country) url += `&country=${currentParams.country}`;
  if (currentParams.language) url += `&language=${currentParams.language}`;
  if (currentParams.category) url += `&category=${currentParams.category}`;
  if (currentParams.q) url += `&q=${encodeURIComponent(currentParams.q)}`;
  if (nextPage) url += `&page=${nextPage}`;

  try {
    const res = await fetch(url);
    if (!res.ok) {
      throw new Error(`HTTP ${res.status}`);
    }
    const data = await res.json();
    if (
      data.status !== "success" ||
      !data.results ||
      data.results.length === 0
    ) {
      hasMore = false;
      document.getElementById("endMessage").style.display = "block";
      document.getElementById("endMessage").textContent =
        nextPage === null ? "Sonuç bulunamadı." : "Tüm haberler yüklendi.";
      return;
    }

    renderNews(data.results);
    nextPage = data.nextPage || null;
    if (!nextPage) {
      hasMore = false;
      document.getElementById("endMessage").style.display = "block";
      document.getElementById("endMessage").textContent =
        "Tüm haberler yüklendi.";
    }
  } catch (err) {
    console.error(err);
    document.getElementById("noResults").style.display = "block";
    document.getElementById("noResults").textContent =
      "Haberler yüklenemedi (limit dolmuş olabilir, yarın tekrar dene).";
  } finally {
    isLoading = false;
    document.getElementById("loading").style.display = "none";
  }
}

function renderNews(news) {
  const grid = document.getElementById("newsGrid");
  news.forEach((item) => {
    const card = document.createElement("div");
    card.className = "card";
    card.onclick = () =>
      (window.location.href = `haberdetay.html?id=${item.article_id}`);

    const img = item.image_url || "assets/images/placeholder.jpg";
    card.innerHTML = `
            <img src="${img}" alt="${
              item.title
            }" onerror="this.src='assets/images/placeholder.jpg'">
            <div class="card-content">
                <h3>${item.title}</h3>
                <p>${item.description || "Açıklama yok"}</p>
                <div class="meta">${new Date(item.pubDate).toLocaleDateString(
                  "tr-TR",
                )} • ${item.source_name}</div>
            </div>
        `;
    grid.appendChild(card);
  });
}

function debounce(func, delay) {
  let timeout;
  return (...args) => {
    clearTimeout(timeout);
    timeout = setTimeout(() => func.apply(this, args), delay);
  };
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
