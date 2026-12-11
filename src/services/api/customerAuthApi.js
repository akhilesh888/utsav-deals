const API_BASE = "/ud-api/customer";

let csrfToken = null;
let restNonce = null;

async function getCsrfToken() {
  const response = await fetch(`${API_BASE}/csrf`, {
    method: "GET",
    credentials: "include",
  });

  const data = await response.json();

  if (!response.ok || !data.success || !data.csrf_token) {
    throw new Error(data.message || "Unable to initialize security token.");
  }

  csrfToken = data.csrf_token;
  return csrfToken;
}

async function customerRequest(endpoint, body = {}) {
  if (!csrfToken) {
    await getCsrfToken();
  }

  const response = await fetch(`${API_BASE}/${endpoint}`, {
    method: "POST",
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      "X-UD-CSRF-Token": csrfToken,
    },
    body: JSON.stringify(body),
  });

  const data = await response.json();

  if (!response.ok || !data.success) {
    throw new Error(data.message || "Customer request failed.");
  }

  if (data.csrf_token) {
    csrfToken = data.csrf_token;
  }
  if (data.rest_nonce) {
  restNonce = data.rest_nonce;
}

  return data;
}
async function logoutCustomer() {
  const response = await customerRequest("logout");

  // Clear old security tokens after successful logout.
  csrfToken = null;
  restNonce = null;

  return response;
}
async function getCustomerOrders() {
  const response = await fetch(`${API_BASE}/orders`, {
    method: "GET",
    credentials: "include",
    headers: {
      ...(restNonce ? { "X-WP-Nonce": restNonce } : {}),
    },
  });

  const data = await response.json();

  if (!response.ok || !data.success) {
    throw new Error(data.message || "Unable to fetch customer orders.");
  }

  return data.orders || [];
}
const customerAuthApi = {
  register: (customerData) => customerRequest("register", customerData),
  login: (credentials) => customerRequest("login", credentials),


verifyNative: async () => {
      const response = await fetch(`${API_BASE}/verify-native`, {
        method: "GET",
        credentials: "include",
      });

      const data = await response.json();

      if (!response.ok || !data.success || !data.rest_nonce) {
        throw new Error(data.message || "Native authentication failed.");
      }

      // Store the nonce generated from the actual browser session.
      restNonce = data.rest_nonce;

      return data;
},

  getRestNonce: () => restNonce,
verify: async () => {
  const data = await customerAuthApi.verifyNative();

  return data.customer;
},
    getOrders: getCustomerOrders,
 logout: logoutCustomer,
};

export default customerAuthApi;
