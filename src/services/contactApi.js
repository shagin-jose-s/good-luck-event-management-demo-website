// ============================================
// API CONFIGURATION
// ============================================

const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL ||
  "https://tough-darkgray-vulture-46.hostingersite.com"
).replace(/\/+$/, "");

const REQUEST_TIMEOUT = 15000;

// ============================================
// COMMON API REQUEST
// ============================================

const apiRequest = async (endpoint, options = {}) => {
  const controller = new AbortController();

  const timeoutId = setTimeout(() => {
    controller.abort();
  }, REQUEST_TIMEOUT);

  try {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      ...options,

      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
        ...options.headers,
      },

      signal: controller.signal,
      cache: "no-store",
    });

    const result = await response.json().catch(() => ({
      success: false,
      message: "Invalid server response.",
    }));

    if (!response.ok || result.success !== true) {
      throw new Error(
        result.message ||
        `Request failed with status ${response.status}.`
      );
    }

    return result;

  } catch (error) {
    if (error.name === "AbortError") {
      throw new Error(
        "Request timed out. Please try again."
      );
    }

    if (error instanceof TypeError) {
      throw new Error(
        "Unable to connect to the server. Please check your internet connection."
      );
    }

    throw error;

  } finally {
    clearTimeout(timeoutId);
  }
};

// ============================================
// PUBLIC: GET CONTACT SETTINGS
// ============================================

export const getContactSettings = async () => {
  const result = await apiRequest(
    "/api/contact-settings",
    {
      method: "GET",
    }
  );

  return result.settings || result.data || {};
};

// ============================================
// PUBLIC: CREATE CUSTOMER ENQUIRY
// ============================================

export const createEnquiry = async (enquiry) => {
  if (!enquiry || typeof enquiry !== "object") {
    throw new Error("Invalid enquiry information.");
  }

  const requiredFields = [
    "name",
    "phone",
    "eventType",
    "eventDate",
    "venue",
    "guests",
  ];

  for (const field of requiredFields) {
    if (
      enquiry[field] === undefined ||
      enquiry[field] === null ||
      String(enquiry[field]).trim() === ""
    ) {
      throw new Error(
        `Please provide ${field}.`
      );
    }
  }

  const result = await apiRequest(
    "/api/enquiries",
    {
      method: "POST",
      body: JSON.stringify(enquiry),
    }
  );

  return result;
};