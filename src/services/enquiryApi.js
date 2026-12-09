// ==========================================
// CUSTOMER ENQUIRY API SERVICE
// ==========================================

const API_BASE_URL = String(
  import.meta.env.VITE_API_BASE_URL || ""
).replace(/\/+$/, "");

// ==========================================
// CREATE CUSTOMER ENQUIRY
// ==========================================

export const createEnquiry = async (enquiry) => {
  if (!API_BASE_URL) {
    throw new Error("Backend API URL is not configured.");
  }

  const response = await fetch(
    `${API_BASE_URL}/api/enquiries`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(enquiry),
    }
  );

  let data;

  try {
    data = await response.json();
  } catch {
    throw new Error("Invalid response received from backend.");
  }

  if (!response.ok || data?.success !== true) {
    throw new Error(
      data?.message || `Request failed (${response.status}).`
    );
  }

  return data;
};

// ==========================================
// API CONFIGURATION
// ==========================================

export const isEnquiryApiConfigured = () => {
  return Boolean(API_BASE_URL);
};