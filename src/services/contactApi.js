const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

export const getContactSettings = async () => {
  if (!API_BASE_URL) {
    throw new Error("API configuration is missing.");
  }

  const response = await fetch(
    `${API_BASE_URL}/api/contact-settings`,
    {
      method: "GET",
      headers: {
        Accept: "application/json",
      },
    }
  );

  const result = await response.json().catch(() => ({
    success: false,
    message: "Invalid server response.",
  }));

  if (!response.ok || !result.success) {
    throw new Error(
      result.message || "Unable to load contact settings."
    );
  }

  return result.settings || result.data || {};
};