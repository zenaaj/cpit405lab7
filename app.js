const searchInput = document.getElementById("searchInput");
const xhrBtn = document.getElementById("xhrBtn");
const fetchBtn = document.getElementById("fetchBtn");
const asyncBtn = document.getElementById("asyncBtn");
const status = document.getElementById("status");
const results = document.getElementById("results");

const ACCESS_KEY = "BauMaZ4h1zifVMugo1t2aSQMWkuDR4xkmQsbnirfql8"; 

function buildUrl(query) {
  return `https://api.unsplash.com/search/photos?query=${encodeURIComponent(query)}&per_page=12&client_id=${ACCESS_KEY}`;
}

function clearResults() {
  results.innerHTML = "";
}

function renderImages(data) {
  clearResults();
  const photos = data.results || [];

  if (!photos.length) {
    status.textContent = "No images found.";
    return;
  }

  const frag = document.createDocumentFragment();

  photos.forEach(photo => {
    const card = document.createElement("div");
    card.className = "card";

    const img = document.createElement("img");
    img.src = photo.urls.small;
    img.alt = photo.alt_description || "photo";
    img.loading = "lazy";
    img.addEventListener("click", () => {
      window.open(photo.links.html, "_blank");
    });

    const meta = document.createElement("div");
    meta.className = "meta";
    const author = document.createElement("span");
    author.textContent = photo.user?.name || "Unknown";
    const likes = document.createElement("span");
    likes.className = "pill";
    likes.textContent = `❤ ${photo.likes || 0}`;

    meta.appendChild(author);
    meta.appendChild(likes);

    card.appendChild(img);
    card.appendChild(meta);
    frag.appendChild(card);
  });

  results.appendChild(frag);
}

/* ---------- XHR ---------- */
xhrBtn.addEventListener("click", () => {
  const query = searchInput.value.trim();
  if (!query) return (status.textContent = "Enter a search term.");

  const xhr = new XMLHttpRequest();
  xhr.open("GET", buildUrl(query));
  xhr.onload = () => {
    if (xhr.status === 200) {
      const data = JSON.parse(xhr.responseText);
      renderImages(data);
      status.textContent = `Results for "${query}" (XHR)`;
    } else {
      status.textContent = `Error: ${xhr.status}`;
    }
  };
  xhr.onerror = () => (status.textContent = "Network error.");
  xhr.send();
});

fetchBtn.addEventListener("click", () => {
  const query = searchInput.value.trim();
  if (!query) return (status.textContent = "Enter a search term.");

  fetch(buildUrl(query))
    .then(res => res.json())
    .then(data => {
      renderImages(data);
      status.textContent = `Results for "${query}" (Fetch)`;
    })
    .catch(() => (status.textContent = "Fetch failed."));
});

asyncBtn.addEventListener("click", async () => {
  const query = searchInput.value.trim();
  if (!query) return (status.textContent = "Enter a search term.");

  try {
    const res = await fetch(buildUrl(query));
    const data = await res.json();
    renderImages(data);
    status.textContent = `Results for "${query}" (Async/Await)`;
  } catch {
    status.textContent = "Async fetch failed.";
  }
});
