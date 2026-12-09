// ==========================================
// DECOR & RENTAL API SERVICE
// ==========================================

const API_BASE_URL = String(
  import.meta.env.VITE_API_BASE_URL || ""
).replace(/\/+$/, "");

// ==========================================
// API CONFIGURATION
// ==========================================

const getApiUrl = (endpoint) => {
  if (!API_BASE_URL) {
    throw new Error("Backend API URL is not configured.");
  }

  return `${API_BASE_URL}${endpoint}`;
};

// ==========================================
// SAFE JSON RESPONSE
// ==========================================

const parseResponse = async (response) => {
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
// GET DECOR & RENTAL PRODUCTS
// ==========================================

export const getDecorRentalProducts = async (category = "") => {
  const query = category
    ? `?category=${encodeURIComponent(category)}`
    : "";

  const url = getApiUrl(
    `/api/decor-rental/products${query}`
  );

  const response = await fetch(url);

  const data = await parseResponse(response);

  if (!Array.isArray(data.products)) {
    throw new Error("Invalid products data received from backend.");
  }

  return data.products;
};

// ==========================================
// GET PRODUCT IMAGE URL
// ==========================================

export const getDecorRentalImageUrl = (imageUrl) => {
  if (!imageUrl) return "";

  const image = String(imageUrl).trim();

  if (/^https?:\/\//i.test(image)) {
    return image;
  }

  if (!API_BASE_URL) return "";

  return `${API_BASE_URL}/${image.replace(/^\/+/, "")}`;
};

// ==========================================
// EXPORT API CONFIGURATION
// ==========================================

export const isDecorRentalApiConfigured = () => {
  return Boolean(API_BASE_URL);
};