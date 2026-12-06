// Starts the app: search, filters, gallery, details, and favorites navigation.

import { fetchAllObjects } from "./api.js";
import { renderGallery } from "./gallery.js";
import { filterByMuseum, filterByDate, buildDateOptions } from "./search.js";
import { showDetails } from "./details.js";
import { getFavorites } from "./storage.js";

// Latest search results from both museums (before filters).
let currentItems = [];

async function loadGallery(query) {
  const gallery = document.getElementById("gallery");
  gallery.innerHTML = "<p>Loading...</p>";

  currentItems = await fetchAllObjects(query, 6);
  updateDateFilterOptions();
  applyFilters();
}

function applyFilters() {
  const museumValue = document.getElementById("museum-filter").value;
  const dateValue = document.getElementById("date-filter").value;

  let filtered = filterByMuseum(currentItems, museumValue);
  filtered = filterByDate(filtered, dateValue);

  renderGallery(filtered, (item) => {
    showDetails(item, () => {
      applyFilters();
    });
  });
}

function setupSearch() {
  const input = document.getElementById("search-input");
  const button = document.getElementById("search-btn");
  const museumFilter = document.getElementById("museum-filter");
  const dateFilter = document.getElementById("date-filter");

  dateFilter.addEventListener("change", () => {
    applyFilters();
  });

  button.addEventListener("click", () => {
    const query = input.value.trim() || "sword";
    loadGallery(query);
  });

  input.addEventListener("keydown", (event) => {
    if (event.key === "Enter") {
      const query = input.value.trim() || "sword";
      loadGallery(query);
    }
  });

  museumFilter.addEventListener("change", () => {
    applyFilters();
  });
}

function setupNav() {
  const homeLink = document.querySelector('a[href="#home"]');
  const favoritesLink = document.querySelector('a[href="#favorites"]');
  const details = document.getElementById("details");
  const gallery = document.getElementById("gallery");
  const controls = document.getElementById("controls");

  homeLink.addEventListener("click", (event) => {
    event.preventDefault();
    details.classList.add("hidden");
    details.innerHTML = "";
    gallery.classList.remove("hidden");
    controls.classList.remove("hidden");
    applyFilters();
  });

  favoritesLink.addEventListener("click", (event) => {
    event.preventDefault();
    details.classList.add("hidden");
    details.innerHTML = "";
    gallery.classList.remove("hidden");
    controls.classList.add("hidden"); // hide search while viewing favorites

    const favorites = getFavorites();
    renderGallery(favorites, (item) => {
      showDetails(item, () => {
        // back from details returns to favorites list
        favoritesLink.click();
      });
    });
  });
}

function updateDateFilterOptions() {
  const dateFilter = document.getElementById("date-filter");
  const currentValue = dateFilter.value;
  const options = buildDateOptions(currentItems);

  dateFilter.innerHTML = options
    .map((opt) => `<option value="${opt.value}">${opt.label}</option>`)
    .join("");

  const stillExists = options.some((opt) => opt.value === currentValue);
  dateFilter.value = stillExists ? currentValue : "all";
}

async function init() {
  setupSearch();
  setupNav();
  await loadGallery("sword");
}

init();
