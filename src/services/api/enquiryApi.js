
const ENQUIRY_API_URL = "/ud-api/enquiries";

async function submitEnquiry(enquiryData) {
  const response = await fetch(ENQUIRY_API_URL, {
    method: "POST",
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(enquiryData),
  });

  let data = null;

  try {
    data = await response.json();
  } catch {
    // Handle responses without JSON.
  }

  if (!response.ok || !data?.success) {
    throw new Error(
      data?.message || "Unable to submit your enquiry."
    );
  }

  return data;
}

const enquiryApi = {
  submit: submitEnquiry,
};

export default enquiryApi;
