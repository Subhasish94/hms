// ============================================
// API CONFIGURATION
// ============================================

const API_URL =
  import.meta.env.VITE_API_URL ||
  "http://localhost:5000/api";

// Resources accessible without authentication
const PUBLIC_RESOURCES = [
  "doctors",
  "departments",
];

// ============================================
// HELPER: API REQUEST HANDLER
// ============================================

async function callApi(path, options = {}) {
  const token = sessionStorage.getItem("hms_token");

  const response = await fetch(`${API_URL}${path}`, {
    ...options,

    headers: {
      "Content-Type": "application/json",

      ...(token && {
        Authorization: `Bearer ${token}`,
      }),
    },
  });

  // Parse API response
  const responseBody = await response
    .json()
    .catch(() => ({}));

  // Handle API errors
  if (!response.ok) {
    const error = new Error(
      responseBody.error || "Request failed"
    );

    error.status = response.status;

    throw error;
  }

  return responseBody;
}

// ============================================
// HELPER: NORMALIZE API RESPONSE
// ============================================

const normalizeRecord = (record) => {
  return (
    record && {
      ...record,
      id: record._id,
    }
  );
};

// ============================================
// CREATE RESOURCE REPOSITORY
// ============================================

export function createRepository(resourceName) {

  // Determine API endpoint
  const getListEndpoint = () => {
    const token = sessionStorage.getItem("hms_token");

    if (
      !token &&
      PUBLIC_RESOURCES.includes(resourceName)
    ) {
      return `/public/${resourceName}`;
    }

    return `/${resourceName}`;
  };

  // ==========================================
  // REPOSITORY METHODS
  // ==========================================

  return {

    // ========================================
    // GET ALL RECORDS
    // ========================================

    getAll: async () => {
      try {
        const endpoint = getListEndpoint();

        const records = await callApi(endpoint);

        return records.map(normalizeRecord);

      } catch (error) {

        // Return empty array when access is forbidden
        if (error.status === 403) {
          return [];
        }

        throw error;
      }
    },

    // ========================================
    // GET SINGLE RECORD
    // ========================================

    getById: async (id) => {
      const record = await callApi(
        `/${resourceName}/${id}`
      );

      return normalizeRecord(record);
    },

    // ========================================
    // CREATE NEW RECORD
    // ========================================

    create: async (item) => {

      // Contact messages use the public endpoint
      if (resourceName === "messages") {
        const record = await callApi(
          "/public/messages",
          {
            method: "POST",
            body: JSON.stringify(item),
          }
        );

        return normalizeRecord(record);
      }

      // Standard resource creation
      const record = await callApi(
        `/${resourceName}`,
        {
          method: "POST",
          body: JSON.stringify(item),
        }
      );

      return normalizeRecord(record);
    },

    // ========================================
    // UPDATE EXISTING RECORD
    // ========================================

    update: async (id, patch) => {
      const record = await callApi(
        `/${resourceName}/${id}`,
        {
          method: "PUT",
          body: JSON.stringify(patch),
        }
      );

      return normalizeRecord(record);
    },

    // ========================================
    // DELETE EXISTING RECORD
    // ========================================

    remove: async (id) => {
      await callApi(
        `/${resourceName}/${id}`,
        {
          method: "DELETE",
        }
      );

      return true;
    },
  };
}