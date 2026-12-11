const HURRY_DEALS_API = "/ud-api/deals/hurry";

async function getDeals() {
  const response = await fetch(HURRY_DEALS_API, {
    method: "GET",
    credentials: "include",
  });

  const data = await response.json();

  if (!response.ok || !data.success) {
    throw new Error(
      data.message || "Unable to fetch Hurry! Deals."
    );
  }

  return data;
}

const hurryDealsService = {
  getDeals,
};

export default hurryDealsService;