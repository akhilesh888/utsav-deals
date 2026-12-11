import apiClient from "../api/apiClient.js";
import mapWooProduct from "./productMapper.js";
import { saveCache, getCache } from "../api/cacheStorage.js";

let featuredProductsCache = null;
let featuredProductsCacheTime = 0;
let featuredProductsRequest = null;

const productsCache = new Map();
const productsRequests = new Map();

const PRODUCTS_CACHE_DURATION = 5 * 60 * 1000;

const productDetailsCache = new Map();
const productDetailsRequests = new Map();

function fetchAndCacheProducts(categoryId, cacheKey) {
  const endpoint = categoryId
    ? `/products?category=${categoryId}&per_page=100`
    : "/products?per_page=100";

  const request = apiClient(endpoint)
    .then((products) => {
      const data = products.map(mapWooProduct);

     const cacheTime = Date.now();

      productsCache.set(cacheKey, {
        data,
        time: cacheTime,
      });

      saveCache(`products_${cacheKey}`, data);

      // Notify the React page when fresh data arrives.
      if (typeof window !== "undefined") {
        window.dispatchEvent(
          new CustomEvent("ud-products-updated", {
            detail: { cacheKey, data },
          }),
        );
      }

      return data;
    })
    .finally(() => {
      productsRequests.delete(cacheKey);
    });

  productsRequests.set(cacheKey, request);
  return request;
}


export function getProducts(categoryId = null) {
  const cacheKey = categoryId || "all";
  let cached = productsCache.get(cacheKey);

  // If memory cache is empty, try persistent cache.
  if (!cached) {
    const stored = getCache(`products_${cacheKey}`);

    if (stored) {
      cached = {
        data: stored.data,
        time: stored.timestamp,
      };

      productsCache.set(cacheKey, cached);
    }
  }

  if (cached) {
    // Refresh stale data in the background.
    if (
      Date.now() - cached.time >= PRODUCTS_CACHE_DURATION &&
      !productsRequests.has(cacheKey)
    ) {
      fetchAndCacheProducts(categoryId, cacheKey).catch(() => {});
    }

    return Promise.resolve(cached.data);
  }

  if (productsRequests.has(cacheKey)) {
    return productsRequests.get(cacheKey);
  }

  return fetchAndCacheProducts(categoryId, cacheKey);
}


export function hasCachedProducts(categoryId = null) {
  const cacheKey = categoryId || "all";

  if (productsCache.has(cacheKey)) {
    return true;
  }

  const stored = getCache(`products_${cacheKey}`);

  if (stored && Array.isArray(stored.data)) {
    productsCache.set(cacheKey, {
      data: stored.data,
      time: stored.timestamp,
    });

    return true;
  }

  return false;
}

function loadStoredProductDetails(productId) {
  const cached = productDetailsCache.get(productId);

  if (cached) return cached;

  const stored = getCache(`product_detail_${productId}`);

  if (stored && stored.data) {
    const cacheEntry = {
      data: stored.data,
      time: stored.timestamp,
    };

    productDetailsCache.set(productId, cacheEntry);

    return cacheEntry;
  }

  return null;
}

function fetchAndCacheProductDetails(productId) {
  const request = apiClient(`/products/${productId}`)
    .then(async (product) => {
      let variations = [];

      if (product.type === "variable") {
        variations = await apiClient(
          `/products?type=variation&parent=${productId}`
        );
      }

      const data = mapWooProduct({
        ...product,
        variations: variations.map((variation) => {
          const originalVariation = product.variations?.find(
            (item) => item.id === variation.id,
          );

          return {
            ...variation,
            attributes: originalVariation?.attributes || [],
          };
        }),
      });

      productDetailsCache.set(productId, {
        data,
        time: Date.now(),
      });
      saveCache(`product_detail_${productId}`, data);
          if (typeof window !== "undefined") {
            window.dispatchEvent(
              new CustomEvent("ud-product-detail-updated", {
                detail: { productId, data },
              }),
            );
          }
      return data;
    })
    .finally(() => {
      productDetailsRequests.delete(productId);
    });

  productDetailsRequests.set(productId, request);
  return request;
}

export function getProductById(productId) {
  const cached = loadStoredProductDetails(productId);

  if (cached) {
    if (
      Date.now() - cached.time >= PRODUCTS_CACHE_DURATION &&
      !productDetailsRequests.has(productId)
    ) {
      fetchAndCacheProductDetails(productId).catch(() => {});
    }

    return Promise.resolve(cached.data);
  }

  if (productDetailsRequests.has(productId)) {
    return productDetailsRequests.get(productId);
  }

  return fetchAndCacheProductDetails(productId);
}

export function hasCachedProductById(productId) {
  return loadStoredProductDetails(productId) !== null;
}

export async function getFeaturedProducts() {
  const now = Date.now();

  // Load saved featured products if memory cache is empty.
  if (!featuredProductsCache) {
    const stored = getCache("featured_products");

    if (stored && Array.isArray(stored.data)) {
      featuredProductsCache = stored.data;
      featuredProductsCacheTime = stored.timestamp;
    }
  }

  // Return cached products immediately.
  if (featuredProductsCache) {
    // Refresh expired products in the background.
    if (
      now - featuredProductsCacheTime >= PRODUCTS_CACHE_DURATION &&
      !featuredProductsRequest
    ) {
      fetchFeaturedProducts().catch(() => {});
    }

    return featuredProductsCache;
  }

  if (featuredProductsRequest) {
    return featuredProductsRequest;
  }

  return fetchFeaturedProducts();
}

function fetchFeaturedProducts() {
  featuredProductsRequest = apiClient(
    "/products?featured=true&per_page=10",
  )
    .then((products) => {
      const data = products.map(mapWooProduct);

      featuredProductsCache = data;
      featuredProductsCacheTime = Date.now();

      saveCache("featured_products", data);
      if (typeof window !== "undefined") {
        window.dispatchEvent(
          new CustomEvent("ud-featured-products-updated", {
            detail: { data },
          }),
        );
      }
      return data;
    })
    .finally(() => {
      featuredProductsRequest = null;
    });

  return featuredProductsRequest;
}
export async function getBestSellingProducts() {
  const products = await apiClient(
    "/products?orderby=popularity&order=desc&per_page=20"
  );

  return products.map(mapWooProduct);
}