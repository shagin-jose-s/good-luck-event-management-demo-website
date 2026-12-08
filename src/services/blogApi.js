const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

// ==========================================
// GET PUBLIC BLOGS
// ==========================================

export const getPublicBlogs = async (category = "") => {
  const query = category
    ? `?category=${encodeURIComponent(category)}`
    : "";

  const response = await fetch(
    `${API_BASE_URL}/api/blogs${query}`
  );

  if (!response.ok) {
    throw new Error("Unable to load blog articles.");
  }

  const data = await response.json();

  if (!data.success || !Array.isArray(data.blogs)) {
    throw new Error("Invalid blog response.");
  }

  return data.blogs;
};

// ==========================================
// GET BLOG DETAILS BY SLUG
// ==========================================

export const getBlogBySlug = async (slug) => {
  const response = await fetch(
    `${API_BASE_URL}/api/blogs/${encodeURIComponent(slug)}`
  );

  if (!response.ok) {
    if (response.status === 404) {
      throw new Error("Blog article not found.");
    }

    throw new Error("Unable to load blog article.");
  }

  const data = await response.json();

  if (!data.success || !data.blog) {
    throw new Error("Invalid blog details response.");
  }

  return data.blog;
};

// ==========================================
// RESOLVE BLOG IMAGE URL
// ==========================================

export const getBlogImageUrl = (imageUrl) => {
  if (!imageUrl) return "";

  if (/^https?:\/\//i.test(imageUrl)) {
    return imageUrl;
  }

  return `${API_BASE_URL.replace(/\/$/, "")}/${imageUrl.replace(/^\//, "")}`;
};