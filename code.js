// Replace image URLs with your own garment photos or reliable links for the demo
const OUTFITS = [
  { id: 1, title: "Charcoal Overshirt", category: "outerwear", img: "https://images.unsplash.com/photo-1591047139829-d91aecb6caea?w=600&q=80", height: 340 },
  { id: 2, title: "Crisp White Tee", category: "casual", img: "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=600&q=80", height: 260 },
  { id: 3, title: "Relaxed Linen Shirt", category: "smart", img: "https://images.unsplash.com/photo-1596755094514-f87e34085b2c?w=600&q=80", height: 310 },
  { id: 4, title: "Structured Blazer", category: "smart", img: "https://images.unsplash.com/photo-1593030761757-71fae45fa0e7?w=600&q=80", height: 360 },
  { id: 5, title: "Minimal Hoodie", category: "casual", img: "https://images.unsplash.com/photo-1556821840-3a63f95609a7?w=600&q=80", height: 280 },
  { id: 6, title: "Camel Trench Coat", category: "outerwear", img: "https://images.unsplash.com/photo-1544441893-675973e31985?w=600&q=80", height: 330 }
];

let selectedGarment = OUTFITS[0];
let savedIds = JSON.parse(localStorage.getItem("savedLooks") || "[]");

// 1. Tab Switching (Single-page state preserved)
const tabs = document.querySelectorAll(".tab");
const views = document.querySelectorAll(".view");

function switchTab(tabId) {
  tabs.forEach(t => t.classList.toggle("active", t.dataset.tab === tabId));
  views.forEach(v => v.classList.toggle("active", v.id === tabId));
  if (tabId === "you") renderSaved();
}

tabs.forEach(tab => {
  tab.addEventListener("click", () => switchTab(tab.dataset.tab));
});

// 2. Render Explore Masonry Grid
const exploreGrid = document.getElementById("exploreGrid");

function renderExplore(filter = "all") {
  const items = filter === "all" ? OUTFITS : OUTFITS.filter(o => o.category === filter);
  exploreGrid.innerHTML = items.map(item => `
    <article class="card">
      <img src="${item.img}" alt="${item.title}" style="height:${item.height}px" />
      <div class="card-body">
        <div>
          <div class="card-title">${item.title}</div>
          <div class="card-meta">${item.category}</div>
        </div>
        <div class="card-actions">
          <button class="btn-secondary" onclick="toggleSave(${item.id})">${savedIds.includes(item.id) ? "Saved" : "Save"}</button>
          <button class="btn-secondary" onclick="sendToTryOn(${item.id})">Try On</button>
        </div>
      </div>
    </article>
  `).join("");
}

document.querySelectorAll(".pill").forEach(pill => {
  pill.addEventListener("click", () => {
    document.querySelectorAll(".pill").forEach(p => p.classList.remove("active"));
    pill.classList.add("active");
    renderExplore(pill.dataset.filter);
  });
});

window.toggleSave = function (id) {
  savedIds = savedIds.includes(id) ? savedIds.filter(x => x !== id) : [...savedIds, id];
  localStorage.setItem("savedLooks", JSON.stringify(savedIds));
  const activeFilter = document.querySelector(".pill.active").dataset.filter;
  renderExplore(activeFilter);
};

window.sendToTryOn = function (id) {
  selectedGarment = OUTFITS.find(o => o.id === id) || OUTFITS[0];
  renderTryOnSelector();
  switchTab("tryon");
};

// 3. Virtual Try-On Setup
const personUpload = document.getElementById("personUpload");
const personPreview = document.getElementById("personPreview");
const personPlaceholder = document.getElementById("personPlaceholder");

personUpload.addEventListener("change", (e) => {
  const file = e.target.files[0];
  if (!file) return;
  personPreview.src = URL.createObjectURL(file);
  personPreview.classList.remove("hidden");
  personPlaceholder.classList.add("hidden");
});

function renderTryOnSelector() {
  document.getElementById("selectedGarmentBox").innerHTML = `
    <img src="${selectedGarment.img}" alt="${selectedGarment.title}" />
    <div class="card-title">${selectedGarment.title}</div>
  `;
  document.getElementById("garmentStrip").innerHTML = OUTFITS.map(o => `
    <img src="${o.img}" alt="${o.title}"
      class="garment-thumb ${o.id === selectedGarment.id ? "selected" : ""}"
      onclick="sendToTryOn(${o.id})" />
  `).join("");
}

document.getElementById("runTryOnBtn").addEventListener("click", () => {
  const status = document.getElementById("tryOnStatus");
  if (!personUpload.files.length) {
    status.textContent = "Please upload your photo first.";
    return;
  }
  status.textContent = `Ready to send your photo + "${selectedGarment.title}" to your backend /api/try-on endpoint (Clothsy API).`;
});

// 4. AI Helper Chat (UI Ready)
const chatForm = document.getElementById("chatForm");
const chatLog = document.getElementById("chatLog");
const chatInput = document.getElementById("chatInput");

chatForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const text = chatInput.value.trim();
  if (!text) return;

  chatLog.innerHTML += `<div class="msg user">${text}</div>`;
  chatInput.value = "";

  const fit = localStorage.getItem("prefFit") || "Relaxed";
  const palette = localStorage.getItem("prefPalette") || "Neutrals";

  setTimeout(() => {
    chatLog.innerHTML += `<div class="msg bot">Based on your <strong>${fit}</strong> fit and <strong>${palette}</strong> palette, pair the Charcoal Overshirt over a Crisp White Tee with dark straight trousers. You can tap <strong>Try On</strong> on either piece in Explore.</div>`;
    chatLog.scrollTop = chatLog.scrollHeight;
  }, 250);
});

// 5. You / Preferences
function loadPrefs() {
  document.getElementById("prefFit").value = localStorage.getItem("prefFit") || "Relaxed";
  document.getElementById("prefPalette").value = localStorage.getItem("prefPalette") || "Neutrals";
  document.getElementById("prefOccasion").value = localStorage.getItem("prefOccasion") || "";
}

document.getElementById("savePrefsBtn").addEventListener("click", () => {
  localStorage.setItem("prefFit", document.getElementById("prefFit").value);
  localStorage.setItem("prefPalette", document.getElementById("prefPalette").value);
  localStorage.setItem("prefOccasion", document.getElementById("prefOccasion").value);
  document.getElementById("saveStatus").textContent = "Preferences saved.";
});

function renderSaved() {
  const list = document.getElementById("savedList");
  const items = OUTFITS.filter(o => savedIds.includes(o.id));
  if (!items.length) {
    list.innerHTML = `<p class="muted">Looks you bookmark in Explore will appear here.</p>`;
    return;
  }
  list.innerHTML = items.map(o => `
    <div class="saved-item">
      <img src="${o.img}" alt="${o.title}" />
      <p>${o.title}</p>
    </div>
  `).join("");
}

// Initial Render
renderExplore();
renderTryOnSelector();
loadPrefs();
