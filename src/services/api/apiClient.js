
import API_BASE_URL from "../../config/apiConfig.js";
import customerAuthApi from "./customerAuthApi.js";


async function apiClient(endpoint, options = {}) {
  const {
    method = "GET",
    body,
    headers = {},
    returnResponse = false,
    ...fetchOptions
  } = options;
const restNonce = customerAuthApi.getRestNonce();


  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...fetchOptions,
    method,
    credentials: "include",
   headers: {
  ...(body !== undefined
    ? { "Content-Type": "application/json" }
    : {}),
  ...(restNonce
    ? { "X-WP-Nonce": restNonce }
    : {}),
  ...headers,
},
    ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
  });

  let data = null;

  try {
    data = await response.json();
  } catch {
    // Response may not contain JSON.
  }

 if (!response.ok) {
  const error = new Error(
    data?.message || `API Error: ${response.status}`
  );

  error.statusCode = response.status;

  throw error;
}

  if (returnResponse) {
    return {
      data,
      headers: response.headers,
      status: response.status,
    };
  }

  return data;
}

export default apiClient;
