
const CACHE_PREFIX = "ud_catalogue_";

export function saveCache(key, data) {
  try {
    const cacheData = {
      data,
      timestamp: Date.now(),
    };

    localStorage.setItem(
      `${CACHE_PREFIX}${key}`,
      JSON.stringify(cacheData),
    );

    return true;
  } catch (error) {
    // Storage may be unavailable or full.
    return false;
  }
}

export function getCache(key) {
  try {
    const storedData = localStorage.getItem(
      `${CACHE_PREFIX}${key}`,
    );

    if (!storedData) return null;

    const parsedData = JSON.parse(storedData);
      if (
        !parsedData ||
        parsedData.data === undefined ||
        !Number.isFinite(parsedData.timestamp) ||
        parsedData.timestamp <= 0 ||
        parsedData.timestamp > Date.now()
      ) {
        localStorage.removeItem(`${CACHE_PREFIX}${key}`);
        return null;
      }

    return {
      data: parsedData.data,
      timestamp: parsedData.timestamp,
    };
  } catch {
    return null;
  }
}
