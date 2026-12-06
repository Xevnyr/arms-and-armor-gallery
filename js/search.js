// Filters gallery items by museum and date range.

export function filterByMuseum(items, museumValue) {
  if (museumValue === "all") {
    return items;
  }

  if (museumValue === "met-museum") {
    return items.filter((item) => item.museum === "Met Museum");
  }

  if (museumValue === "rijksmuseum") {
    return items.filter((item) => item.museum === "Rijksmuseum");
  }

  return items;
}

export function filterByDate(items, dateValue) {
  if (dateValue === "all") {
    return items;
  }

  const [minStr, maxStr] = dateValue.split("_");
  const min = Number(minStr);
  const max = Number(maxStr);

  return items.filter((item) => {
    if (item.year === null || item.year === undefined) return false;
    return item.year >= min && item.year <= max;
  });
}

export function buildDateOptions(items) {
  const ranges = [
    { value: "all", label: "All dates" },
    { value: "-3000_0", label: "Before year 0" },
    { value: "1_500", label: "1–500" },
    { value: "501_1000", label: "501–1000" },
    { value: "1001_1500", label: "1001–1500" },
    { value: "1501_1800", label: "1501–1800" },
    { value: "1801_2100", label: "1801–present" },
  ];

  return ranges.filter((range) => {
    if (range.value === "all") return true;
    return filterByDate(items, range.value).length > 0;
  });
}
