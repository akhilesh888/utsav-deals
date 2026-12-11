
import apiClient from "../api/apiClient.js";
import { saveCache, getCache } from "../api/cacheStorage.js";

let categoriesCache = null;
let categoriesCacheTime = 0;
let categoriesRequest = null;

const CACHE_DURATION = 5 * 60 * 1000; // 5 minutes


function decodeHtmlEntities(value) {
  const textarea = document.createElement("textarea");
  textarea.innerHTML = value;
  return textarea.value;
}


function loadStoredCategories() {
  if (categoriesCache !== null) return;

  const stored = getCache("categories");

  if (stored && Array.isArray(stored.data)) {
    categoriesCache = stored.data;
    categoriesCacheTime = stored.timestamp;
  }
}


function fetchAndCacheCategories() {
  const request = apiClient("/products/categories")
    .then((categories) => {
      const data = categories.map((category) => ({
        ...category,
        name: decodeHtmlEntities(category.name || ""),
        image:
          typeof category.image === "string"
            ? category.image
            : category.image?.src || category.image?.thumbnail || "",
      }));

      categoriesCache = data;
      categoriesCacheTime = Date.now();
      saveCache("categories", data);

      // Notify React when fresh categories arrive.
      if (typeof window !== "undefined") {
        window.dispatchEvent(
          new CustomEvent("ud-categories-updated", {
            detail: data,
          }),
        );
      }

      return data;
    })
    .finally(() => {
      categoriesRequest = null;
    });

  categoriesRequest = request;
  return request;
}


export function getCategories() {
  loadStoredCategories();
  const isExpired =
    categoriesCache &&
    Date.now() - categoriesCacheTime >= CACHE_DURATION;

  if (categoriesCache) {
    // Refresh expired categories in the background.
    if (isExpired && !categoriesRequest) {
      fetchAndCacheCategories().catch(() => {});
    }

    return Promise.resolve(categoriesCache);
  }

  // Wait for the first request if no cache exists.
  if (categoriesRequest) {
    return categoriesRequest;
  }

  return fetchAndCacheCategories();
}

export function hasCachedCategories() {
  loadStoredCategories();
  return categoriesCache !== null;
}
