// Fetches objects from Met Museum and Rijksmuseum APIs,
// then normalizes them into one shared format for the app.

const MET_SEARCH_URL =
  "https://collectionapi.metmuseum.org/public/collection/v1.1/search";
const MET_OBJECT_URL =
  "https://collectionapi.metmuseum.org/public/collection/v1/objects";

const RIJKS_SEARCH_URL = "https://data.rijksmuseum.nl/search/collection";

// Search Met Arms and Armor, then load details for the first results.
export async function fetchMetObjects(query = "sword", limit = 10) {
  try {
    const searchUrl = `${MET_SEARCH_URL}?departmentId=4&q=${encodeURIComponent(query)}`;
    const searchRes = await fetch(searchUrl);

    if (!searchRes.ok) {
      throw new Error(`Met search error: ${searchRes.status}`);
    }

    const searchData = await searchRes.json();

    if (!searchData.objectIDs || searchData.objectIDs.length === 0) {
      return [];
    }

    const ids = searchData.objectIDs.slice(0, limit);

    const objects = [];

    for (const id of ids) {
      const objRes = await fetch(`${MET_OBJECT_URL}/${id}`);
      if (objRes.ok) {
        const objData = await objRes.json();
        objects.push(objData);
      }
    }

    return objects;
  } catch {
    return [];
  }
}

// Search Rijksmuseum, then resolve each object with Linked Art JSON.
export async function fetchRijksObjects(query = "sword", limit = 10) {
  try {
    const searchUrl = `${RIJKS_SEARCH_URL}?type=${encodeURIComponent(query)}&imageAvailable=true`;
    const searchRes = await fetch(searchUrl);

    if (!searchRes.ok) {
      throw new Error(`Rijkmuseum search error: ${searchRes.status}`);
    }

    const searchData = await searchRes.json();

    if (!searchData.orderedItems || searchData.orderedItems.length === 0) {
      return [];
    }

    const items = searchData.orderedItems.slice(0, limit);

    const objects = [];
    for (const item of items) {
      const objRes = await fetch(`${item.id}?_profile=la-framed`);
      if (objRes.ok) {
        const objData = await objRes.json();
        objects.push(objData);
      }
    }

    return objects;
  } catch {
    return [];
  }
}

// Convert a Met Museum object into the app's shared shape.
function normalizeMetObject(obj) {
  return {
    id: `met-${obj.objectID}`,
    name: obj.title || obj.objectName || "Untitled",
    museum: "Met Museum",
    image: obj.primaryImageSmall || obj.primaryImage || "",
    dateText: obj.objectDate || "Unknown date",
    year: typeof obj.objectBeginDate === "number" ? obj.objectBeginDate : null,
    material: obj.medium || "Unknown",
    culture: obj.culture || "Unknown",
    url: obj.objectURL || "",
  };
}

// Convert a Rijksmuseum Linked Art object into the app's shared shape.
function normalizeRijksObject(obj) {
  const rawId = obj.id ? obj.id.split("/").pop() : "unknown";

  const names = (obj.identified_by || []).filter(
    (item) => item.type === "Name",
  );

  const enName = names.find((item) =>
    (item.language || []).some((lang) => lang.id?.includes("300388277")),
  );

  const name = enName?.content || names[0]?.content || "Untitled";

  let image = "";
  for (const sub of obj.subject_of || []) {
    for (const digital of sub.digitally_carried_by || []) {
      const access = digital.access_point?.[0]?.id;
      if (access && access.includes("iiif")) {
        image = access;
        break;
      }
    }
    if (image) break;
  }

  const timespan = obj.produced_by?.timespan;
  const dateText = timespan?.identified_by?.[0]?.content || "Unknown date";
  const beginStr = timespan?.begin_of_the_begin || "";
  const parsedYear = parseInt(beginStr.slice(0, 4), 10);
  const year = Number.isNaN(parsedYear) ? null : parsedYear;

  const materials = (obj.made_of || [])
    .map((m) => {
      const en = (m.notation || []).find((n) => n["@language"] === "en");
      return en?.["@value"] || m.notation?.[0]?.["@value"] || "";
    })
    .filter(Boolean);
  const material = materials.length > 0 ? materials.join(", ") : "Unknown";

  let url = "";
  for (const sub of obj.subject_of || []) {
    for (const digital of sub.digitally_carried_by || []) {
      if (digital.format === "text/html" && digital.access_point?.[0]?.id) {
        url = digital.access_point[0].id;
        break;
      }
    }
    if (url) break;
  }

  return {
    id: `rijks-${rawId}`,
    name,
    museum: "Rijksmuseum",
    image,
    dateText,
    year,
    material,
    culture: "Dutch / European",
    url,
  };
}

// Load both museums in parallel and return one combined list.
export async function fetchAllObjects(query = "sword", limitPerMuseum = 6) {
  const [metRaw, rijksRaw] = await Promise.all([
    fetchMetObjects(query, limitPerMuseum),
    fetchRijksObjects(query, limitPerMuseum),
  ]);

  const metNormalized = metRaw.map(normalizeMetObject);
  const rijksNormalized = rijksRaw.map(normalizeRijksObject);

  return [...metNormalized, ...rijksNormalized];
}
