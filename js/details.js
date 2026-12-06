// Shows one object in the details view and manages favorites buttons.

import { addFavorite, removeFavorite, isFavorite } from "./storage.js";

export function showDetails(item, onBack) {
  const details = document.getElementById("details");
  const gallery = document.getElementById("gallery");
  const controls = document.getElementById("controls");

  gallery.classList.add("hidden");
  controls.classList.add("hidden");
  details.classList.remove("hidden");

  const imageSrc =
    item.image || "https://via.placeholder.com/600x400?text=No+Image";

  const favoriteLabel = isFavorite(item.id)
    ? "Remove from Favorites"
    : "Add to Favorites";

  details.innerHTML = `
    <button id="back-btn" type="button">Back</button>
    <button id="favorite-btn" type="button">${favoriteLabel}</button>
    <img src="${imageSrc}" alt="${item.name}">
    <h2>${item.name}</h2>
    <p><strong>Museum:</strong> ${item.museum}</p>
    <p><strong>Date:</strong> ${item.dateText}</p>
    <p><strong>Material:</strong> ${item.material}</p>
    <p><strong>Culture:</strong> ${item.culture}</p>
    ${item.url ? `<p><a href="${item.url}" target="_blank" rel="noopener">View on museum site</a></p>` : ""}
  `;

  document.getElementById("back-btn").addEventListener("click", () => {
    details.classList.add("hidden");
    details.innerHTML = "";
    gallery.classList.remove("hidden");
    controls.classList.remove("hidden");
    onBack();
  });

  document.getElementById("favorite-btn").addEventListener("click", () => {
    if (isFavorite(item.id)) {
      removeFavorite(item.id);
    } else {
      addFavorite(item);
    }

    document.getElementById("favorite-btn").textContent = isFavorite(item.id)
      ? "Remove from Favorites"
      : "Add to Favorites";
  });
}
