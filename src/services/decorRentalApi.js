const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL || ""
).replace(/\/+$/, "");

if (!API_BASE_URL) {
  console.warn("VITE_API_BASE_URL is not configured.");
}

// GET: Fetch Decor & Rental products
export const getDecorRentalProducts = async (category = "") => {
  if (!API_BASE_URL) {
    throw new Error("Backend API URL is not configured.");
  }

  const query = category
    ? `?category=${encodeURIComponent(category)}`
    : "";

  const response = await fetch(
    `${API_BASE_URL}/api/decor-rental/products${query}`
  );

  const data = await response.json();

  if (!response.ok || !data.success) {
    throw new Error(
      data.message || "Unable to load Decor & Rental products."
    );
  }

  return data.products;
};

// IMAGE URL
export const getDecorRentalImageUrl = (imageUrl) => {
  if (!imageUrl) return "";

  if (/^https?:\/\//i.test(imageUrl)) {
    return imageUrl;
  }

  if (!API_BASE_URL) return "";

  return `${API_BASE_URL}/${imageUrl.replace(/^\/+/, "")}`;
};