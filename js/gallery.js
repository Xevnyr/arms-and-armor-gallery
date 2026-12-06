// Renders gallery cards and handles card clicks.

export function renderGallery(items, onCardClick) {
  const gallery = document.getElementById("gallery");

  gallery.innerHTML = "";

  if (!items || items.length === 0) {
    gallery.innerHTML = "<p>No results found</p>";
    return;
  }

  for (const item of items) {
    const card = document.createElement("article");
    card.className = "card";
    card.dataset.id = item.id;

    const imageSrc =
      item.image || "https://via.placeholder.com/300x200?text=No+Image";

    card.innerHTML = `
    <img src="${imageSrc}" alt="${item.name}" loading="lazy">
    <h2>${item.name}</h2>
    <p>${item.museum}</p>
    `;

    card.addEventListener("click", () => {
      onCardClick(item);
    });

    gallery.appendChild(card);
  }
}
