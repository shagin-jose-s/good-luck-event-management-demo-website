const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

// ==========================================
// GET PUBLIC GALLERY IMAGES
// ==========================================

export const getGalleryImages = async (category = "") => {
  const query = category
    ? `?category=${encodeURIComponent(category)}`
    : "";

  const response = await fetch(
    `${API_BASE_URL}/api/gallery/images${query}`
  );

  if (!response.ok) {
    throw new Error("Unable to load gallery images.");
  }

  const data = await response.json();

  if (!data.success || !Array.isArray(data.images)) {
    throw new Error("Invalid gallery response.");
  }

  return data.images;
};

// ==========================================
// RESOLVE GALLERY IMAGE URL
// ==========================================

export const getGalleryImageUrl = (imageUrl) => {
  if (!imageUrl) return "";

  if (/^https?:\/\//i.test(imageUrl)) {
    return imageUrl;
  }

  return `${API_BASE_URL.replace(/\/$/, "")}/${imageUrl.replace(/^\//, "")}`;
};