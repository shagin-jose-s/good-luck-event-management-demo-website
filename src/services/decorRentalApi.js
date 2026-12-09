// ==========================================
// DECOR & RENTAL API SERVICE
// ==========================================

const API_BASE_URL = String(
  import.meta.env.VITE_API_BASE_URL || ""
).replace(/\/+$/, "");

// ==========================================
// API URL
// ==========================================

const getApiUrl = (endpoint) => {
  if (!API_BASE_URL) {
    throw new Error(
      "Backend API URL is not configured. Please check VITE_API_BASE_URL."
    );
  }

  return `${API_BASE_URL}${endpoint}`;
};

// ==========================================
// RESPONSE HANDLER
// ==========================================

const parseResponse = async (response) => {
  let data;

  try {
    data = await response.json();
  } catch {
    throw new Error(
      "Invalid response received from backend."
    );
  }

  if (!response.ok || data?.success !== true) {
    throw new Error(
      data?.message ||
        `Request failed (${response.status}).`
    );
  }

  return data;
};

// ==========================================
// GET DECOR & RENTAL PRODUCTS
// ==========================================

/**
 * Supported formats:
 *
 * getDecorRentalProducts("Wedding")
 *
 * getDecorRentalProducts("Wedding", "2026-12-20", 3)
 *
 * getDecorRentalProducts({
 *   category: "Wedding",
 *   eventDate: "2026-12-20",
 *   rentalDays: 3
 * })
 */

export const getDecorRentalProducts = async (
  categoryOrOptions = "",
  eventDate = "",
  rentalDays = 1
) => {
  let category = "";

  // Support object arguments from Cart.jsx.
  if (
    categoryOrOptions &&
    typeof categoryOrOptions === "object"
  ) {
    category = categoryOrOptions.category || "";
    eventDate = categoryOrOptions.eventDate || "";
    rentalDays = categoryOrOptions.rentalDays ?? 1;
  } else {
    category = categoryOrOptions || "";
  }

  const params = new URLSearchParams();

  if (category) {
    params.set("category", String(category));
  }

  if (eventDate) {
    params.set("eventDate", String(eventDate));
  }

  if (rentalDays !== undefined && rentalDays !== null) {
    const days = Number(rentalDays);

    if (
      !Number.isInteger(days) ||
      days < 1 ||
      days > 365
    ) {
      throw new Error(
        "Rental duration must be between 1 and 365 days."
      );
    }

    params.set("rentalDays", String(days));
  }

  const query = params.toString()
    ? `?${params.toString()}`
    : "";

  const response = await fetch(
    getApiUrl(`/api/decor-rental/products${query}`),
    {
      method: "GET",
      headers: {
        Accept: "application/json",
      },
    }
  );

  const data = await parseResponse(response);

  if (!Array.isArray(data.products)) {
    throw new Error(
      "Invalid products data received from backend."
    );
  }

  return data.products;
};

// ==========================================
// GET PRODUCT IMAGE URL
// ==========================================

export const getDecorRentalImageUrl = (imageUrl) => {
  if (!imageUrl) {
    return "";
  }

  const image = String(imageUrl).trim();

  // Already an absolute URL.
  if (/^https?:\/\//i.test(image)) {
    return image;
  }

  if (!API_BASE_URL) {
    return "";
  }

  return `${API_BASE_URL}/${image.replace(/^\/+/, "")}`;
};

// ==========================================
// API CONFIGURATION CHECK
// ==========================================

export const isDecorRentalApiConfigured = () => {
  return Boolean(API_BASE_URL);
};

// ==========================================
// API BASE URL EXPORT
// ==========================================

export const getDecorRentalApiBaseUrl = () => {
  return API_BASE_URL;
};