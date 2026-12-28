// ============================================
// API CONFIGURATION
// ============================================

const API_URL =
  import.meta.env.VITE_API_URL ||
  "http://localhost:5000/api";

// ============================================
// USER LOGIN
// ============================================

export async function login(email, password) {
  // Send login request to the Express API
  const response = await fetch(`${API_URL}/auth/login`, {
    method: "POST",

    headers: {
      "Content-Type": "application/json",
    },

    body: JSON.stringify({
      email,
      password,
    }),
  });

  // Parse API response
  const responseData = await response
    .json()
    .catch(() => ({}));

  // ==========================================
  // LOGIN SUCCESSFUL
  // ==========================================

  if (response.ok) {
    // Store authentication token
    sessionStorage.setItem(
      "hms_token",
      responseData.token
    );

    return {
      user: responseData.user,
    };
  }

  // ==========================================
  // LOGIN FAILED
  // ==========================================

  return {
    error: responseData.error || "Login failed",

    until: responseData.until
      ? new Date(responseData.until).getTime()
      : 0,

    attemptsLeft: responseData.attemptsLeft,
  };
}

// ============================================
// DEFAULT HOME ROUTE
// ============================================

export const homeFor = () => {
  return "/app";
};