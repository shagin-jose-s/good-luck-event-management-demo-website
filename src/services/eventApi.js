const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

export const getEventCategories = async () => {
  const response = await fetch(
    `${API_BASE_URL}/api/events/categories`
  );

  if (!response.ok) {
    throw new Error("Unable to load event categories.");
  }

  return response.json();
};

export const getEventImages = async (category = "") => {
  const query = category
    ? `?category=${encodeURIComponent(category)}`
    : "";

  const response = await fetch(
    `${API_BASE_URL}/api/events/images${query}`
  );

  if (!response.ok) {
    throw new Error("Unable to load event images.");
  }

  return response.json();
};

export const getEventImageUrl = (imageUrl) => {
  if (!imageUrl) return "";

  if (imageUrl.startsWith("http")) {
    return imageUrl;
  }

  return `${API_BASE_URL.replace(/\/$/, "")}/${imageUrl.replace(/^\//, "")}`;
};